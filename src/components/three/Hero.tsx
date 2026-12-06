"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { BookData, Locale } from "@/lib/types";
import type { Dictionary } from "@/i18n/dictionaries";
import RatingStars from "@/components/catalog/RatingStars";
import BookCard from "@/components/catalog/BookCard";

const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-[2rem] bg-white/[0.03]" />,
});

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function Hero({
  books,
  locale,
  dict,
}: {
  books: BookData[];
  locale: Locale;
  dict: Dictionary;
}) {
  const [selected, setSelected] = useState<BookData | null>(null);
  const [mode, setMode] = useState<"pending" | "3d" | "2d">("pending");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMode(!reduced && webglAvailable() ? "3d" : "2d");
  }, []);

  return (
    <div className="relative">
      <div className="relative h-[430px] sm:h-[500px]">
        {mode === "3d" ? (
          <HeroScene books={books} onSelect={setSelected} selectedId={selected?.publicId ?? null} />
        ) : mode === "2d" ? (
          <div className="grid h-full grid-cols-3 items-center gap-4 overflow-hidden px-2 sm:grid-cols-5">
            {books.slice(0, 5).map((b) => (
              <BookCard key={b.publicId} book={b} locale={locale} readLabel={dict.book.readNow} />
            ))}
          </div>
        ) : (
          <div className="h-full w-full animate-pulse rounded-[2rem] bg-white/[0.03]" />
        )}

        {/* glow floor */}
        <div className="pointer-events-none absolute inset-x-10 bottom-2 h-16 rounded-[100%] bg-[#c9a44a]/15 blur-3xl" />
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            key={selected.publicId}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="glass absolute inset-x-4 bottom-4 z-20 mx-auto max-w-xl rounded-3xl p-5 sm:inset-x-auto sm:left-1/2 sm:w-[34rem] sm:-translate-x-1/2"
          >
            <button
              onClick={() => setSelected(null)}
              aria-label="Close preview"
              className="absolute right-4 top-3 text-white/50 transition hover:text-white"
            >
              ✕
            </button>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#ddba63]">
              {dict.sections.featured}
            </p>
            <h3 className="font-display mt-1 text-2xl text-[#f3ead3]">{selected.title}</h3>
            <p className="mt-0.5 text-sm text-white/60">
              {dict.book.by} {selected.authorName}
            </p>
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/70">
              {selected.description}
            </p>
            <div className="mt-4 flex items-center justify-between gap-4">
              <RatingStars value={selected.ratingAvg} count={selected.ratingCount} size={16} />
              <Link
                href={`/${locale}/book/${selected.publicId}`}
                className="rounded-full bg-gradient-to-r from-[#e8c97a] to-[#c9a44a] px-5 py-2.5 text-sm font-semibold text-[#14100a] shadow-lg shadow-[#c9a44a]/25 transition hover:brightness-110"
              >
                {dict.book.readNow}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
