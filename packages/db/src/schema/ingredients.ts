import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  numeric,
} from "drizzle-orm/pg-core";
import { recipes } from "./recipes.js";

export const ingredients = pgTable("ingredients", {
  id: uuid("id").primaryKey().defaultRandom(),
  recipeId: uuid("recipe_id")
    .notNull()
    .references(() => recipes.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  quantity: numeric("quantity").notNull(),
  unit: text("unit").notNull(),
  isScalable: boolean("is_scalable").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export type Ingredient = typeof ingredients.$inferSelect;
export type NewIngredient = typeof ingredients.$inferInsert;
