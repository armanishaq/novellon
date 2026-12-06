import { asc, desc, eq } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/db";
import { authors as authorsT, books as booksT, categories as categoriesT, chapters as chaptersT } from "@/db/schema";
import { seedAuthors, seedBooks, seedCategories } from "@/db/seed-data";
import type { AuthorData, BookData, CategoryData } from "@/lib/types";

/**
 * Read-side data access.
 * Uses Postgres when DATABASE_URL is set; on ANY error (or no DB) it falls
 * back to the bundled seed catalog so the public site always renders.
 */

export async function getCategories(): Promise<CategoryData[]> {
  const db = getDb();
  if (db) {
    try {
      const rows = await db.select().from(categoriesT).orderBy(asc(categoriesT.nameEn));
      if (rows.length) {
        return rows.map((r) => ({ slug: r.slug, nameEn: r.nameEn, nameUr: r.nameUr }));
      }
    } catch {
      /* fall through to seed */
    }
  }
  return seedCategories;
}

export async function getAuthors(): Promise<AuthorData[]> {
  const db = getDb();
  if (db) {
    try {
      const rows = await db.select().from(authorsT).orderBy(asc(authorsT.name));
      if (rows.length) {
        return rows.map((r) => ({
          slug: r.slug,
          name: r.name,
          bio: r.bio ?? "",
          language: (r.language as AuthorData["language"]) ?? "en",
        }));
      }
    } catch {
      /* fall through to seed */
    }
  }
  return seedAuthors;
}

export async function getBooks(opts?: { publishedOnly?: boolean }): Promise<BookData[]> {
  const publishedOnly = opts?.publishedOnly ?? true;
  const db = getDb();
  if (db) {
    try {
      const rows = await db
        .select({
          book: booksT,
          authorSlug: authorsT.slug,
          authorName: authorsT.name,
          categorySlug: categoriesT.slug,
        })
        .from(booksT)
        .innerJoin(authorsT, eq(booksT.authorId, authorsT.id))
        .innerJoin(categoriesT, eq(booksT.categoryId, categoriesT.id))
        .orderBy(desc(booksT.isFeatured), desc(booksT.publishedAt));

      if (rows.length) {
        const result: BookData[] = [];
        for (const r of rows) {
          if (publishedOnly && r.book.status !== "published") continue;
          const chaps = await db
            .select()
            .from(chaptersT)
            .where(eq(chaptersT.bookId, r.book.id))
            .orderBy(asc(chaptersT.position));
          result.push({
            publicId: r.book.publicId,
            title: r.book.title,
            subtitle: r.book.subtitle,
            description: r.book.description ?? "",
            language: r.book.language as BookData["language"],
            authorSlug: r.authorSlug,
            authorName: r.authorName,
            categorySlug: r.categorySlug,
            status: r.book.status as BookData["status"],
            isFeatured: r.book.isFeatured,
            publishedAt: r.book.publishedAt ? r.book.publishedAt.toISOString().slice(0, 10) : null,
            ratingAvg: Number(r.book.ratingAvg),
            ratingCount: r.book.ratingCount,
            readsCount: r.book.readsCount,
            chapters: chaps.map((c) => ({
              position: c.position,
              title: c.title,
              paragraphs: c.content.paragraphs,
            })),
          });
        }
        if (result.length) return result;
      }
    } catch {
      /* fall through to seed */
    }
  }
  return publishedOnly ? seedBooks.filter((b) => b.status === "published") : seedBooks;
}

export async function getBookByPublicId(publicId: string): Promise<BookData | null> {
  const all = await getBooks({ publishedOnly: false });
  return all.find((b) => b.publicId === publicId) ?? null;
}

export async function getFeaturedBooks(): Promise<BookData[]> {
  const all = await getBooks();
  const featured = all.filter((b) => b.isFeatured);
  return (featured.length ? featured : all).slice(0, 5);
}

/** Trending shelf: the flagship editions first, then by reads. */
export async function getTrendingBooks(limit = 6): Promise<BookData[]> {
  const all = await getBooks();
  const flagship = all.filter((b) => b.editionGroup);
  const rest = all
    .filter((b) => !b.editionGroup)
    .sort((a, b) => b.readsCount - a.readsCount);
  return [...flagship, ...rest].slice(0, limit);
}

/**
 * The other edition of the same work (e.g. Urdu original ↔ English edition),
 * linked via the shared `editionGroup` slug in the seed-data layer.
 */
export async function getEditionSibling(book: BookData): Promise<BookData | null> {
  if (!book.editionGroup) return null;
  const all = await getBooks({ publishedOnly: false });
  return (
    all.find((b) => b.editionGroup === book.editionGroup && b.publicId !== book.publicId) ??
    null
  );
}

export { isDbConfigured };
