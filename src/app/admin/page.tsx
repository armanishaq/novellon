import Link from "next/link";
import { requireAdmin } from "@/server/guard";
import { isDbConfigured } from "@/db";
import { adminAuthors, adminBooks, adminCategories } from "@/server/admin-data";
import { seedAuthors, seedBooks, seedCategories } from "@/db/seed-data";
import { DbBanner } from "@/components/admin/ui";

export default async function AdminDashboard() {
  await requireAdmin();
  const configured = isDbConfigured();
  const [books, authors, categories] = await Promise.all([
    adminBooks(),
    adminAuthors(),
    adminCategories(),
  ]);

  const stats = [
    { label: "Books", value: books?.length ?? seedBooks.length, href: "/admin/books" },
    { label: "Authors", value: authors?.length ?? seedAuthors.length, href: "/admin/authors" },
    { label: "Categories", value: categories?.length ?? seedCategories.length, href: "/admin/categories" },
    {
      label: "Total Reads",
      value: seedBooks.reduce((n, b) => n + b.readsCount, 0).toLocaleString(),
      href: "/en/library",
    },
  ];

  return (
    <div>
      <h1 className="font-display text-4xl text-[#f3ead3]">Dashboard</h1>
      <p className="mt-2 text-white/55">
        Welcome back. You are the sole publisher of Novellon — every book, chapter, author and
        category on the site is managed from here.
      </p>
      <div className="mt-8">
        <DbBanner configured={configured && books !== null} />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="glass rounded-3xl p-6 transition hover:-translate-y-0.5 hover:border-[#ddba63]/40">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#ddba63]/80">{s.label}</p>
            <p className="font-display mt-2 text-4xl text-[#f3ead3]">{s.value}</p>
          </Link>
        ))}
      </div>
      <div className="glass mt-8 rounded-3xl p-6 text-sm leading-relaxed text-white/60">
        <p className="font-display text-lg text-[#f3ead3]">How publishing works on Novellon</p>
        <p className="mt-2">
          Authors reach you through the <em>Publish With Us</em> page and the floating WhatsApp
          button — submissions land in your WhatsApp, never in a database. You then add the book
          here, chapter by chapter, and set it to <strong className="text-[#ecd28a]">published</strong>.
          Readers read everything free; bookmarks live in their browser, ratings and reviews are
          anonymous and moderated from the <Link href="/admin/reviews" className="text-[#ecd28a] underline decoration-[#ddba63]/40 underline-offset-4 hover:text-white">Reviews page</Link> in
          this panel.
        </p>
      </div>
    </div>
  );
}
