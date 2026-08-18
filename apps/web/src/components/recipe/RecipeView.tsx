"use client";

import { useState } from "react";
import { BookOpen } from "lucide-react";
import type { Recipe } from "@/src/types";
import { DietaryPills } from "./DietaryPills";
import { DifficultyBar } from "./DifficultyBar";
import { ShareButton } from "./ShareButton";
import { ServingScaler } from "./ServingScaler";
import { IngredientList } from "./IngredientList";
import { StepList } from "./StepList";
import { NutritionPanel } from "./NutritionPanel";

interface RecipeViewProps {
  recipe: Recipe;
}

export function RecipeView({ recipe }: RecipeViewProps) {
  const [multiplier, setMultiplier] = useState(1);

  return (
    <article>
      {/* Sticky header */}
      <div
        style={{
          position: "sticky",
          top: "56px",
          zIndex: 40,
          backgroundColor: "var(--color-bg)",
          paddingTop: "16px",
          paddingBottom: "16px",
          borderBottom: "1px solid var(--color-border-subtle)",
          marginLeft: "-24px",
          marginRight: "-24px",
          paddingLeft: "24px",
          paddingRight: "24px",
        }}
      >
        {/* Row 1: Dish name */}
        <h1
          className="text-display"
          style={{ color: "var(--color-text-primary)", marginBottom: "12px" }}
        >
          {recipe.dishName}
        </h1>

        {/* Row 2: Pills + DifficultyBar + Share */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ flex: 1 }}>
            <DietaryPills flags={recipe.dietaryFlags} />
          </div>
          <DifficultyBar difficulty={recipe.difficulty} />
          <ShareButton shareSlug={recipe.shareSlug} />
        </div>
      </div>

      {/* Anime source */}
      {recipe.animeSource && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            paddingTop: "16px",
          }}
        >
          <BookOpen
            size={14}
            aria-hidden="true"
            style={{ color: "var(--color-text-tertiary)" }}
          />
          <span
            className="text-small"
            style={{
              color: "var(--color-text-tertiary)",
              fontStyle: "italic",
            }}
          >
            As seen in {recipe.animeSource}
          </span>
        </div>
      )}

      {/* Body */}
      <div
        style={{ paddingTop: "32px", display: "flex", flexDirection: "column", gap: "40px" }}
      >
        {/* Ingredients section */}
        <section aria-labelledby="ingredients-heading">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "16px",
            }}
          >
            <h2
              id="ingredients-heading"
              className="text-h2"
              style={{ color: "var(--color-text-primary)" }}
            >
              Ingredients
            </h2>
            <ServingScaler onMultiplierChange={setMultiplier} />
          </div>
          <IngredientList
            ingredients={recipe.ingredients}
            multiplier={multiplier}
          />
        </section>

        {/* Steps section */}
        <section aria-labelledby="steps-heading">
          <h2
            id="steps-heading"
            className="text-h2"
            style={{ color: "var(--color-text-primary)", marginBottom: "20px" }}
          >
            Instructions
          </h2>
          <StepList steps={recipe.steps} />
        </section>

        {/* Nutrition */}
        <section aria-labelledby="nutrition-heading">
          <h2
            id="nutrition-heading"
            className="text-h2"
            style={{ color: "var(--color-text-primary)", marginBottom: "16px" }}
          >
            Nutrition
          </h2>
          <NutritionPanel nutrition={recipe.nutrition} multiplier={multiplier} />
        </section>
      </div>
    </article>
  );
}
