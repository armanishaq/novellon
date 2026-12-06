import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/server/guard";
import { isDbConfigured } from "@/db";
import { adminCategories, adminCategory } from "@/server/admin-data";
import { seedCategories } from "@/db/seed-data";
import { deleteCategory, saveCategory } from "@/server/actions/admin";
import { DbBanner, aBtn, aBtnDanger, aInput, aLabel } from "@/components/admin/ui";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; new?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const rows = await adminCategories();
  const configured = isDbConfigured() && rows !== null;
  const editing = sp.edit ? (configured ? await adminCategory(Number(sp.edit)) : null) : null;
  if (sp.edit && configured && !editing) notFound();

  return (
    <div>
      <div className="flex items-end justify-between">
        <h1 className="font-display text-4xl text-[#f3ead3]">Categories</h1>
        {configured && (
          <Link href="/admin/categories?new=1" className={aBtn}>+ New category</Link>
        )}
      </div>
      <div className="mt-8">
        <DbBanner configured={configured} />
      </div>

      {(sp.new || editing) && configured && (
        <form action={saveCategory} className="glass mb-10 space-y-5 rounded-3xl p-7">
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className={aLabel}>Slug</label>
              <input name="slug" required pattern="[a-z0-9-]+" defaultValue={editing?.slug ?? ""} className={aInput} />
            </div>
            <div>
              <label className={aLabel}>Name (English)</label>
              <input name="nameEn" required defaultValue={editing?.nameEn ?? ""} className={aInput} />
            </div>
            <div>
              <label className={aLabel}>Name (Urdu)</label>
              <input name="nameUr" required defaultValue={editing?.nameUr ?? ""} className={aInput} dir="rtl" />
            </div>
          </div>
          <button type="submit" className={aBtn}>{editing ? "Save changes" : "Create category"}</button>
        </form>
      )}

      <div className="overflow-hidden rounded-3xl border hairline">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/[0.04] text-[11px] uppercase tracking-[0.2em] text-white/45">
            <tr>
              <th className="px-5 py-3.5">Slug</th>
              <th className="px-5 py-3.5">English</th>
              <th className="px-5 py-3.5">Urdu</th>
              {configured && <th className="px-5 py-3.5 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {configured
              ? rows!.map((c) => (
                  <tr key={c.id} className="bg-white/[0.01] hover:bg-white/[0.03]">
                    <td className="px-5 py-4 text-white/60">{c.slug}</td>
                    <td className="px-5 py-4 font-medium text-[#f3ead3]">{c.nameEn}</td>
                    <td className="px-5 py-4 text-white/70" dir="rtl">{c.nameUr}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link href={`/admin/categories?edit=${c.id}`} className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/70 hover:bg-white/5 hover:text-white">Edit</Link>
                        <form action={deleteCategory}>
                          <input type="hidden" name="id" value={c.id} />
                          <button type="submit" className={aBtnDanger}>Delete</button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))
              : seedCategories.map((c) => (
                  <tr key={c.slug} className="bg-white/[0.01]">
                    <td className="px-5 py-4 text-white/60">{c.slug}</td>
                    <td className="px-5 py-4 font-medium text-[#f3ead3]">{c.nameEn}</td>
                    <td className="px-5 py-4 text-white/70" dir="rtl">{c.nameUr}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
