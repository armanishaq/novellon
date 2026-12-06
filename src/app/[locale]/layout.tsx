import Link from "next/link";
import { notFound } from "next/navigation";
import { dirFor, getDictionary, isLocale } from "@/i18n/dictionaries";
import type { Locale } from "@/lib/types";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import ThemeProvider from "@/components/theme/ThemeProvider";
import ThemeToggle from "@/components/theme/ThemeToggle";

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "ur" }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const dict = getDictionary(locale);
  const other: Locale = locale === "en" ? "ur" : "en";

  return (
    <div lang={locale} dir={dirFor(locale)} className="flex min-h-screen flex-col">
      <ThemeProvider>
      <header className="sticky top-0 z-40 border-b hairline bg-[#060913]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-5">
          <Link href={`/${locale}`} className="flex items-baseline gap-3">
            <span className="font-display text-[26px] font-semibold tracking-tight">
              <span className="gold-text">Novellon</span>
            </span>
            <span className="hidden text-[11px] uppercase tracking-[0.3em] text-white/40 md:inline">
              {dict.tagline}
            </span>
          </Link>
          <nav className="flex items-center gap-1 text-sm sm:gap-2">
            <Link href={`/${locale}`} className="rounded-full px-3 py-1.5 text-white/75 transition hover:bg-white/5 hover:text-white">
              {dict.nav.home}
            </Link>
            <Link href={`/${locale}/library`} className="rounded-full px-3 py-1.5 text-white/75 transition hover:bg-white/5 hover:text-white">
              {dict.nav.library}
            </Link>
            <Link href={`/${locale}/shelf`} className="rounded-full px-3 py-1.5 text-white/75 transition hover:bg-white/5 hover:text-white">
              {dict.nav.shelf}
            </Link>
            <ThemeToggle label={dict.reader.theme} />
            <Link
              href={`/${locale}/publish`}
              className="hidden rounded-full border border-[#ddba63]/40 px-3.5 py-1.5 font-medium text-[#ecd28a] transition hover:bg-[#ddba63]/10 sm:inline"
            >
              {dict.nav.publish}
            </Link>
            <Link
              href={`/${other}`}
              className="rounded-full px-3 py-1.5 text-white/60 transition hover:bg-white/5 hover:text-white"
            >
              {other === "ur" ? "اردو" : "EN"}
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t hairline mt-20">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-12 sm:grid-cols-3">
          <div>
            <p className="font-display text-2xl">
              <span className="gold-text">Novellon</span>
            </p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/55">{dict.footer.blurb}</p>
          </div>
          <div className="text-sm text-white/55">
            <p className="mb-2 text-[11px] uppercase tracking-[0.28em] text-[#ddba63]">{dict.nav.library}</p>
            <Link href={`/${locale}/library`} className="block py-1 hover:text-white">{dict.library.title}</Link>
            <Link href={`/${locale}/publish`} className="block py-1 hover:text-white">{dict.nav.publish}</Link>
            <Link href="/admin" className="block py-1 hover:text-white">{dict.nav.admin}</Link>
          </div>
          <div className="text-sm leading-relaxed text-white/55">
            <p className="text-[#f3ead3]">{dict.footer.foundedBy}</p>
            <p className="mt-2">{dict.footer.rights}</p>
            <p className="mt-2 text-white/35">© {new Date().getFullYear()} Novellon</p>
          </div>
        </div>
      </footer>

      <WhatsAppFloat dict={dict} />
      </ThemeProvider>
    </div>
  );
}
