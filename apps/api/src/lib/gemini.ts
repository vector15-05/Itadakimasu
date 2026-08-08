import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { env } from "../env.js";
import type { GeminiRecipe, GeminiFoodCheck } from "@itadakimasu/types";
import {
  GeminiRecipeSchema,
  GeminiFoodCheckSchema,
} from "@itadakimasu/types";

export class GeminiTimeoutError extends Error {
  constructor(message = "Gemini API call timed out after 30s") {
    super(message);
    this.name = "GeminiTimeoutError";
  }
}

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

export function getFlashModel(options?: {
  responseMimeType?: string;
  responseSchema?: object;
  temperature?: number;
}) {
  return genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      temperature: options?.temperature ?? 0,
      responseMimeType: options?.responseMimeType,
      // @ts-expect-error — responseSchema not yet typed in SDK types
      responseSchema: options?.responseSchema,
    },
  });
}

const FOOD_CHECK_RESPONSE_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    isFood: { type: SchemaType.BOOLEAN },
    confidence: { type: SchemaType.NUMBER },
    reason: { type: SchemaType.STRING },
  },
  required: ["isFood", "confidence", "reason"],
};

const RECIPE_RESPONSE_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    dishName: { type: SchemaType.STRING },
    animeSource: { type: SchemaType.STRING },
    steps: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          stepNumber: { type: SchemaType.INTEGER },
          instruction: { type: SchemaType.STRING },
        },
        required: ["stepNumber", "instruction"],
      },
    },
    ingredients: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          quantity: { type: SchemaType.NUMBER },
          unit: { type: SchemaType.STRING },
          isScalable: { type: SchemaType.BOOLEAN },
        },
        required: ["name", "quantity", "unit", "isScalable"],
      },
    },
    dietaryFlags: {
      type: SchemaType.OBJECT,
      properties: {
        vegan: { type: SchemaType.BOOLEAN },
        glutenFree: { type: SchemaType.BOOLEAN },
        containsNuts: { type: SchemaType.BOOLEAN },
        containsDairy: { type: SchemaType.BOOLEAN },
      },
      required: ["vegan", "glutenFree", "containsNuts", "containsDairy"],
    },
    difficulty: {
      type: SchemaType.OBJECT,
      properties: {
        techniqueScore: { type: SchemaType.INTEGER },
        timeMinutes: { type: SchemaType.INTEGER },
        equipmentNeeded: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
        },
      },
      required: ["techniqueScore", "timeMinutes", "equipmentNeeded"],
    },
    nutrition: {
      type: SchemaType.OBJECT,
      properties: {
        caloriesPerServing: { type: SchemaType.NUMBER },
        proteinG: { type: SchemaType.NUMBER },
        carbsG: { type: SchemaType.NUMBER },
        fatG: { type: SchemaType.NUMBER },
      },
      required: ["caloriesPerServing", "proteinG", "carbsG", "fatG"],
    },
  },
  required: [
    "dishName",
    "animeSource",
    "steps",
    "ingredients",
    "dietaryFlags",
    "difficulty",
    "nutrition",
  ],
};

/**
 * Wraps a Gemini generateContent call with a 30-second timeout.
 */
async function withTimeout<T>(promise: Promise<T>): Promise<T> {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new GeminiTimeoutError()), 30_000)
  );
  return Promise.race([promise, timeout]);
}

/**
 * Layer 1 / Layer 2 food check using a presigned URL or base64 image.
 * For Layer 1 (API): use imageUrl. For Layer 2 (worker): use base64 + mimeType.
 */
export async function checkIsFood(options: {
  imageUrl?: string;
  base64Data?: string;
  mimeType?: string;
}): Promise<GeminiFoodCheck> {
  const model = getFlashModel({
    responseMimeType: "application/json",
    responseSchema: FOOD_CHECK_RESPONSE_SCHEMA,
    temperature: 0,
  });

  const prompt =
    'Analyse this image. Determine if it shows food or a meal. Return JSON only matching the schema: { "isFood": boolean, "confidence": number between 0 and 1, "reason": string }.';

  let parts: object[];
  if (options.imageUrl) {
    parts = [
      { text: prompt },
      {
        fileData: {
          mimeType: options.mimeType ?? "image/jpeg",
          fileUri: options.imageUrl,
        },
      },
    ];
  } else if (options.base64Data && options.mimeType) {
    parts = [
      { text: prompt },
      {
        inlineData: {
          mimeType: options.mimeType,
          data: options.base64Data,
        },
      },
    ];
  } else {
    throw new Error("Either imageUrl or base64Data+mimeType must be provided");
  }

  const result = await withTimeout(model.generateContent({ contents: [{ role: "user", parts: parts as Parameters<typeof model.generateContent>[0] extends { contents: Array<{ parts: infer P }> } ? P : never }] }));
  const raw = result.response.text();
  return GeminiFoodCheckSchema.parse(JSON.parse(raw));
}

/**
 * Enriched Gemini recipe extraction from a base64 image.
 */
export async function extractRecipe(
  base64Data: string,
  mimeType: string
): Promise<GeminiRecipe> {
  const model = getFlashModel({
    responseMimeType: "application/json",
    responseSchema: RECIPE_RESPONSE_SCHEMA,
    temperature: 0,
  });

  const prompt =
    "You are a culinary and anime expert. Analyse this food image and return a complete, accurate recipe JSON object matching the schema exactly. Include all fields.";

  const result = await withTimeout(
    model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            { inlineData: { mimeType, data: base64Data } },
          ],
        },
      ],
      systemInstruction:
        "Return only valid JSON matching the provided response schema exactly. Do not include markdown fences or explanations.",
    })
  );

  const raw = result.response.text();
  return GeminiRecipeSchema.parse(JSON.parse(raw));
}

export { genAI };
