"use client";

import { useMemo, useState } from "react";
import type { BookData, CategoryData, Locale } from "@/lib/types";
import type { Dictionary } from "@/i18n/dictionaries";
import BookCard from "./BookCard";

export default function CatalogBrowser({
  books,
  categories,
  locale,
  dict,
}: {
  books: BookData[];
  categories: CategoryData[];
  locale: Locale;
  dict: Dictionary;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [language, setLanguage] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((b) => {
      if (category !== "all" && b.categorySlug !== category) return false;
      if (language !== "all" && b.language !== language) return false;
      if (q && !`${b.title} ${b.authorName} ${b.description}`.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [books, query, category, language]);

  const selectClass =
    "rounded-full border hairline bg-white/5 px-4 py-2 text-sm text-[#e9e4d8] outline-none backdrop-blur transition focus:border-[#ddba63]/60 [&>option]:bg-[#0a0f1e]";

  return (
    <div>
      <div className="glass sticky top-20 z-30 mb-10 flex flex-col gap-3 rounded-3xl p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <svg
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 opacity-50"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.library.searchPlaceholder}
            className="w-full rounded-full border hairline bg-black/25 py-2.5 pl-11 pr-4 text-sm text-[#f3ead3] outline-none placeholder:text-white/35 focus:border-[#ddba63]/60"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={selectClass}
          aria-label={dict.library.allCategories}
        >
          <option value="all">{dict.library.allCategories}</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {locale === "ur" ? c.nameUr : c.nameEn}
            </option>
          ))}
        </select>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className={selectClass}
          aria-label={dict.library.allLanguages}
        >
          <option value="all">{dict.library.allLanguages}</option>
          <option value="en">{dict.library.english}</option>
          <option value="ur">{dict.library.urdu}</option>
          <option value="multi">{dict.library.bilingual}</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="glass rounded-3xl p-10 text-center text-white/60">{dict.library.noResults}</p>
      ) : (
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((book) => (
            <BookCard key={book.publicId} book={book} locale={locale} readLabel={dict.book.readNow} />
          ))}
        </div>
      )}
    </div>
  );
}
