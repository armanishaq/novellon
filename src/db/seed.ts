/**
 * Seed script — populates a real Postgres database from src/db/seed-data.ts.
 * Usage:  docker compose up -d  →  npm run db:migrate  →  npm run db:seed
 * Requires DATABASE_URL. Also upserts the Super Admin row from
 * ADMIN_EMAIL / ADMIN_PASSWORD_HASH when both are set.
 */
import { eq } from "drizzle-orm";
import { getDb } from "./index";
import { admins, authors, books, categories, chapters } from "./schema";
import { seedAuthors, seedBooks, seedCategories } from "./seed-data";
import { wordCount } from "@/lib/types";

async function main() {
  const db = getDb();
  if (!db) {
    console.error("DATABASE_URL is not set — nothing to seed.");
    process.exit(1);
  }

  console.log("Seeding categories…");
  const categoryIds = new Map<string, number>();
  for (const c of seedCategories) {
    const [row] = await db
      .insert(categories)
      .values({ slug: c.slug, nameEn: c.nameEn, nameUr: c.nameUr })
      .onConflictDoUpdate({ target: categories.slug, set: { nameEn: c.nameEn, nameUr: c.nameUr } })
      .returning({ id: categories.id });
    categoryIds.set(c.slug, row.id);
  }

  console.log("Seeding authors…");
  const authorIds = new Map<string, number>();
  for (const a of seedAuthors) {
    const [row] = await db
      .insert(authors)
      .values({ slug: a.slug, name: a.name, bio: a.bio, language: a.language })
      .onConflictDoUpdate({ target: authors.slug, set: { name: a.name, bio: a.bio } })
      .returning({ id: authors.id });
    authorIds.set(a.slug, row.id);
  }

  console.log("Seeding books + chapters…");
  for (const b of seedBooks) {
    const existing = await db.select({ id: books.id }).from(books).where(eq(books.title, b.title));
    let bookId: number;
    if (existing.length) {
      bookId = existing[0].id;
      await db.delete(chapters).where(eq(chapters.bookId, bookId));
    } else {
      const [row] = await db
        .insert(books)
        .values({
          authorId: authorIds.get(b.authorSlug)!,
          categoryId: categoryIds.get(b.categorySlug)!,
          title: b.title,
          subtitle: b.subtitle,
          description: b.description,
          language: b.language,
          status: b.status,
          isFeatured: b.isFeatured,
          publishedAt: b.publishedAt ? new Date(b.publishedAt) : null,
          ratingAvg: String(b.ratingAvg),
          ratingCount: b.ratingCount,
          readsCount: b.readsCount,
        })
        .returning({ id: books.id });
      bookId = row.id;
    }
    for (const ch of b.chapters) {
      await db.insert(chapters).values({
        bookId,
        position: ch.position,
        title: ch.title,
        content: { paragraphs: ch.paragraphs },
        wordCount: wordCount(ch.paragraphs),
      });
    }
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminHash = process.env.ADMIN_PASSWORD_HASH;
  if (adminEmail && adminHash && !adminHash.includes("replacewith")) {
    console.log("Upserting Super Admin…");
    await db
      .insert(admins)
      .values({ email: adminEmail, passwordHash: adminHash })
      .onConflictDoUpdate({ target: admins.email, set: { passwordHash: adminHash } });
  }

  console.log("Seed complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
