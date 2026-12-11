import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { getBooks } from "@/server/data";

const LOCALES = ["en", "ur"] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const books = await getBooks();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    entries.push(
      { url: `${siteUrl}/${locale}`, changeFrequency: "daily", priority: 1 },
      { url: `${siteUrl}/${locale}/library`, changeFrequency: "daily", priority: 0.9 },
      { url: `${siteUrl}/${locale}/publish`, changeFrequency: "monthly", priority: 0.6 },
    );
    for (const book of books) {
      entries.push({
        url: `${siteUrl}/${locale}/book/${book.publicId}`,
        ...(book.publishedAt ? { lastModified: new Date(book.publishedAt) } : {}),
        changeFrequency: "weekly",
        priority: book.isFeatured ? 0.9 : 0.7,
      });
    }
  }

  return entries;
}
