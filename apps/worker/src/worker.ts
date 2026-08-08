import { Worker, type Job as BullJob } from "bullmq";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db, jobs, recipes, ingredients } from "@itadakimasu/db";
import { redis } from "./lib/redis.js";
import { fetchImageAsBase64 } from "./lib/s3.js";
import { checkIsFood, extractRecipe } from "./lib/gemini.js";
import { logger } from "./lib/logger.js";

interface JobPayload {
  jobId: string;
  s3Key: string;
  userId: string;
}

async function processJob(bullJob: BullJob<JobPayload>): Promise<void> {
  const { jobId, s3Key, userId } = bullJob.data;
  const log = logger.child({ jobId, s3Key, userId, bullJobId: bullJob.id });

  log.info("Processing recipe job");

  // ── Step 1: Mark PROCESSING ────────────────────────────────────────────────
  await db
    .update(jobs)
    .set({ status: "PROCESSING", updatedAt: new Date() })
    .where(eq(jobs.id, jobId));

  log.debug("Job marked as PROCESSING");

  // ── Step 2: Fetch image from S3 as base64 ─────────────────────────────────
  const { base64, mimeType } = await fetchImageAsBase64(s3Key);
  log.debug({ mimeType }, "Image fetched from S3");

  // ── Step 3: Layer 2 food guard ─────────────────────────────────────────────
  const foodCheck = await checkIsFood(base64, mimeType);
  log.debug({ foodCheck }, "Layer 2 food check complete");

  if (!foodCheck.isFood || foodCheck.confidence < 0.55) {
    log.warn({ foodCheck }, "Layer 2 food check failed — marking REJECTED");
    await db
      .update(jobs)
      .set({
        status: "REJECTED",
        failureReason: foodCheck.reason,
        updatedAt: new Date(),
      })
      .where(eq(jobs.id, jobId));
    return; // No rethrow — SSE will detect REJECTED
  }

  // ── Step 4: Enriched Gemini recipe extraction ──────────────────────────────
  const recipe = await extractRecipe(base64, mimeType);
  log.debug({ dishName: recipe.dishName }, "Recipe extracted from Gemini");

  // ── Step 5: Generate shareSlug ─────────────────────────────────────────────
  const shareSlug = nanoid(8);

  // ── Step 6: Postgres transaction ───────────────────────────────────────────
  await db.transaction(async (tx) => {
    // a. Insert recipe
    const [insertedRecipe] = await tx
      .insert(recipes)
      .values({
        jobId,
        userId,
        shareSlug,
        dishName: recipe.dishName,
        animeSource: recipe.animeSource,
        steps: recipe.steps,
        dietaryFlags: recipe.dietaryFlags,
        difficulty: recipe.difficulty,
        nutrition: recipe.nutrition,
      })
      .returning({ id: recipes.id });

    if (!insertedRecipe) {
      throw new Error("Failed to insert recipe");
    }

    const recipeId = insertedRecipe.id;

    // b. Insert all ingredients with sortOrder from array index
    if (recipe.ingredients.length > 0) {
      await tx.insert(ingredients).values(
        recipe.ingredients.map((ing, index) => ({
          recipeId,
          name: ing.name,
          quantity: String(ing.quantity), // numeric column expects string in drizzle
          unit: ing.unit,
          isScalable: ing.isScalable,
          sortOrder: index,
        }))
      );
    }

    // c. Mark job COMPLETED
    await tx
      .update(jobs)
      .set({ status: "COMPLETED", updatedAt: new Date() })
      .where(eq(jobs.id, jobId));
  });

  log.info({ shareSlug }, "Recipe job completed successfully");
}

export function createWorker(): Worker<JobPayload> {
  const worker = new Worker<JobPayload>("recipe-processing", processJob, {
    connection: redis,
    concurrency: 5,
  });

  worker.on("completed", (job) => {
    logger.info({ jobId: job?.data.jobId, bullJobId: job?.id }, "BullMQ job completed");
  });

  worker.on("failed", async (job, err) => {
    logger.error(
      { jobId: job?.data.jobId, bullJobId: job?.id, err },
      "BullMQ job failed after all retries"
    );

    if (!job?.data.jobId) return;

    try {
      await db
        .update(jobs)
        .set({
          status: "FAILED",
          failureReason: err instanceof Error ? err.message : String(err),
          updatedAt: new Date(),
        })
        .where(eq(jobs.id, job.data.jobId));
    } catch (updateErr) {
      logger.error(
        { updateErr, jobId: job.data.jobId },
        "Failed to update job status to FAILED"
      );
    }
  });

  return worker;
}
