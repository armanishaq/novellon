import {
  pgTable,
  bigint,
  uuid,
  text,
  smallint,
  timestamp,
  index,
  uniqueIndex,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { books } from "./books";

/** Anonymous ratings: one per visitor fingerprint, no reader accounts (v2). */
export const ratings = pgTable(
  "ratings",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    bookId: bigint("book_id", { mode: "number" })
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    stars: smallint("stars").notNull(),
    visitorHash: text("visitor_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("ratings_book_visitor_unique").on(t.bookId, t.visitorHash),
    index("ratings_book_idx").on(t.bookId),
    check("ratings_stars_range", sql`${t.stars} between 1 and 5`),
  ],
);

/** Anonymous reviews with an optional display name; Super Admin moderates. */
export const reviews = pgTable(
  "reviews",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    publicId: uuid("public_id").notNull().defaultRandom().unique(),
    bookId: bigint("book_id", { mode: "number" })
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    displayName: text("display_name"),
    body: text("body").notNull(),
    stars: smallint("stars"),
    moderationStatus: text("moderation_status").notNull().default("pending"), // pending | approved | rejected
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("reviews_book_status_idx").on(t.bookId, t.moderationStatus),
    check("reviews_stars_range", sql`${t.stars} is null or (${t.stars} between 1 and 5)`),
  ],
);

export const moderationReports = pgTable(
  "moderation_reports",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    publicId: uuid("public_id").notNull().defaultRandom().unique(),
    targetType: text("target_type").notNull(), // review | book | chapter
    targetId: bigint("target_id", { mode: "number" }).notNull(),
    reason: text("reason").notNull(),
    status: text("status").notNull().default("open"), // open | resolved | dismissed
    handledBy: bigint("handled_by", { mode: "number" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (t) => [index("moderation_reports_status_idx").on(t.status, t.createdAt)],
);
