import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

let cached: NodePgDatabase<typeof schema> | null = null;

/** True when a real database is configured. The app falls back to seed data otherwise. */
export function isDbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/** Lazily-created Drizzle client. Returns null when DATABASE_URL is not set. */
export function getDb(): NodePgDatabase<typeof schema> | null {
  if (!isDbConfigured()) return null;
  if (!cached) {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    cached = drizzle(pool, { schema });
  }
  return cached;
}

export { schema };
