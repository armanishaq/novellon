import {
  pgTable,
  bigint,
  uuid,
  text,
  boolean,
  integer,
  numeric,
  jsonb,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { authors, categories } from "./catalog";
import { tsvector } from "./types";

export const books = pgTable(
  "books",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    publicId: uuid("public_id").notNull().defaultRandom().unique(),
    authorId: bigint("author_id", { mode: "number" })
      .notNull()
      .references(() => authors.id, { onDelete: "restrict" }),
    categoryId: bigint("category_id", { mode: "number" })
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    description: text("description"),
    language: text("language").notNull().default("en"), // en | ur | multi
    coverUrl: text("cover_url"),
    status: text("status").notNull().default("draft"), // draft | published | archived
    isFeatured: boolean("is_featured").notNull().default(false),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    searchVector: tsvector("search_vector"),
    ratingAvg: numeric("rating_avg", { precision: 3, scale: 2 }).notNull().default("0"),
    ratingCount: integer("rating_count").notNull().default(0),
    readsCount: bigint("reads_count", { mode: "number" }).notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("books_category_published_idx").on(t.categoryId, t.publishedAt),
    index("books_author_status_idx").on(t.authorId, t.status),
    index("books_search_vector_idx").using("gin", t.searchVector),
    index("books_published_idx")
      .on(t.status)
      .where(sql`${t.status} = 'published'`),
  ],
);

export interface ChapterContent {
  paragraphs: string[];
}

export const chapters = pgTable(
  "chapters",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    publicId: uuid("public_id").notNull().defaultRandom().unique(),
    bookId: bigint("book_id", { mode: "number" })
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    title: text("title").notNull(),
    content: jsonb("content").$type<ChapterContent>().notNull(),
    wordCount: integer("word_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("chapters_book_position_unique").on(t.bookId, t.position),
    index("chapters_book_idx").on(t.bookId),
  ],
);

export const tags = pgTable("tags", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
});

export const bookTags = pgTable(
  "book_tags",
  {
    bookId: bigint("book_id", { mode: "number" })
      .notNull()
      .references(() => books.id, { onDelete: "cascade" }),
    tagId: bigint("tag_id", { mode: "number" })
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => [
    uniqueIndex("book_tags_pk").on(t.bookId, t.tagId),
    index("book_tags_tag_idx").on(t.tagId),
  ],
);
