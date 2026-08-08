import { defineConfig } from "drizzle-kit";

const connectionString = process.env["DATABASE_URL"];
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is required for migrations");
}

export default defineConfig({
  out: "./drizzle",
  schema: "./src/schema/*.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: connectionString,
  },
});
