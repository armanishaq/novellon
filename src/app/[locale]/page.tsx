import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getAuthors, getBooks, getCategories, getFeaturedBooks, getTrendingBooks } from "@/server/data";
import Hero from "@/components/three/Hero";
import BookCard from "@/components/catalog/BookCard";
import ShelfRail, { type ShelfItem } from "@/components/shelves/ShelfRail";
import ContinueReading from "@/components/home/ContinueReading";
import { websiteJsonLd } from "@/lib/seo";
import type { Locale } from "@/lib/types";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const [featured, books, categories, trending, authors] = await Promise.all([
    getFeaturedBooks(),
    getBooks(),
    getCategories(),
    getTrendingBooks(),
    getAuthors(),
  ]);

  const trendingItems: ShelfItem[] = trending.map((book) => ({ kind: "book", book }));
  const historyItems: ShelfItem[] = books
    .filter((b) => b.categorySlug === "world-history" || b.categorySlug === "classics")
    .map((book) => ({ kind: "book", book }));
  const authorItems: ShelfItem[] = authors
    .map((author) => ({
      kind: "author" as const,
      author,
      bookCount: books.filter((b) => b.authorSlug === author.slug).length,
    }))
    .sort((a, b) => b.bookCount - a.bookCount);

  return (
    <div className="mx-auto w-full max-w-7xl px-5">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd()) }}
      />

      {/* ---------- Hero copy (server-rendered: LCP never waits for WebGL) ---------- */}
      <section className="pt-14 text-center sm:pt-20">
        <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-[#ddba63]">
          {dict.hero.eyebrow}
        </p>
        <h1 className="font-display mx-auto mt-5 max-w-3xl text-5xl leading-[1.05] text-[#f3ead3] sm:text-6xl">
          {dict.hero.titleA}{" "}
          <span className="gold-text italic">{dict.hero.titleB}</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/60">
          {dict.hero.subtitle}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/${locale}/library`}
            className="rounded-full bg-gradient-to-r from-[#e8c97a] to-[#c9a44a] px-7 py-3 text-sm font-semibold text-[#14100a] shadow-lg shadow-[#c9a44a]/25 transition hover:brightness-110"
          >
            {dict.hero.ctaBrowse}
          </Link>
          <Link
            href={`/${locale}/publish`}
            className="rounded-full border hairline px-7 py-3 text-sm font-medium text-[#f3ead3] backdrop-blur transition hover:bg-white/5"
          >
            {dict.hero.ctaPublish}
          </Link>
        </div>
      </section>

      {/* ---------- 3D floating books ---------- */}
      <section aria-label={dict.sections.featured} className="relative mt-2">
        <Hero books={featured} locale={locale} dict={dict} />
        <p className="pb-2 text-center text-xs uppercase tracking-[0.26em] text-white/35">
          {dict.sections.featuredSub}
        </p>
      </section>

      {/* ---------- Continue reading (localStorage progress) ---------- */}
      <ContinueReading books={books} locale={locale} dict={dict} />

      {/* ---------- GSAP horizontal shelves (Phase 2) ---------- */}
      <ShelfRail
        title={dict.sections.trending}
        subtitle={dict.sections.trendingSub}
        items={trendingItems}
        locale={locale}
        readLabel={dict.book.readNow}
        booksLabel={dict.shelf.books}
      />
      <ShelfRail
        title={dict.sections.historyClassics}
        subtitle={dict.sections.historyClassicsSub}
        items={historyItems}
        locale={locale}
        readLabel={dict.book.readNow}
        booksLabel={dict.shelf.books}
      />
      <ShelfRail
        title={dict.sections.topAuthors}
        subtitle={dict.sections.topAuthorsSub}
        items={authorItems}
        locale={locale}
        readLabel={dict.book.readNow}
        booksLabel={dict.shelf.books}
      />

      {/* ---------- Categories ---------- */}
      <section className="mt-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl text-[#f3ead3]">{dict.sections.categories}</h2>
            <p className="mt-1 text-sm text-white/50">{dict.sections.categoriesSub}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c, i) => (
            <Link
              key={c.slug}
              href={`/${locale}/library`}
              className="glass group rounded-3xl p-6 transition duration-300 hover:-translate-y-1 hover:border-[#ddba63]/40"
            >
              <p className="text-[11px] uppercase tracking-[0.3em] text-[#ddba63]/70">
                {String(i + 1).padStart(2, "0")}
              </p>
              <p className="font-display mt-3 text-xl text-[#f3ead3] group-hover:text-white">
                {locale === "ur" ? c.nameUr : c.nameEn}
              </p>
              <p className="mt-1 text-sm text-white/45">{locale === "ur" ? c.nameEn : c.nameUr}</p>
            </Link>
          ))}
          <div className="glass flex flex-col justify-center rounded-3xl p-6">
            <p className="font-display text-xl text-[#f3ead3]">{dict.sections.allBooks}</p>
            <p className="mt-1 text-sm text-white/45">
              {books.length} titles · {books.reduce((n, b) => n + b.readsCount, 0).toLocaleString()} {dict.book.reads}
            </p>
          </div>
        </div>
      </section>

      {/* ---------- Catalog preview ---------- */}
      <section className="mt-20">
        <h2 className="font-display mb-8 text-3xl text-[#f3ead3]">{dict.sections.allBooks}</h2>
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-6">
          {books.map((book) => (
            <BookCard key={book.publicId} book={book} locale={locale} readLabel={dict.book.readNow} />
          ))}
        </div>
      </section>
    </div>
  );
}
