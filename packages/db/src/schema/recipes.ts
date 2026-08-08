import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";
import { users } from "./users.js";
import { jobs } from "./jobs.js";

export const recipes = pgTable("recipes", {
  id: uuid("id").primaryKey().defaultRandom(),
  jobId: uuid("job_id")
    .notNull()
    .references(() => jobs.id, { onDelete: "cascade" }),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  shareSlug: text("share_slug").notNull().unique(),
  dishName: text("dish_name").notNull(),
  animeSource: text("anime_source"),
  steps: jsonb("steps").notNull().default([]),
  dietaryFlags: jsonb("dietary_flags").notNull().default({}),
  difficulty: jsonb("difficulty").notNull().default({}),
  nutrition: jsonb("nutrition").notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Recipe = typeof recipes.$inferSelect;
export type NewRecipe = typeof recipes.$inferInsert;
