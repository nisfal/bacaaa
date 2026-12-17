import fs from "node:fs";
import { defineConfig } from "drizzle-kit";

if (typeof process.loadEnvFile === "function") {
  if (fs.existsSync(".env.local")) {
    process.loadEnvFile(".env.local");
  }
  if (fs.existsSync(".env")) {
    process.loadEnvFile(".env");
  }
}

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url:
      process.env.DATABASE_URL_UNPOOLED ||
      process.env.DATABASE_URL ||
      "postgresql://localhost:5432/assessment",
  },
  verbose: true,
  strict: true,
});
