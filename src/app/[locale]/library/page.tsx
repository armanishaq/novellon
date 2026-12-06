import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getBooks, getCategories } from "@/server/data";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";
import ContinueReading from "@/components/home/ContinueReading";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.library.title, description: dict.library.subtitle };
}

export default async function LibraryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const [books, categories] = await Promise.all([getBooks(), getCategories()]);

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pt-12">
      <h1 className="font-display text-4xl text-[#f3ead3] sm:text-5xl">{dict.library.title}</h1>
      <p className="mt-3 max-w-2xl text-white/55">{dict.library.subtitle}</p>
      <ContinueReading books={books} locale={locale} dict={dict} />
      <div className="mt-10">
        <CatalogBrowser books={books} categories={categories} locale={locale} dict={dict} />
      </div>
    </div>
  );
}
