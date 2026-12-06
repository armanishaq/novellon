import Link from "next/link";
import { requireAdmin } from "@/server/guard";
import { isDbConfigured } from "@/db";
import { adminBooks } from "@/server/admin-data";
import { seedBooks } from "@/db/seed-data";
import { deleteBook } from "@/server/actions/admin";
import { DbBanner, aBtn, aBtnDanger } from "@/components/admin/ui";
import RatingStars from "@/components/catalog/RatingStars";

export default async function AdminBooksPage() {
  await requireAdmin();
  const rows = await adminBooks();
  const configured = isDbConfigured() && rows !== null;

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-[#f3ead3]">Books</h1>
          <p className="mt-1 text-sm text-white/50">
            {configured ? `${rows!.length} books in the database.` : `${seedBooks.length} books in the seed catalog (read-only).`}
          </p>
        </div>
        {configured && (
          <Link href="/admin/books/new" className={aBtn}>+ New book</Link>
        )}
      </div>
      <div className="mt-8">
        <DbBanner configured={configured} />
      </div>

      <div className="overflow-hidden rounded-3xl border hairline">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/[0.04] text-[11px] uppercase tracking-[0.2em] text-white/45">
            <tr>
              <th className="px-5 py-3.5">Title</th>
              <th className="px-5 py-3.5">Author</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Rating</th>
              {configured && <th className="px-5 py-3.5 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {configured
              ? rows!.map((b) => (
                  <tr key={b.id} className="bg-white/[0.01] hover:bg-white/[0.03]">
                    <td className="px-5 py-4">
                      <Link href={`/admin/books/${b.id}`} className="font-medium text-[#f3ead3] hover:text-white">
                        {b.title}
                      </Link>
                      {b.isFeatured && <span className="ml-2 rounded-full bg-[#c9a44a]/15 px-2 py-0.5 text-[10px] uppercase tracking-widest text-[#ecd28a]">Hero</span>}
                    </td>
                    <td className="px-5 py-4 text-white/60">{b.authorName}</td>
                    <td className="px-5 py-4 text-white/60">{b.categoryName}</td>
                    <td className="px-5 py-4"><span className="rounded-full border border-white/10 px-2.5 py-0.5 text-xs text-white/70">{b.status}</span></td>
                    <td className="px-5 py-4"><RatingStars value={Number(b.ratingAvg)} count={b.ratingCount} /></td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link href={`/admin/books/${b.id}`} className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/70 hover:bg-white/5 hover:text-white">Edit</Link>
                        <form action={deleteBook}>
                          <input type="hidden" name="id" value={b.id} />
                          <button type="submit" className={aBtnDanger}>Delete</button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))
              : seedBooks.map((b) => (
                  <tr key={b.publicId} className="bg-white/[0.01]">
                    <td className="px-5 py-4 font-medium text-[#f3ead3]">
                      {b.title}
                      {b.isFeatured && <span className="ml-2 rounded-full bg-[#c9a44a]/15 px-2 py-0.5 text-[10px] uppercase tracking-widest text-[#ecd28a]">Hero</span>}
                    </td>
                    <td className="px-5 py-4 text-white/60">{b.authorName}</td>
                    <td className="px-5 py-4 text-white/60">{b.categorySlug}</td>
                    <td className="px-5 py-4"><span className="rounded-full border border-white/10 px-2.5 py-0.5 text-xs text-white/70">{b.status}</span></td>
                    <td className="px-5 py-4"><RatingStars value={b.ratingAvg} count={b.ratingCount} /></td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
