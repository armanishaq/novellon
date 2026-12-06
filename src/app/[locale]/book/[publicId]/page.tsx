import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getBookByPublicId, getCategories, getEditionSibling, isDbConfigured } from "@/server/data";
import { getApprovedReviews } from "@/server/community-data";
import BookCommunity from "@/components/book/BookCommunity";
import { bookJsonLd, coverGradient } from "@/lib/seo";
import type { Locale } from "@/lib/types";

type Params = Promise<{ locale: string; publicId: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { publicId } = await params;
  const book = await getBookByPublicId(publicId);
  if (!book) return {};
  return {
    title: book.title,
    description: book.description.slice(0, 160),
    openGraph: { title: `${book.title} · Novellon`, description: book.description.slice(0, 160), type: "book" },
  };
}

export default async function BookPage({ params }: { params: Params }) {
  const { locale: raw, publicId } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const book = await getBookByPublicId(publicId);
  if (!book || book.status !== "published") notFound();
  const categories = await getCategories();
  const approvedReviews = await getApprovedReviews(publicId);
  const dbMode = isDbConfigured();
  const category = categories.find((c) => c.slug === book.categorySlug);
  const sibling = await getEditionSibling(book);
  const siblingLabel = sibling
    ? sibling.language === "en"
      ? "Read the English edition"
      : "اردو ایڈیشن پڑھیں"
    : null;
  const isUrduBook = book.language === "ur";
  const firstChapter = book.chapters[0];

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(bookJsonLd(book)) }}
      />
      <Link href={`/${locale}/library`} className="text-sm text-white/50 transition hover:text-[#ecd28a]">
        ← {dict.book.backToLibrary}
      </Link>

      <div className="mt-8 grid gap-10 md:grid-cols-[280px_1fr]">
        {/* Cover */}
        <div>
          <div
            className="book-card-shadow relative aspect-[2/3] overflow-hidden rounded-r-2xl rounded-l-md"
            style={{ background: coverGradient(book) }}
          >
            <div className="absolute inset-y-0 left-0 w-[12px] bg-black/35" />
            <div className="absolute inset-3 border border-white/15 rounded-r-xl" />
            <div className="absolute inset-0 flex flex-col justify-between p-6 pl-8">
              <div>
                <p
                  className="font-display text-xl leading-snug text-[#f3ead3]"
                  dir={isUrduBook ? "rtl" : "ltr"}
                  style={isUrduBook ? { fontFamily: "var(--font-urdu)", lineHeight: 2.1 } : undefined}
                >
                  {book.title}
                </p>
                {book.subtitle && (
                  <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-white/55">{book.subtitle}</p>
                )}
              </div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/70">{book.authorName}</p>
            </div>
          </div>
          {firstChapter && (
            <Link
              href={`/${locale}/read/${book.publicId}/${firstChapter.position}`}
              className="mt-6 block rounded-full bg-gradient-to-r from-[#e8c97a] to-[#c9a44a] py-3 text-center text-sm font-semibold text-[#14100a] shadow-lg shadow-[#c9a44a]/25 transition hover:brightness-110"
            >
              {dict.book.readNow}
            </Link>
          )}
          <div className="glass mt-4 rounded-2xl p-4 text-center">
            <p className="font-display text-2xl text-[#f3ead3]">{book.ratingAvg.toFixed(1)}</p>
            <p className="mt-1 text-xs text-white/45">
              {book.ratingCount} {dict.book.ratings} · {book.readsCount.toLocaleString()} {dict.book.reads}
            </p>
          </div>
        </div>

        {/* Details */}
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-[#ddba63]">
            {category ? (locale === "ur" ? category.nameUr : category.nameEn) : book.categorySlug}
          </p>
          <h1
            className="font-display mt-2 text-4xl leading-tight text-[#f3ead3] sm:text-5xl"
            dir={isUrduBook ? "rtl" : "ltr"}
            style={isUrduBook ? { fontFamily: "var(--font-urdu)", lineHeight: 1.9 } : undefined}
          >
            {book.title}
          </h1>
          <p className="mt-2 text-white/60">
            {dict.book.by} <span className="text-[#ecd28a]">{book.authorName}</span>
            {book.publishedAt ? ` · ${book.publishedAt}` : ""}
          </p>

          {sibling && siblingLabel && (
            <Link
              href={`/${sibling.language === "ur" ? "ur" : "en"}/book/${sibling.publicId}`}
              className="glass group mt-8 flex items-center justify-between gap-4 rounded-2xl px-5 py-4 transition hover:border-[#ddba63]/40"
            >
              <span>
                <span className="block text-[11px] uppercase tracking-[0.26em] text-[#ddba63]">
                  {sibling.language === "en" ? "English Edition" : "اردو ایڈیشن"}
                </span>
                <span className="font-display mt-0.5 block text-lg text-[#f3ead3] group-hover:text-white">
                  {sibling.title}
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-gradient-to-r from-[#e8c97a] to-[#c9a44a] px-4 py-2 text-xs font-semibold text-[#14100a]">
                {siblingLabel}
              </span>
            </Link>
          )}

          <h2 className="font-display mt-10 text-xl text-[#f3ead3]">{dict.book.aboutBook}</h2>
          <p
            className="mt-3 max-w-3xl leading-[1.9] text-white/70"
            dir={isUrduBook ? "rtl" : "ltr"}
            style={isUrduBook ? { fontFamily: "var(--font-urdu)", lineHeight: 2.3 } : undefined}
          >
            {book.description}
          </p>

          <h2 className="font-display mt-10 text-xl text-[#f3ead3]">
            {dict.book.chapters} ({book.chapters.length})
          </h2>
          <ol className="mt-4 divide-y divide-white/[0.06] overflow-hidden rounded-2xl border hairline">
            {book.chapters.map((ch) => (
              <li key={ch.position}>
                <Link
                  href={`/${locale}/read/${book.publicId}/${ch.position}`}
                  className="group flex items-center justify-between gap-4 bg-white/[0.02] px-5 py-4 transition hover:bg-white/[0.05]"
                >
                  <span className="flex items-center gap-4">
                    <span className="font-display text-lg text-[#ddba63]/80">{String(ch.position).padStart(2, "0")}</span>
                    <span
                      className="text-[#e9e4d8] group-hover:text-white"
                      dir={isUrduBook ? "rtl" : "ltr"}
                      style={isUrduBook ? { fontFamily: "var(--font-urdu)" } : undefined}
                    >
                      {ch.title}
                    </span>
                  </span>
                  <span className="text-xs uppercase tracking-[0.2em] text-white/35 group-hover:text-[#ecd28a]">
                    {dict.book.readNow} →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <BookCommunity
        bookPublicId={book.publicId}
        serverAvg={book.ratingAvg}
        serverCount={book.ratingCount}
        serverReviews={approvedReviews}
        dbMode={dbMode}
        dict={dict}
        isUrduBook={isUrduBook}
      />
    </div>
  );
}
