export type Locale = "en" | "ur";
export type BookLanguage = "en" | "ur" | "multi";
export type BookStatus = "draft" | "published" | "archived";

export interface ChapterData {
  position: number;
  title: string;
  paragraphs: string[];
}

export interface AuthorData {
  slug: string;
  name: string;
  bio: string;
  language: BookLanguage;
}

export interface CategoryData {
  slug: string;
  nameEn: string;
  nameUr: string;
}

export interface BookData {
  /** In seed/fallback mode this is a readable slug; with a real DB it is the row's public_id UUID. */
  publicId: string;
  title: string;
  subtitle: string | null;
  description: string;
  language: BookLanguage;
  authorSlug: string;
  authorName: string;
  categorySlug: string;
  status: BookStatus;
  isFeatured: boolean;
  /** Editions of the same work share a group slug (e.g. the Urdu original + its English edition). */
  editionGroup?: string;
  publishedAt: string | null;
  ratingAvg: number;
  ratingCount: number;
  readsCount: number;
  chapters: ChapterData[];
}

export function wordCount(paragraphs: string[]): number {
  return paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
}
