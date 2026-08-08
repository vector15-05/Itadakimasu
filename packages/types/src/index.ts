import { z } from "zod";

// ─── Gemini Food Check ────────────────────────────────────────────────────────

export const GeminiFoodCheckSchema = z.object({
  isFood: z.boolean(),
  confidence: z.number().min(0).max(1),
  reason: z.string(),
});

export type GeminiFoodCheck = z.infer<typeof GeminiFoodCheckSchema>;

// ─── Gemini Recipe (full structured output) ───────────────────────────────────

export const GeminiRecipeSchema = z.object({
  dishName: z.string(),
  animeSource: z.string().nullable(),
  steps: z.array(
    z.object({
      stepNumber: z.number().int().positive(),
      instruction: z.string(),
    })
  ),
  ingredients: z.array(
    z.object({
      name: z.string(),
      quantity: z.number().positive(),
      unit: z.string(),
      isScalable: z.boolean(),
    })
  ),
  dietaryFlags: z.object({
    vegan: z.boolean(),
    glutenFree: z.boolean(),
    containsNuts: z.boolean(),
    containsDairy: z.boolean(),
  }),
  difficulty: z.object({
    techniqueScore: z.number().int().min(1).max(5),
    timeMinutes: z.number().int().positive(),
    equipmentNeeded: z.array(z.string()),
  }),
  nutrition: z.object({
    caloriesPerServing: z.number().nonnegative(),
    proteinG: z.number().nonnegative(),
    carbsG: z.number().nonnegative(),
    fatG: z.number().nonnegative(),
  }),
});

export type GeminiRecipe = z.infer<typeof GeminiRecipeSchema>;

// ─── Substitute Response ─────────────────────────────────────────────────────

export const SubstituteResponseSchema = z.object({
  ingredient: z.string(),
  substitutes: z.array(
    z.object({
      name: z.string(),
      ratio: z.string(),
      note: z.string(),
    })
  ),
});

export type SubstituteResponse = z.infer<typeof SubstituteResponseSchema>;

// ─── API Response Schemas ─────────────────────────────────────────────────────

export const PresignResponseSchema = z.object({
  uploadUrl: z.string().url(),
  s3Key: z.string(),
});

export type PresignResponse = z.infer<typeof PresignResponseSchema>;

export const JobCreatedResponseSchema = z.object({
  jobId: z.string().uuid(),
});

export type JobCreatedResponse = z.infer<typeof JobCreatedResponseSchema>;
