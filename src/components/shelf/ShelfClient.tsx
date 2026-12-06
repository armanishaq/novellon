"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { BookData, Locale } from "@/lib/types";
import type { Dictionary } from "@/i18n/dictionaries";
import {
  getBookmarks,
  getProgressMap,
  removeBookmark,
  type BookmarkEntry,
  type ProgressEntry,
} from "@/lib/reader-store";
import { coverGradient } from "@/lib/seo";

export default function ShelfClient({
  books,
  locale,
  dict,
}: {
  books: BookData[];
  locale: Locale;
  dict: Dictionary;
}) {
  const [mounted, setMounted] = useState(false);
  const [bookmarks, setBookmarks] = useState<BookmarkEntry[]>([]);
  const [progress, setProgress] = useState<ProgressEntry[]>([]);

  const refresh = () => {
    setBookmarks(getBookmarks());
    setProgress(
      Object.values(getProgressMap()).sort((a, b) => b.updatedAt - a.updatedAt),
    );
  };

  useEffect(() => {
    setMounted(true);
    refresh();
  }, []);

  const bookOf = (id: string) => books.find((b) => b.publicId === id);

  const miniCover = (book: BookData, h = "h-20 w-[52px]") => (
    <div
      className={`relative ${h} shrink-0 overflow-hidden rounded-r-md rounded-l-sm shadow-md`}
      style={{ background: coverGradient(book) }}
      aria-hidden
    >
      <div className="absolute inset-y-0 left-0 w-[6px] bg-black/35" />
      <p
        className="absolute inset-0 flex items-start p-2 pl-3.5 text-[9px] leading-snug text-[#f3ead3]"
        dir={book.language === "ur" ? "rtl" : "ltr"}
        style={book.language === "ur" ? { fontFamily: "var(--font-urdu)", lineHeight: 1.9 } : undefined}
      >
        {book.title}
      </p>
    </div>
  );

  if (!mounted) return null;

  return (
    <div className="theme-scope">
      {/* Continue reading */}
      <h2 className="font-display text-2xl" style={{ color: "var(--th-ink)" }}>
        {dict.shelf.continueReading}
      </h2>
      {progress.length === 0 ? (
        <p className="mt-3 text-sm" style={{ color: "var(--th-muted)" }}>
          {dict.shelf.noProgress}
        </p>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {progress.map((p) => {
            const book = bookOf(p.bookId);
            if (!book) return null;
            const pct = Math.round(p.fraction * 100);
            return (
              <div
                key={p.bookId}
                className="flex items-center gap-4 rounded-3xl p-4"
                style={{
                  background: "var(--th-surface)",
                  border: "1px solid var(--th-surface-border)",
                  boxShadow: "var(--th-shadow)",
                }}
              >
                {miniCover(book)}
                <div className="min-w-0 flex-1">
                  <h3 className="font-display truncate text-lg" style={{ color: "var(--th-ink)" }}>
                    {book.title}
                  </h3>
                  <p className="text-xs" style={{ color: "var(--th-muted)" }}>
                    {dict.book.chapter} {p.chapter} · {dict.shelf.page} {p.page + 1} · {pct}%
                  </p>
                  <div
                    className="mt-2 h-1.5 w-full overflow-hidden rounded-full"
                    style={{ background: "var(--th-page-line)" }}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#e8c97a] to-[#c9a44a]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <Link
                  href={`/${locale}/read/${book.publicId}/${p.chapter}`}
                  className="pressable shrink-0 rounded-full bg-gradient-to-r from-[#e8c97a] to-[#c9a44a] px-4 py-2 text-xs font-semibold text-[#14100a]"
                >
                  {dict.shelf.resume}
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Bookmarks */}
      <h2 className="font-display mt-14 text-2xl" style={{ color: "var(--th-ink)" }}>
        {dict.shelf.bookmarks}
      </h2>
      {bookmarks.length === 0 ? (
        <p className="mt-3 text-sm" style={{ color: "var(--th-muted)" }}>
          {dict.shelf.noBookmarks}
        </p>
      ) : (
        <div className="mt-5 space-y-3">
          {bookmarks.map((b) => {
            const book = bookOf(b.bookId);
            return (
              <div
                key={`${b.bookId}-${b.chapter}-${b.page}-${b.createdAt}`}
                className="flex items-center gap-4 rounded-3xl p-4"
                style={{
                  background: "var(--th-surface)",
                  border: "1px solid var(--th-surface-border)",
                }}
              >
                <svg width="16" height="20" viewBox="0 0 34 52" className="shrink-0" aria-hidden>
                  <path d="M3 0h28v50l-14-9-14 9z" fill="#b3392e" />
                </svg>
                {book ? miniCover(book, "h-14 w-[38px]") : null}
                <div className="min-w-0 flex-1">
                  <h3 className="font-display truncate text-base" style={{ color: "var(--th-ink)" }}>
                    {b.bookTitle}
                  </h3>
                  <p
                    className="truncate text-xs"
                    style={{ color: "var(--th-muted)" }}
                    dir={book?.language === "ur" ? "rtl" : "ltr"}
                  >
                    {b.chapterTitle} · {dict.shelf.page} {b.page + 1}
                  </p>
                </div>
                <Link
                  href={`/${locale}/read/${b.bookId}/${b.chapter}`}
                  className="pressable shrink-0 rounded-full border px-4 py-2 text-xs"
                  style={{ borderColor: "var(--th-surface-border)", color: "var(--th-accent-strong)" }}
                >
                  {dict.shelf.openBook}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    removeBookmark(b.bookId, b.chapter, b.page);
                    refresh();
                  }}
                  className="pressable shrink-0 rounded-full px-3 py-2 text-xs text-red-300/80 transition hover:text-red-200"
                >
                  {dict.shelf.remove}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
