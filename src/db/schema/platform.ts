import {
  pgTable,
  bigint,
  uuid,
  text,
  jsonb,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

/**
 * Postgres-backed job queue. Workers claim rows with
 * SELECT ... FOR UPDATE SKIP LOCKED (postgres-patterns queue pattern).
 */
export const jobQueue = pgTable(
  "job_queue",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    kind: text("kind").notNull(), // index_book | refresh_sitemap | thumbnail_cover ...
    payload: jsonb("payload").notNull().default({}),
    status: text("status").notNull().default("pending"), // pending | processing | done | failed
    runAt: timestamp("run_at", { withTimezone: true }).notNull().defaultNow(),
    lockedAt: timestamp("locked_at", { withTimezone: true }),
    attempts: bigint("attempts", { mode: "number" }).notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("job_queue_claim_idx").on(t.status, t.runAt),
    index("job_queue_payload_idx").using("gin", t.payload),
  ],
);

/** Transactional outbox: drives search indexing + sitemap refresh after writes. */
export const outboxEvents = pgTable(
  "outbox_events",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    publicId: uuid("public_id").notNull().defaultRandom().unique(),
    aggregate: text("aggregate").notNull(), // book | author | category
    aggregateId: bigint("aggregate_id", { mode: "number" }).notNull(),
    eventType: text("event_type").notNull(), // created | updated | published | deleted
    payload: jsonb("payload").notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
  },
  (t) => [
    index("outbox_unpublished_idx")
      .on(t.createdAt)
      .where(sql`${t.publishedAt} is null`),
  ],
);
