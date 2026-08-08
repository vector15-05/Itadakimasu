import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as usersSchema from "./schema/users.js";
import * as sessionsSchema from "./schema/sessions.js";
import * as accountsSchema from "./schema/accounts.js";
import * as verificationsSchema from "./schema/verifications.js";
import * as jobsSchema from "./schema/jobs.js";
import * as recipesSchema from "./schema/recipes.js";
import * as ingredientsSchema from "./schema/ingredients.js";

const schema = {
  ...usersSchema,
  ...sessionsSchema,
  ...accountsSchema,
  ...verificationsSchema,
  ...jobsSchema,
  ...recipesSchema,
  ...ingredientsSchema,
};

const connectionString = process.env["DATABASE_URL"];
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is required");
}

const queryClient = postgres(connectionString, { ssl: "require" });
export const db = drizzle(queryClient, { schema });

// Re-export all schema objects and types
export * from "./schema/users.js";
export * from "./schema/sessions.js";
export * from "./schema/accounts.js";
export * from "./schema/verifications.js";
export * from "./schema/jobs.js";
export * from "./schema/recipes.js";
export * from "./schema/ingredients.js";
