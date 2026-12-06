"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { authors, books, categories, chapters, reviews } from "@/db/schema";
import { isAdmin } from "@/server/guard";
import { wordCount } from "@/lib/types";

export interface ActionState {
  error?: string;
  ok?: boolean;
}

const DB_OFF =
  "Database not configured. Set DATABASE_URL, run `npm run db:migrate` and `npm run db:seed` to enable editing. (The public site is currently serving the bundled seed catalog.)";

async function guard(): Promise<{ db: NonNullable<ReturnType<typeof getDb>> } | { error: string }> {
  if (!(await isAdmin())) return { error: "Not authorized." };
  const db = getDb();
  if (!db) return { error: DB_OFF };
  return { db };
}

function refresh() {
  revalidatePath("/", "layout");
}

/* ------------------------------- Books ------------------------------- */

const bookSchema = z.object({
  id: z.coerce.number().optional(),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  description: z.string().optional(),
  language: z.enum(["en", "ur", "multi"]),
  authorId: z.coerce.number(),
  categoryId: z.coerce.number(),
  status: z.enum(["draft", "published", "archived"]),
  isFeatured: z.coerce.boolean().optional(),
});

export async function saveBook(formData: FormData): Promise<void> {
  const g = await guard();
  if ("error" in g) throw new Error(g.error);
  const parsed = bookSchema.parse({
    id: formData.get("id") || undefined,
    title: formData.get("title"),
    subtitle: formData.get("subtitle") || undefined,
    description: formData.get("description") || undefined,
    language: formData.get("language"),
    authorId: formData.get("authorId"),
    categoryId: formData.get("categoryId"),
    status: formData.get("status"),
    isFeatured: formData.get("isFeatured") === "on",
  });
  const values = {
    title: parsed.title,
    subtitle: parsed.subtitle ?? null,
    description: parsed.description ?? null,
    language: parsed.language,
    authorId: parsed.authorId,
    categoryId: parsed.categoryId,
    status: parsed.status,
    isFeatured: Boolean(parsed.isFeatured),
    publishedAt:
      parsed.status === "published" ? new Date() : null,
    updatedAt: new Date(),
  };
  if (parsed.id) {
    await g.db.update(books).set(values).where(eq(books.id, parsed.id));
  } else {
    await g.db.insert(books).values(values);
  }
  refresh();
  redirect("/admin/books");
}

export async function deleteBook(formData: FormData): Promise<void> {
  const g = await guard();
  if ("error" in g) throw new Error(g.error);
  const id = Number(formData.get("id"));
  await g.db.delete(books).where(eq(books.id, id));
  refresh();
  redirect("/admin/books");
}

/* ------------------------------ Chapters ------------------------------ */

const chapterSchema = z.object({
  id: z.coerce.number().optional(),
  bookId: z.coerce.number(),
  position: z.coerce.number().int().min(1),
  title: z.string().min(1),
  content: z.string().min(1),
});

export async function saveChapter(formData: FormData): Promise<void> {
  const g = await guard();
  if ("error" in g) throw new Error(g.error);
  const parsed = chapterSchema.parse({
    id: formData.get("id") || undefined,
    bookId: formData.get("bookId"),
    position: formData.get("position"),
    title: formData.get("title"),
    content: formData.get("content"),
  });
  const paragraphs = parsed.content.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const values = {
    bookId: parsed.bookId,
    position: parsed.position,
    title: parsed.title,
    content: { paragraphs },
    wordCount: wordCount(paragraphs),
    updatedAt: new Date(),
  };
  if (parsed.id) {
    await g.db.update(chapters).set(values).where(eq(chapters.id, parsed.id));
  } else {
    await g.db.insert(chapters).values(values);
  }
  refresh();
  redirect(`/admin/books/${parsed.bookId}`);
}

export async function deleteChapter(formData: FormData): Promise<void> {
  const g = await guard();
  if ("error" in g) throw new Error(g.error);
  const id = Number(formData.get("id"));
  const bookId = Number(formData.get("bookId"));
  await g.db.delete(chapters).where(eq(chapters.id, id));
  refresh();
  redirect(`/admin/books/${bookId}`);
}

/* ------------------------------- Authors ------------------------------ */

const authorSchema = z.object({
  id: z.coerce.number().optional(),
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  bio: z.string().optional(),
  photoUrl: z.string().optional(),
  language: z.enum(["en", "ur", "multi"]),
});

export async function saveAuthor(formData: FormData): Promise<void> {
  const g = await guard();
  if ("error" in g) throw new Error(g.error);
  const parsed = authorSchema.parse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    slug: formData.get("slug"),
    bio: formData.get("bio") || undefined,
    photoUrl: formData.get("photoUrl") || undefined,
    language: formData.get("language"),
  });
  const values = {
    name: parsed.name,
    slug: parsed.slug,
    bio: parsed.bio ?? null,
    photoUrl: parsed.photoUrl ?? null,
    language: parsed.language,
    updatedAt: new Date(),
  };
  if (parsed.id) {
    await g.db.update(authors).set(values).where(eq(authors.id, parsed.id));
  } else {
    await g.db.insert(authors).values(values);
  }
  refresh();
  redirect("/admin/authors");
}

export async function deleteAuthor(formData: FormData): Promise<void> {
  const g = await guard();
  if ("error" in g) throw new Error(g.error);
  const id = Number(formData.get("id"));
  await g.db.delete(authors).where(eq(authors.id, id));
  refresh();
  redirect("/admin/authors");
}

/* ----------------------------- Categories ----------------------------- */

const categorySchema = z.object({
  id: z.coerce.number().optional(),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  nameEn: z.string().min(1),
  nameUr: z.string().min(1),
});

export async function saveCategory(formData: FormData): Promise<void> {
  const g = await guard();
  if ("error" in g) throw new Error(g.error);
  const parsed = categorySchema.parse({
    id: formData.get("id") || undefined,
    slug: formData.get("slug"),
    nameEn: formData.get("nameEn"),
    nameUr: formData.get("nameUr"),
  });
  if (parsed.id) {
    await g.db
      .update(categories)
      .set({ slug: parsed.slug, nameEn: parsed.nameEn, nameUr: parsed.nameUr })
      .where(eq(categories.id, parsed.id));
  } else {
    await g.db.insert(categories).values({
      slug: parsed.slug,
      nameEn: parsed.nameEn,
      nameUr: parsed.nameUr,
    });
  }
  refresh();
  redirect("/admin/categories");
}

export async function deleteCategory(formData: FormData): Promise<void> {
  const g = await guard();
  if ("error" in g) throw new Error(g.error);
  const id = Number(formData.get("id"));
  await g.db.delete(categories).where(eq(categories.id, id));
  refresh();
  redirect("/admin/categories");
}

/* ------------------------------- Reviews ------------------------------ */

/** Approve or reject a reader review. Only `approved` reviews render publicly. */
export async function setReviewStatus(formData: FormData): Promise<void> {
  const g = await guard();
  if ("error" in g) throw new Error(g.error);
  const id = Number(formData.get("id"));
  const status = String(formData.get("status"));
  if (!Number.isFinite(id) || !["approved", "rejected", "pending"].includes(status)) {
    throw new Error("Invalid review moderation request.");
  }
  await g.db
    .update(reviews)
    .set({ moderationStatus: status })
    .where(eq(reviews.id, id));
  refresh();
  redirect("/admin/reviews");
}

export async function deleteReview(formData: FormData): Promise<void> {
  const g = await guard();
  if ("error" in g) throw new Error(g.error);
  const id = Number(formData.get("id"));
  await g.db.delete(reviews).where(eq(reviews.id, id));
  refresh();
  redirect("/admin/reviews");
}
