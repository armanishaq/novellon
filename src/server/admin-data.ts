import { asc, desc, eq } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/db";
import { authors, books, categories, chapters, reviews } from "@/db/schema";

/** Admin-side reads: raw DB rows (numeric ids) or null when no DB is configured. */

export async function adminBooks() {
  const db = getDb();
  if (!db) return null;
  try {
    return await db
      .select({
        id: books.id,
        title: books.title,
        status: books.status,
        language: books.language,
        isFeatured: books.isFeatured,
        ratingAvg: books.ratingAvg,
        ratingCount: books.ratingCount,
        authorName: authors.name,
        categoryName: categories.nameEn,
      })
      .from(books)
      .innerJoin(authors, eq(books.authorId, authors.id))
      .innerJoin(categories, eq(books.categoryId, categories.id))
      .orderBy(asc(books.title));
  } catch {
    return null;
  }
}

export async function adminBook(id: number) {
  const db = getDb();
  if (!db) return null;
  const [book] = await db.select().from(books).where(eq(books.id, id));
  if (!book) return null;
  const chaps = await db
    .select()
    .from(chapters)
    .where(eq(chapters.bookId, id))
    .orderBy(asc(chapters.position));
  return { book, chapters: chaps };
}

export async function adminAuthors() {
  const db = getDb();
  if (!db) return null;
  try {
    return await db.select().from(authors).orderBy(asc(authors.name));
  } catch {
    return null;
  }
}

export async function adminAuthor(id: number) {
  const db = getDb();
  if (!db) return null;
  const [row] = await db.select().from(authors).where(eq(authors.id, id));
  return row ?? null;
}

export async function adminCategories() {
  const db = getDb();
  if (!db) return null;
  try {
    return await db.select().from(categories).orderBy(asc(categories.nameEn));
  } catch {
    return null;
  }
}

export async function adminCategory(id: number) {
  const db = getDb();
  if (!db) return null;
  const [row] = await db.select().from(categories).where(eq(categories.id, id));
  return row ?? null;
}

export async function adminLookups() {
  const db = getDb();
  if (!db) return null;
  const [a, c] = await Promise.all([
    db.select({ id: authors.id, name: authors.name }).from(authors).orderBy(asc(authors.name)),
    db.select({ id: categories.id, name: categories.nameEn }).from(categories).orderBy(asc(categories.nameEn)),
  ]);
  return { authors: a, categories: c };
}

/** Reviews for moderation: pending first, then newest. Null when no DB. */
export async function adminReviews() {
  const db = getDb();
  if (!db) return null;
  try {
    const rows = await db
      .select({
        id: reviews.id,
        publicId: reviews.publicId,
        displayName: reviews.displayName,
        body: reviews.body,
        stars: reviews.stars,
        moderationStatus: reviews.moderationStatus,
        createdAt: reviews.createdAt,
        bookTitle: books.title,
      })
      .from(reviews)
      .innerJoin(books, eq(reviews.bookId, books.id))
      .orderBy(desc(reviews.createdAt));
    return rows.sort((a, b) =>
      a.moderationStatus === b.moderationStatus
        ? 0
        : a.moderationStatus === "pending"
          ? -1
          : b.moderationStatus === "pending"
            ? 1
            : 0,
    );
  } catch {
    return null;
  }
}

export { isDbConfigured };
