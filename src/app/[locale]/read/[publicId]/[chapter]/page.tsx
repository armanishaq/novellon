import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getBookByPublicId } from "@/server/data";
import Reader from "@/components/reader/Reader";
import type { Locale } from "@/lib/types";

type Params = Promise<{ locale: string; publicId: string; chapter: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { publicId, chapter: chapterParam } = await params;
  const book = await getBookByPublicId(publicId);
  if (!book) return {};
  const chapter = book.chapters.find((c) => c.position === Number(chapterParam));
  return {
    title: chapter ? `${chapter.title} · ${book.title}` : book.title,
    description: book.description.slice(0, 160),
  };
}

/**
 * The Novellon E-Reader (Phase 2): 3D page-flip, three-mood theming
 * (Light / Dark / Royal Sepia · Library Gold), glass toolbar, TOC drawer,
 * bookmark ribbons and localStorage progress. The server fetches the book;
 * all reading state lives in the client Reader.
 */
export default async function ReadPage({ params }: { params: Params }) {
  const { locale: raw, publicId, chapter: chapterParam } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const book = await getBookByPublicId(publicId);
  if (!book || book.status !== "published") notFound();
  const position = Number(chapterParam);
  if (!book.chapters.some((c) => c.position === position)) notFound();

  return (
    <div className="theme-scope" style={{ background: "var(--th-bg)" }}>
      <Reader book={book} locale={locale} dict={dict} initialChapter={position} />
    </div>
  );
}
