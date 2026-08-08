import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/requireAuth.js";
import { redis } from "../lib/redis.js";
import { getFlashModel } from "../lib/gemini.js";
import { SubstituteResponseSchema } from "@itadakimasu/types";
import { logger } from "../lib/logger.js";

const router = Router();

const SubstituteQuerySchema = z.object({
  ingredient: z.string().min(1).max(100),
});

function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const SEVEN_DAYS_SECONDS = 60 * 60 * 24 * 7;

router.get("/", requireAuth, async (req, res, next): Promise<void> => {
  try {
    const { ingredient } = SubstituteQuerySchema.parse(req.query);
    const cacheKey = `substitute:${slugify(ingredient)}`;

    // Cache hit
    const cached = await redis.get(cacheKey);
    if (cached) {
      logger.debug({ cacheKey }, "Substitute cache hit");
      res.json(SubstituteResponseSchema.parse(JSON.parse(cached)));
      return;
    }

    // Cache miss — call Gemini
    const model = getFlashModel({ temperature: 0.2 });
    const prompt =
      `Return JSON only. Given the ingredient '${ingredient}' in Japanese home cooking, ` +
      `provide exactly 3 substitutes. Schema: { "ingredient": string, "substitutes": [{ "name": string, "ratio": string, "note": string }] }`;

    const result = await model.generateContent(prompt);
    const raw = result.response.text();

    // Strip possible markdown fences
    const clean = raw.replace(/```json|```/g, "").trim();
    const parsed = SubstituteResponseSchema.parse(JSON.parse(clean));

    // Write to cache with 7-day TTL
    await redis.set(cacheKey, JSON.stringify(parsed), "EX", SEVEN_DAYS_SECONDS);

    logger.debug({ cacheKey }, "Substitute stored in cache");
    res.json(parsed);
  } catch (err) {
    next(err);
  }
});

export { router as substituteRouter };
