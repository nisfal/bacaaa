import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { env } from "@/lib/env";
import * as schema from "./schema";

let dbInstance: NeonHttpDatabase<typeof schema> | null = null;

export function getDb(): NeonHttpDatabase<typeof schema> {
  const connectionString = process.env.DATABASE_URL || env.DATABASE_URL;
  if (!connectionString || !connectionString.startsWith("postgres")) {
    throw new Error(
      "DATABASE_URL belum dikonfigurasi. Tambahkan connection string Neon PostgreSQL ke .env.local."
    );
  }
  if (!dbInstance) {
    const sql = neon(connectionString);
    dbInstance = drizzle(sql, { schema });
  }
  return dbInstance;
}

export type AppDatabase = NeonHttpDatabase<typeof schema>;
export { schema };
