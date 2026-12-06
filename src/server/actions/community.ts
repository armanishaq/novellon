"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { avg, count, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { books, ratings, reviews } from "@/db/schema";

/**
 * Public, anonymous community writes (business model v2: no reader
 * accounts). The client sends its stable localStorage visitor id; the
 * server stores only a SHA-256 hash of it (`visitor_hash`), which is what
 * the ratings table's UNIQUE(book_id, visitor_hash) enforces.
 *
 * When no database is configured these actions report `{ mode: "local" }`
 * and the client persists to localStorage instead — nothing is lost, but
 * nothing is shared or moderated server-side either (see README).
 */

export type RatingResult =
  | { mode: "db"; avg: number; count: number }
  | { mode: "local" }
  | { mode: "error"; message: string };

export type ReviewResult =
  | { mode: "db" }
  | { mode: "local" }
  | { mode: "error"; message: string };

function hashVisitor(visitorId: string): string {
  return createHash("sha256").update(`novellon:${visitorId}`).digest("hex");
}

const ratingSchema = z.object({
  bookPublicId: z.string().min(1),
  stars: z.number().int().min(1).max(5),
  visitorId: z.string().min(8).max(200),
});

export async function submitRating(input: {
  bookPublicId: string;
  stars: number;
  visitorId: string;
}): Promise<RatingResult> {
  const db = getDb();
  if (!db) return { mode: "local" };
  const parsed = ratingSchema.safeParse(input);
  if (!parsed.success) return { mode: "error", message: "Invalid rating." };
  try {
    const [book] = await db
      .select({ id: books.id })
      .from(books)
      .where(eq(books.publicId, parsed.data.bookPublicId));
    if (!book) return { mode: "error", message: "Book not found." };

    const visitorHash = hashVisitor(parsed.data.visitorId);
    await db
      .insert(ratings)
      .values({ bookId: book.id, stars: parsed.data.stars, visitorHash })
      .onConflictDoUpdate({
        target: [ratings.bookId, ratings.visitorHash],
        set: { stars: parsed.data.stars },
      });

    const [agg] = await db
      .select({ a: avg(ratings.stars), c: count() })
      .from(ratings)
      .where(eq(ratings.bookId, book.id));
    const newCount = Number(agg?.c ?? 0);
    const newAvg = Number(agg?.a ?? 0);
    await db
      .update(books)
      .set({ ratingAvg: newAvg.toFixed(2), ratingCount: newCount, updatedAt: new Date() })
      .where(eq(books.id, book.id));

    revalidatePath("/[locale]/book/[publicId]", "page");
    return { mode: "db", avg: Math.round(newAvg * 100) / 100, count: newCount };
  } catch {
    return { mode: "error", message: "Could not save your rating. Please try again." };
  }
}

const reviewSchema = z.object({
  bookPublicId: z.string().min(1),
  name: z.string().max(80).optional(),
  stars: z.number().int().min(1).max(5).nullable().optional(),
  body: z.string().min(3).max(2000),
  visitorId: z.string().min(8).max(200),
});

export async function submitReview(input: {
  bookPublicId: string;
  name?: string;
  stars?: number | null;
  body: string;
  visitorId: string;
}): Promise<ReviewResult> {
  const db = getDb();
  if (!db) return { mode: "local" };
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { mode: "error", message: "Invalid review." };
  try {
    const [book] = await db
      .select({ id: books.id })
      .from(books)
      .where(eq(books.publicId, parsed.data.bookPublicId));
    if (!book) return { mode: "error", message: "Book not found." };
    await db.insert(reviews).values({
      bookId: book.id,
      displayName: parsed.data.name?.trim() ? parsed.data.name.trim() : null,
      body: parsed.data.body.trim(),
      stars: parsed.data.stars ?? null,
      moderationStatus: "pending",
    });
    revalidatePath("/admin/reviews");
    return { mode: "db" };
  } catch {
    return { mode: "error", message: "Could not save your review. Please try again." };
  }
}
