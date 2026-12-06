"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Dictionary } from "@/i18n/dictionaries";

const ADMIN_WHATSAPP =
  process.env.NEXT_PUBLIC_ADMIN_WHATSAPP ?? "923498171873";

function WhatsAppIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91A9.86 9.86 0 0 0 12.04 2zm0 18.13h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.2 8.2 0 0 1 8.24 8.25c0 4.54-3.7 8.23-8.24 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.16-.29.18-.54.06-.25-.13-1.05-.38-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.35-.77-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.6.19 1.13.16 1.56.1.48-.07 1.47-.58 1.74-1.16.27-.58.27-1.07.19-1.18-.09-.1-.23-.16-.48-.28z" />
    </svg>
  );
}

/** Floating WhatsApp contact button — visible site-wide (v2 onboarding channel). */
export default function WhatsAppFloat({ dict }: { dict: Dictionary }) {
  const [open, setOpen] = useState(false);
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
    "w-full rounded-xl border hairline bg-black/30 px-3.5 py-2.5 text-sm text-[#f3ead3] outline-none placeholder:text-white/30 focus:border-[#ddba63]/60";

  return (
    <>
      <motion.button
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.94 }}
        aria-label="Contact on WhatsApp — Publish With Us"
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#22b358] text-white shadow-xl shadow-[#22b358]/30 ring-1 ring-white/25"
      >
        <WhatsAppIcon />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="glass fixed bottom-24 right-6 z-50 w-[min(92vw,24rem)] rounded-3xl p-5"
          >
            <div className="mb-1 flex items-start justify-between">
              <h3 className="font-display text-lg text-[#f3ead3]">{dict.publish.title}</h3>
              <button onClick={() => setOpen(false)} aria-label="Close" className="text-white/50 hover:text-white">
                ✕
              </button>
            </div>
            <p className="mb-4 text-xs leading-relaxed text-white/55">{dict.publish.note}</p>
            <form onSubmit={submit} className="space-y-2.5">
              <input required placeholder={dict.publish.authorName} className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input required placeholder={dict.publish.bookTitle} className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <div className="grid grid-cols-2 gap-2.5">
                <input required placeholder={dict.publish.genre} className={inputClass} value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} />
                <select className={`${inputClass} [&>option]:bg-[#0a0f1e]`} value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })}>
                  <option>English</option>
                  <option>Urdu</option>
                  <option>English & Urdu</option>
                </select>
              </div>
              <textarea required rows={3} placeholder={dict.publish.synopsis} className={inputClass} value={form.synopsis} onChange={(e) => setForm({ ...form, synopsis: e.target.value })} />
              <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#22b358] py-2.5 text-sm font-semibold text-white transition hover:brightness-110">
                <WhatsAppIcon size={17} /> {dict.publish.submit}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
