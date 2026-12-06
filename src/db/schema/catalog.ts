import {
  pgTable,
  bigint,
  uuid,
  text,
  timestamp,
  index,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

/** Authors are catalog entities managed by the Super Admin — NOT user accounts (v2). */
export const authors = pgTable(
  "authors",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    publicId: uuid("public_id").notNull().defaultRandom().unique(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    bio: text("bio"),
    photoUrl: text("photo_url"),
    language: text("language").notNull().default("en"), // en | ur | multi
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("authors_slug_idx").on(t.slug)],
);

export const categories = pgTable(
  "categories",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    publicId: uuid("public_id").notNull().defaultRandom().unique(),
    slug: text("slug").notNull().unique(),
    nameEn: text("name_en").notNull(),
    nameUr: text("name_ur").notNull(),
    parentId: bigint("parent_id", { mode: "number" }).references(
      (): AnyPgColumn => categories.id,
      { onDelete: "set null" },
    ),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("categories_parent_idx").on(t.parentId)],
);
