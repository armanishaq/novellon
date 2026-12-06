import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/server/guard";
import { isDbConfigured } from "@/db";
import { adminAuthor, adminAuthors } from "@/server/admin-data";
import { seedAuthors } from "@/db/seed-data";
import { deleteAuthor, saveAuthor } from "@/server/actions/admin";
import { DbBanner, aBtn, aBtnDanger, aInput, aLabel } from "@/components/admin/ui";

export default async function AdminAuthorsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; new?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const rows = await adminAuthors();
  const configured = isDbConfigured() && rows !== null;
  const editing = sp.edit ? (configured ? await adminAuthor(Number(sp.edit)) : null) : null;
  if (sp.edit && configured && !editing) notFound();

  return (
    <div>
      <div className="flex items-end justify-between">
        <h1 className="font-display text-4xl text-[#f3ead3]">Authors</h1>
        {configured && (
          <Link href="/admin/authors?new=1" className={aBtn}>+ New author</Link>
        )}
      </div>
      <div className="mt-8">
        <DbBanner configured={configured} />
      </div>

      {(sp.new || editing) && configured && (
        <form action={saveAuthor} className="glass mb-10 space-y-5 rounded-3xl p-7">
          {editing && <input type="hidden" name="id" value={editing.id} />}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={aLabel}>Name</label>
              <input name="name" required defaultValue={editing?.name ?? ""} className={aInput} />
            </div>
            <div>
              <label className={aLabel}>Slug</label>
              <input name="slug" required pattern="[a-z0-9-]+" defaultValue={editing?.slug ?? ""} className={aInput} />
            </div>
            <div>
              <label className={aLabel}>Language</label>
              <select name="language" defaultValue={editing?.language ?? "en"} className={`${aInput} [&>option]:bg-[#0a0f1e]`}>
                <option value="en">English</option>
                <option value="ur">Urdu</option>
                <option value="multi">Bilingual</option>
              </select>
            </div>
            <div>
              <label className={aLabel}>Photo URL</label>
              <input name="photoUrl" defaultValue={editing?.photoUrl ?? ""} className={aInput} />
            </div>
          </div>
          <div>
            <label className={aLabel}>Bio</label>
            <textarea name="bio" rows={4} defaultValue={editing?.bio ?? ""} className={aInput} />
          </div>
          <button type="submit" className={aBtn}>{editing ? "Save changes" : "Create author"}</button>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(configured ? rows! : []).map((a) => (
          <div key={a.id} className="glass rounded-3xl p-6">
            <p className="font-display text-xl text-[#f3ead3]">{a.name}</p>
            <p className="mt-0.5 text-xs uppercase tracking-[0.2em] text-white/40">{a.slug}</p>
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/55">{a.bio}</p>
            <div className="mt-4 flex gap-2">
              <Link href={`/admin/authors?edit=${a.id}`} className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/70 hover:bg-white/5 hover:text-white">Edit</Link>
              <form action={deleteAuthor}>
                <input type="hidden" name="id" value={a.id} />
                <button type="submit" className={aBtnDanger}>Delete</button>
              </form>
            </div>
          </div>
        ))}
        {!configured &&
          seedAuthors.map((a) => (
            <div key={a.slug} className="glass rounded-3xl p-6">
              <p className="font-display text-xl text-[#f3ead3]">{a.name}</p>
              <p className="mt-0.5 text-xs uppercase tracking-[0.2em] text-white/40">{a.slug}</p>
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/55">{a.bio}</p>
            </div>
          ))}
      </div>
    </div>
  );
}
