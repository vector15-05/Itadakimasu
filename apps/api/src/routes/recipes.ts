import { Router } from "express";
import { z } from "zod";
import { Queue } from "bullmq";
import { eq, desc, count, inArray } from "drizzle-orm";
import {
  db,
  jobs,
  recipes,
  ingredients,
} from "@itadakimasu/db";
import { requireAuth } from "../middleware/requireAuth.js";
import { checkIsFood } from "../lib/gemini.js";
import { presignDownload } from "../lib/s3.js";
import { redis } from "../lib/redis.js";
import { logger } from "../lib/logger.js";

const router = Router();

// ─── BullMQ Queue ─────────────────────────────────────────────────────────────

const recipeQueue = new Queue("recipe-processing", {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 8000 },
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 500 },
  },
});

// ─── Validation Schemas ───────────────────────────────────────────────────────

const CreateRecipeBodySchema = z.object({
  s3Key: z.string().min(1),
});

const UUIDSchema = z.string().uuid();

// ─── POST /api/recipes ────────────────────────────────────────────────────────

router.post("/", requireAuth, async (req, res, next): Promise<void> => {
  try {
    const { s3Key } = CreateRecipeBodySchema.parse(req.body);
    const userId = res.locals["user"].id;
    const requestId = res.locals["requestId"] as string;

    // Ownership check: s3Key must start with users/${userId}/
    if (!s3Key.startsWith(`users/${userId}/`)) {
      res.status(403).json({
        error: "Forbidden: s3Key does not belong to this user",
        requestId,
        statusCode: 403,
      });
      return;
    }

    // Layer 1 — Gemini food pre-check (synchronous)
    const imageUrl = await presignDownload(s3Key);
    const foodCheck = await checkIsFood({ imageUrl });

    if (!foodCheck.isFood || foodCheck.confidence < 0.6) {
      logger.info(
        { requestId, userId, s3Key, foodCheck },
        "Layer 1 food check failed — not enqueuing"
      );
      res.status(400).json({
        error: "NOT_FOOD",
        reason: foodCheck.reason,
        requestId,
        statusCode: 400,
      });
      return;
    }

    // Insert job row
    const [job] = await db
      .insert(jobs)
      .values({ userId, s3Key, status: "PENDING" })
      .returning({ id: jobs.id });

    if (!job) {
      throw new Error("Failed to create job record");
    }

    // Enqueue BullMQ job
    await recipeQueue.add(
      "process-recipe",
      { jobId: job.id, s3Key, userId },
      { jobId: job.id }
    );

    logger.info({ requestId, userId, jobId: job.id }, "Recipe job enqueued");

    res.status(202).json({ jobId: job.id });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/recipes/sse/:jobId ──────────────────────────────────────────────

router.get("/sse/:jobId", requireAuth, async (req, res): Promise<void> => {
  const parseResult = UUIDSchema.safeParse(req.params["jobId"]);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid jobId", statusCode: 400 });
    return;
  }

  const jobId = parseResult.data;
  const userId = res.locals["user"].id;
  const requestId = res.locals["requestId"] as string;

  // Verify job ownership
  const [job] = await db
    .select()
    .from(jobs)
    .where(eq(jobs.id, jobId))
    .limit(1);

  if (!job || job.userId !== userId) {
    res.status(404).json({ error: "Job not found", statusCode: 404 });
    return;
  }

  // SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  function sendEvent(event: string, data: unknown): void {
    res.write(`event: ${event}\n`);
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  }

  let pollInterval: ReturnType<typeof setInterval>;
  let keepaliveInterval: ReturnType<typeof setInterval>;
  let closed = false;

  function cleanup(): void {
    if (closed) return;
    closed = true;
    clearInterval(pollInterval);
    clearInterval(keepaliveInterval);
  }

  // Keepalive comment every 15 seconds
  keepaliveInterval = setInterval(() => {
    if (!closed) res.write(": keepalive\n\n");
  }, 15_000);

  // Poll job status every 1500 ms
  pollInterval = setInterval(async () => {
    if (closed) return;
    try {
      const [currentJob] = await db
        .select()
        .from(jobs)
        .where(eq(jobs.id, jobId))
        .limit(1);

      if (!currentJob) {
        cleanup();
        res.end();
        return;
      }

      if (currentJob.status === "COMPLETED") {
        // Fetch full recipe + ingredients
        const [recipe] = await db
          .select()
          .from(recipes)
          .where(eq(recipes.jobId, jobId))
          .limit(1);

        if (recipe) {
          const recipeIngredients = await db
            .select()
            .from(ingredients)
            .where(eq(ingredients.recipeId, recipe.id))
            .orderBy(ingredients.sortOrder);

          sendEvent("recipe:complete", {
            ...recipe,
            ingredients: recipeIngredients,
          });
        }

        cleanup();
        res.end();
      } else if (
        currentJob.status === "FAILED" ||
        currentJob.status === "REJECTED"
      ) {
        sendEvent("recipe:error", { reason: currentJob.failureReason });
        cleanup();
        res.end();
      }
    } catch (err) {
      logger.error({ err, requestId, jobId }, "SSE poll error");
    }
  }, 1_500);

  req.on("close", () => {
    logger.debug({ requestId, jobId }, "SSE client disconnected");
    cleanup();
    res.end();
  });
});

// ─── GET /api/recipes ─────────────────────────────────────────────────────────

const PaginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(20),
});

router.get("/", requireAuth, async (req, res, next): Promise<void> => {
  try {
    const { page, limit } = PaginationSchema.parse(req.query);
    const userId = res.locals["user"].id;
    const offset = (page - 1) * limit;

    // Total count
    const [totalRow] = await db
      .select({ total: count() })
      .from(recipes)
      .where(eq(recipes.userId, userId));

    const total = totalRow?.total ?? 0;

    // Paginated recipes ordered by createdAt DESC
    const recipeRows = await db
      .select()
      .from(recipes)
      .where(eq(recipes.userId, userId))
      .orderBy(desc(recipes.createdAt))
      .limit(limit)
      .offset(offset);

    // Fetch ingredients for all recipes in one query
    const recipeIds = recipeRows.map((r) => r.id);
    const allIngredients: (typeof ingredients.$inferSelect)[] =
      recipeIds.length > 0
        ? await db
            .select()
            .from(ingredients)
            .where(inArray(ingredients.recipeId, recipeIds))
            .orderBy(ingredients.sortOrder)
        : [];

    const ingredientsByRecipe = new Map<
      string,
      (typeof ingredients.$inferSelect)[]
    >();
    for (const ing of allIngredients) {
      const arr = ingredientsByRecipe.get(ing.recipeId) ?? [];
      arr.push(ing);
      ingredientsByRecipe.set(ing.recipeId, arr);
    }

    const result = recipeRows.map((r) => ({
      id: r.id,
      dishName: r.dishName,
      animeSource: r.animeSource,
      shareSlug: r.shareSlug,
      dietaryFlags: r.dietaryFlags,
      difficulty: r.difficulty,
      nutrition: r.nutrition,
      createdAt: r.createdAt,
      ingredients: (ingredientsByRecipe.get(r.id) ?? []).map((i) => ({
        name: i.name,
        quantity: i.quantity,
        unit: i.unit,
        isScalable: i.isScalable,
        sortOrder: i.sortOrder,
      })),
    }));

    res.json({ recipes: result, total, page, limit });
  } catch (err) {
    next(err);
  }
});

export { router as recipesRouter };
