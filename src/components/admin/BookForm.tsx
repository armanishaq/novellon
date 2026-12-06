import { saveBook, saveChapter, deleteChapter } from "@/server/actions/admin";
import { aBtn, aBtnDanger, aBtnGhost, aInput, aLabel } from "./ui";

export interface BookRow {
  id: number;
  title: string;
  subtitle: string | null;
  description: string | null;
  language: string;
  authorId: number;
  categoryId: number;
  status: string;
  isFeatured: boolean;
}

export interface ChapterRow {
  id: number;
  position: number;
  title: string;
  content: { paragraphs: string[] };
}

export function BookForm({
  book,
  lookups,
}: {
  book?: BookRow;
  lookups: { authors: Array<{ id: number; name: string }>; categories: Array<{ id: number; name: string }> };
}) {
  return (
    <form action={saveBook} className="glass space-y-5 rounded-3xl p-7">
      {book && <input type="hidden" name="id" value={book.id} />}
      <div>
        <label className={aLabel} htmlFor="bf-title">Title</label>
        <input id="bf-title" name="title" required defaultValue={book?.title ?? ""} className={aInput} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={aLabel} htmlFor="bf-subtitle">Subtitle</label>
          <input id="bf-subtitle" name="subtitle" defaultValue={book?.subtitle ?? ""} className={aInput} />
        </div>
        <div>
          <label className={aLabel} htmlFor="bf-language">Language</label>
          <select id="bf-language" name="language" defaultValue={book?.language ?? "en"} className={`${aInput} [&>option]:bg-[#0a0f1e]`}>
            <option value="en">English</option>
            <option value="ur">Urdu</option>
            <option value="multi">Bilingual</option>
          </select>
        </div>
        <div>
          <label className={aLabel} htmlFor="bf-author">Author</label>
          <select id="bf-author" name="authorId" defaultValue={book?.authorId} className={`${aInput} [&>option]:bg-[#0a0f1e]`}>
            {lookups.authors.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={aLabel} htmlFor="bf-category">Category</label>
          <select id="bf-category" name="categoryId" defaultValue={book?.categoryId} className={`${aInput} [&>option]:bg-[#0a0f1e]`}>
            {lookups.categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={aLabel} htmlFor="bf-status">Status</label>
          <select id="bf-status" name="status" defaultValue={book?.status ?? "draft"} className={`${aInput} [&>option]:bg-[#0a0f1e]`}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <label className="flex items-center gap-3 self-end pb-2 text-sm text-white/70">
          <input type="checkbox" name="isFeatured" defaultChecked={book?.isFeatured} className="h-4 w-4 accent-[#c9a44a]" />
          Featured in the 3D hero
        </label>
      </div>
      <div>
        <label className={aLabel} htmlFor="bf-desc">Description</label>
        <textarea id="bf-desc" name="description" rows={4} defaultValue={book?.description ?? ""} className={aInput} />
      </div>
      <div className="flex gap-3">
        <button type="submit" className={aBtn}>{book ? "Save changes" : "Create book"}</button>
        <a href="/admin/books" className={aBtnGhost}>Cancel</a>
      </div>
    </form>
  );
}

export function ChaptersManager({
  bookId,
  chapters,
}: {
  bookId: number;
  chapters: ChapterRow[];
}) {
  return (
    <div className="mt-10">
      <h2 className="font-display text-2xl text-[#f3ead3]">Chapters ({chapters.length})</h2>
      <div className="mt-4 space-y-3">
        {chapters.map((ch) => (
          <details key={ch.id} className="glass rounded-2xl p-5">
            <summary className="cursor-pointer text-[#e9e4d8]">
              <span className="font-display mr-3 text-[#ddba63]">{String(ch.position).padStart(2, "0")}</span>
              {ch.title}
            </summary>
            <form action={saveChapter} className="mt-4 space-y-4">
              <input type="hidden" name="id" value={ch.id} />
              <input type="hidden" name="bookId" value={bookId} />
              <div className="grid gap-4 sm:grid-cols-[110px_1fr]">
                <div>
                  <label className={aLabel}>Position</label>
                  <input name="position" type="number" min={1} required defaultValue={ch.position} className={aInput} />
                </div>
                <div>
                  <label className={aLabel}>Title</label>
                  <input name="title" required defaultValue={ch.title} className={aInput} />
                </div>
              </div>
              <div>
                <label className={aLabel}>Content (blank line = new paragraph)</label>
                <textarea name="content" rows={10} required defaultValue={ch.content.paragraphs.join("\n\n")} className={aInput} />
              </div>
              <div className="flex gap-3">
                <button type="submit" className={aBtn}>Save chapter</button>
              </div>
            </form>
            <form action={deleteChapter} className="mt-3">
              <input type="hidden" name="id" value={ch.id} />
              <input type="hidden" name="bookId" value={bookId} />
              <button type="submit" className={aBtnDanger}>Delete chapter</button>
            </form>
          </details>
        ))}
      </div>

      <details className="glass mt-6 rounded-2xl p-5" open={chapters.length === 0}>
        <summary className="cursor-pointer font-display text-lg text-[#f3ead3]">Add a chapter</summary>
        <form action={saveChapter} className="mt-4 space-y-4">
          <input type="hidden" name="bookId" value={bookId} />
          <div className="grid gap-4 sm:grid-cols-[110px_1fr]">
            <div>
              <label className={aLabel}>Position</label>
              <input name="position" type="number" min={1} required defaultValue={chapters.length + 1} className={aInput} />
            </div>
            <div>
              <label className={aLabel}>Title</label>
              <input name="title" required className={aInput} />
            </div>
          </div>
          <div>
            <label className={aLabel}>Content (blank line = new paragraph)</label>
            <textarea name="content" rows={10} required className={aInput} />
          </div>
          <button type="submit" className={aBtn}>Add chapter</button>
        </form>
      </details>
    </div>
  );
}
