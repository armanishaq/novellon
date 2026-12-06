import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { books as booksT, reviews as reviewsT } from "@/db/schema";

export interface ApprovedReview {
  id: string;
  displayName: string | null;
  body: string;
  stars: number | null;
  createdAt: string;
}

/**
 * Public read side of the community system: only `approved` reviews are
 * ever returned. In no-DB mode there is nothing server-side to show —
 * visitors see their own pending submissions from localStorage instead.
 */
export async function getApprovedReviews(bookPublicId: string): Promise<ApprovedReview[]> {
  const db = getDb();
  if (!db) return [];
  try {
    const [book] = await db
      .select({ id: booksT.id })
      .from(booksT)
      .where(eq(booksT.publicId, bookPublicId));
    if (!book) return [];
    const rows = await db
      .select()
      .from(reviewsT)
      .where(and(eq(reviewsT.bookId, book.id), eq(reviewsT.moderationStatus, "approved")))
      .orderBy(desc(reviewsT.createdAt));
    return rows.map((r) => ({
      id: r.publicId,
      displayName: r.displayName,
      body: r.body,
      stars: r.stars,
      createdAt: r.createdAt.toISOString().slice(0, 10),
    }));
  } catch {
    return [];
  }
}

export async function getRatingSummary(
  bookPublicId: string,
): Promise<{ avg: number; count: number } | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const [book] = await db
      .select({ ratingAvg: booksT.ratingAvg, ratingCount: booksT.ratingCount })
      .from(booksT)
      .where(eq(booksT.publicId, bookPublicId));
    if (!book) return null;
    return { avg: Number(book.ratingAvg), count: book.ratingCount };
  } catch {
    return null;
  }
}
