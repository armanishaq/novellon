import { customType } from "drizzle-orm/pg-core";

/** Case-insensitive email type (requires the citext extension, added in migration 0000). */
export const citext = customType<{ data: string; driverData: string }>({
  dataType() {
    return "citext";
  },
});

/** Postgres full-text search vector, maintained by the app/seed on write. */
export const tsvector = customType<{ data: string; driverData: string }>({
  dataType() {
    return "tsvector";
  },
});
