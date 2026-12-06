import Link from "next/link";
import type { BookData, Locale } from "@/lib/types";
import { coverGradient, paletteFor } from "@/lib/seo";
import RatingStars from "./RatingStars";

export default function BookCard({
  book,
  locale,
  readLabel,
}: {
  book: BookData;
  locale: Locale;
  readLabel: string;
}) {
  const [, , accent] = paletteFor(book.title);
  const isUrduBook = book.language === "ur";
  return (
    <Link
      href={`/${locale}/book/${book.publicId}`}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ddba63] rounded-2xl"
    >
      <div
        className="book-card-shadow relative aspect-[2/3] overflow-hidden rounded-r-xl rounded-l-sm transition-transform duration-500 group-hover:-translate-y-2 group-hover:rotate-[-1deg]"
        style={{ background: coverGradient(book) }}
      >
        {/* spine */}
        <div className="absolute inset-y-0 left-0 w-[10px] bg-black/35" />
        <div className="absolute inset-y-0 left-[10px] w-px bg-white/20" />
        <div className="absolute inset-3 border border-white/15 rounded-r-lg rounded-l-sm" />
        <div className="absolute inset-0 flex flex-col justify-between p-5 pl-7">
          <div>
            <p
              className={`text-[15px] leading-snug text-[#f3ead3] ${isUrduBook ? "" : "font-display"}`}
              dir={isUrduBook ? "rtl" : "ltr"}
              style={isUrduBook ? { fontFamily: "var(--font-urdu)", lineHeight: 2 } : undefined}
            >
              {book.title}
            </p>
            {book.subtitle && (
              <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-white/55">
                {book.subtitle}
              </p>
            )}
          </div>
          <div>
            <div className="mb-2 h-px w-10" style={{ background: accent }} />
            <p className="text-[11px] uppercase tracking-[0.22em] text-white/70">
              {book.authorName}
            </p>
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-white/5 opacity-80" />
      </div>
      <div className="px-1 pt-4">
        <h3 className="font-display text-base leading-snug text-[#f3ead3] group-hover:text-white">
          {book.title}
        </h3>
        <p className="mt-0.5 text-xs text-white/55">{book.authorName}</p>
        <div className="mt-2 flex items-center justify-between">
          <RatingStars value={book.ratingAvg} count={book.ratingCount} />
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#ddba63] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            {readLabel} →
          </span>
        </div>
      </div>
    </Link>
  );
}
