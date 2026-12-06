"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { BookData, Locale } from "@/lib/types";
import type { Dictionary } from "@/i18n/dictionaries";
import { getLastRead, type ProgressEntry } from "@/lib/reader-store";
import { coverGradient } from "@/lib/seo";

/**
 * "Continue Reading" — reads the visitor's localStorage progress and
 * offers a one-tap return to the exact book/chapter they left. Renders
 * nothing until a book has actually been started (empty state is silence,
 * not a placeholder card).
 */
export default function ContinueReading({
  books,
  locale,
  dict,
}: {
  books: BookData[];
  locale: Locale;
  dict: Dictionary;
}) {
  const [entry, setEntry] = useState<ProgressEntry | null>(null);

  useEffect(() => {
    setEntry(getLastRead());
  }, []);

  if (!entry) return null;
  const book = books.find((b) => b.publicId === entry.bookId);
  if (!book) return null;
  const chapter = book.chapters.find((c) => c.position === entry.chapter) ?? book.chapters[0];
  if (!chapter) return null;
  const pct = Math.round(entry.fraction * 100);
  const isUrduBook = book.language === "ur";

  return (
    <section className="theme-scope mt-16" aria-label={dict.shelf.continueReading}>
      <div
        className="flex flex-col items-start gap-5 rounded-[1.8rem] p-6 sm:flex-row sm:items-center sm:p-7"
        style={{
          background: "linear-gradient(150deg, var(--th-surface), transparent), var(--th-bg)",
          border: "1px solid var(--th-surface-border)",
          boxShadow: "var(--th-shadow)",
          backdropFilter: "blur(14px) saturate(150%)",
          WebkitBackdropFilter: "blur(14px) saturate(150%)",
        }}
      >
        <div
          className="relative h-28 w-[74px] shrink-0 overflow-hidden rounded-r-lg rounded-l-sm shadow-lg"
          style={{ background: coverGradient(book) }}
          aria-hidden
        >
          <div className="absolute inset-y-0 left-0 w-[7px] bg-black/35" />
          <p
            className="absolute inset-0 flex items-start p-2.5 pl-4 text-[10px] leading-snug text-[#f3ead3]"
            dir={isUrduBook ? "rtl" : "ltr"}
            style={isUrduBook ? { fontFamily: "var(--font-urdu)", lineHeight: 1.9 } : undefined}
          >
            {book.title}
          </p>
        </div>
        <div className="min-w-0 flex-1">
          <p
            className="text-[11px] font-medium uppercase tracking-[0.28em]"
            style={{ color: "var(--th-accent)" }}
          >
            {dict.shelf.continueReading}
          </p>
          <h3
            className="font-display mt-1.5 truncate text-2xl"
            style={{ color: "var(--th-ink)" }}
            dir={isUrduBook ? "rtl" : "ltr"}
          >
            {book.title}
          </h3>
          <p className="mt-0.5 text-sm" style={{ color: "var(--th-muted)" }} dir={isUrduBook ? "rtl" : "ltr"}>
            {chapter.title} · {pct}%
          </p>
          <div
            className="mt-3 h-1.5 w-full max-w-xs overflow-hidden rounded-full"
            style={{ background: "var(--th-page-line)" }}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#e8c97a] to-[#c9a44a]"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <Link
          href={`/${locale}/read/${book.publicId}/${chapter.position}`}
          className="pressable shrink-0 rounded-full bg-gradient-to-r from-[#e8c97a] to-[#c9a44a] px-6 py-3 text-sm font-semibold text-[#14100a] shadow-lg shadow-[#c9a44a]/20 transition hover:brightness-110"
        >
          {dict.shelf.resume}
        </Link>
      </div>
    </section>
  );
}
