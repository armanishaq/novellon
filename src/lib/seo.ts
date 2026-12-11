import type { BookData } from "./types";

/** Deterministic premium cover palettes (deep ink + jewel tones + gold). */
const PALETTES: Array<[string, string, string]> = [
  ["#1b2a4a", "#0d1526", "#d4af5e"],
  ["#3d1522", "#1d0a12", "#e0b56a"],
  ["#123332", "#081b1a", "#cfe3d0"],
  ["#2c1a4d", "#140b26", "#d9c27a"],
  ["#40260f", "#211204", "#f0d089"],
  ["#0f2f4d", "#071826", "#a8d0e6"],
  ["#33240f", "#1a1206", "#e8c97a"],
  ["#26310f", "#121806", "#d5e0a8"],
];

export function paletteFor(seed: string): [string, string, string] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  return PALETTES[Math.abs(hash) % PALETTES.length];
}

export function coverGradient(book: Pick<BookData, "title">): string {
  const [a, b] = paletteFor(book.title);
  return `linear-gradient(150deg, ${a} 0%, ${b} 78%)`;
}

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://novellon.contact-astlabs.workers.dev";

export const SITE_NAME = "Novellon";
export const SITE_DESCRIPTION =
  "Novellon is a world-class global digital library & bookstore for English and Urdu literature — world history, novels, biographies, science and the classics, hand-published and free to read for everyone.";

/** JSON-LD Book schema (seo-schema conventions), free offer — reading is free on Novellon. */
export function bookJsonLd(book: BookData) {
  return {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.title,
    ...(book.subtitle ? { alternativeHeadline: book.subtitle } : {}),
    description: book.description,
    inLanguage: book.language === "multi" ? ["en", "ur"] : book.language,
    author: { "@type": "Person", name: book.authorName },
    publisher: { "@type": "Organization", name: SITE_NAME },
    ...(book.publishedAt ? { datePublished: book.publishedAt } : {}),
    bookFormat: "https://schema.org/EBook",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    ...(book.ratingCount >= 5
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: book.ratingAvg.toFixed(1),
            ratingCount: book.ratingCount,
          },
        }
      : {}),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: siteUrl,
    inLanguage: ["en", "ur"],
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/en/library?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}
