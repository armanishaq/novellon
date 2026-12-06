import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getBooks } from "@/server/data";
import ShelfClient from "@/components/shelf/ShelfClient";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.shelf.title, description: dict.shelf.subtitle };
}

/** My Shelf — the visitor's own bookmarks + progress (localStorage, no accounts). */
export default async function ShelfPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const books = await getBooks();

  return (
    <div className="theme-scope mx-auto w-full max-w-5xl px-5 pt-12" style={{ color: "var(--th-ink)" }}>
      <div
        className="rounded-[2rem] px-6 py-9 sm:px-9"
        style={{
          background: "linear-gradient(165deg, var(--th-bg) 0%, var(--th-bg-2) 100%)",
          border: "1px solid var(--th-surface-border)",
          boxShadow: "var(--th-shadow)",
        }}
      >
        <h1 className="font-display text-4xl sm:text-5xl" style={{ color: "var(--th-ink)" }}>
          {dict.shelf.title}
        </h1>
        <p className="mt-3 max-w-2xl" style={{ color: "var(--th-muted)" }}>
          {dict.shelf.subtitle}
        </p>
        <div className="mt-10">
          <ShelfClient books={books} locale={locale} dict={dict} />
        </div>
      </div>
    </div>
  );
}
