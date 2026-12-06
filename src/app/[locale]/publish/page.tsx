import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import PublishForm from "@/components/PublishForm";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return { title: dict.publish.title, description: dict.publish.subtitle };
}

export default async function PublishPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-14">
      <p className="text-center text-[11px] font-medium uppercase tracking-[0.34em] text-[#ddba63]">
        Novellon
      </p>
      <h1 className="font-display mt-4 text-center text-4xl text-[#f3ead3] sm:text-5xl">
        {dict.publish.title}
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-center leading-relaxed text-white/55">
        {dict.publish.subtitle}
      </p>
      <div className="mt-10">
        <PublishForm dict={dict} />
      </div>
    </div>
  );
}
