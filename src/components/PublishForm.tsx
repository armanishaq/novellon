"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries";

const ADMIN_WHATSAPP = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP ?? "923498171873";

/** Full-page Publish With Us form — builds a pre-filled wa.me message (v2 onboarding). */
export default function PublishForm({ dict }: { dict: Dictionary }) {
  const [form, setForm] = useState({ name: "", title: "", genre: "", language: "English", synopsis: "" });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = [
      "Assalam-o-Alaikum! I would like to publish my book on Novellon.",
      "",
      `Author Name: ${form.name}`,
      `Book Title: ${form.title}`,
      `Genre: ${form.genre}`,
      `Language: ${form.language}`,
      "",
      `Synopsis: ${form.synopsis}`,
    ].join("\n");
    window.open(`https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank");
  };

  const inputClass =
    "w-full rounded-2xl border hairline bg-black/25 px-4 py-3 text-[15px] text-[#f3ead3] outline-none placeholder:text-white/30 focus:border-[#ddba63]/60";
  const labelClass = "mb-1.5 block text-[11px] font-medium uppercase tracking-[0.24em] text-[#ddba63]/80";

  return (
    <form onSubmit={submit} className="glass space-y-5 rounded-[2rem] p-7 sm:p-9">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="pf-name">{dict.publish.authorName}</label>
          <input id="pf-name" required className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label className={labelClass} htmlFor="pf-title">{dict.publish.bookTitle}</label>
          <input id="pf-title" required className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <div>
          <label className={labelClass} htmlFor="pf-genre">{dict.publish.genre}</label>
          <input id="pf-genre" required className={inputClass} value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} />
        </div>
        <div>
          <label className={labelClass} htmlFor="pf-lang">{dict.publish.language}</label>
          <select id="pf-lang" className={`${inputClass} [&>option]:bg-[#0a0f1e]`} value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
            <option>English</option>
            <option>Urdu</option>
            <option>English & Urdu</option>
          </select>
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor="pf-synopsis">{dict.publish.synopsis}</label>
        <textarea id="pf-synopsis" required rows={6} className={inputClass} value={form.synopsis} onChange={(e) => setForm({ ...form, synopsis: e.target.value })} />
      </div>
      <button type="submit" className="w-full rounded-full bg-[#22b358] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#22b358]/25 transition hover:brightness-110">
        {dict.publish.submit}
      </button>
      <p className="text-center text-xs text-white/45">{dict.publish.note}</p>
    </form>
  );
}
