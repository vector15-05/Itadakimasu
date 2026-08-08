import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, recipes, ingredients } from "@itadakimasu/db";

const router = Router();

// GET /api/r/:slug — public, no auth required
router.get("/:slug", async (req, res, next): Promise<void> => {
  try {
    const { slug } = req.params;

    if (!slug) {
      res.status(400).json({ error: "Missing slug", statusCode: 400 });
      return;
    }

    const [recipe] = await db
      .select()
      .from(recipes)
      .where(eq(recipes.shareSlug, slug))
      .limit(1);

    if (!recipe) {
      res.status(404).json({ error: "Recipe not found", statusCode: 404 });
      return;
    }

    const recipeIngredients = await db
      .select()
      .from(ingredients)
      .where(eq(ingredients.recipeId, recipe.id))
      .orderBy(ingredients.sortOrder);

    res.json({
      id: recipe.id,
      dishName: recipe.dishName,
      animeSource: recipe.animeSource,
      shareSlug: recipe.shareSlug,
      dietaryFlags: recipe.dietaryFlags,
      difficulty: recipe.difficulty,
      nutrition: recipe.nutrition,
      steps: recipe.steps,
      createdAt: recipe.createdAt,
      ingredients: recipeIngredients.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        unit: i.unit,
        isScalable: i.isScalable,
        sortOrder: i.sortOrder,
      })),
      isPublicShare: true,
    });
  } catch (err) {
    next(err);
  }
});

export { router as publicRouter };
