"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { AuthorData, BookData, Locale } from "@/lib/types";
import BookCard from "@/components/catalog/BookCard";

gsap.registerPlugin(ScrollTrigger);

export type ShelfItem =
  | { kind: "book"; book: BookData }
  | { kind: "author"; author: AuthorData; bookCount: number };

/**
 * A horizontal bookshelf (gsap-web cookbook §2 + §8):
 * - ≥1024px and motion-safe: the section pins and the track scrubs
 *   sideways with function-based distance + invalidateOnRefresh, inside a
 *   gsap.context that is fully reverted on unmount.
 * - Otherwise (mobile, reduced motion, no JS): the same markup is a native
 *   horizontal scroll-snap rail — no one is ever locked out of the books.
 *
 * Choreography (choreograph skill): one entrance per container — the
 * cards rise together in a short wave (45ms steps, lead first) as the
 * shelf arrives; after that, only the scroll-scrub moves them.
 * The viewport is dir="ltr" so the physical scroll geometry is identical
 * in both locales; card text keeps its own direction.
 */
export default function ShelfRail({
  title,
  subtitle,
  items,
  locale,
  readLabel,
  booksLabel,
}: {
  title: string;
  subtitle: string;
  items: ShelfItem[];
  locale: Locale;
  readLabel: string;
  booksLabel: string;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!root || !track || !viewport) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const dist = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
          gsap.to(track, {
            x: () => -dist(),
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top+=72",
              end: () => `+=${dist()}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
          gsap.fromTo(
            track.querySelectorAll(".shelf-card"),
            { autoAlpha: 0, y: 26 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.55,
              ease: "power3.out",
              stagger: 0.045,
              scrollTrigger: { trigger: root, start: "top 82%", once: true },
            },
          );
        },
      );
    }, root);
    return () => ctx.revert();
  }, [items.length]);

  if (!items.length) return null;

  return (
    <section ref={rootRef} className="theme-scope mt-24" aria-label={title}>
      <div
        className="rounded-[2rem] px-5 py-8 sm:px-8"
        style={{
          background: "linear-gradient(160deg, var(--th-bg) 0%, var(--th-bg-2) 100%)",
          border: "1px solid var(--th-surface-border)",
          boxShadow: "var(--th-shadow)",
        }}
      >
      <div className="mb-7 flex items-end justify-between gap-4">
        <div>
          <h2
            className="font-display text-3xl"
            style={{ color: "var(--th-ink)" }}
          >
            {title}
          </h2>
          <p className="mt-1 text-sm" style={{ color: "var(--th-muted)" }}>
            {subtitle}
          </p>
        </div>
        <div
          className="hidden h-px flex-1 sm:block"
          style={{ background: "var(--th-page-line)" }}
        />
      </div>

      <div
        ref={viewportRef}
        dir="ltr"
        className="no-scrollbar -mx-2 overflow-x-auto px-2 pb-4 lg:overflow-x-hidden"
      >
        <div ref={trackRef} className="flex w-max snap-x snap-mandatory gap-6 lg:snap-none">
          {items.map((item) =>
            item.kind === "book" ? (
              <div key={item.book.publicId} className="shelf-card w-[196px] shrink-0 snap-start sm:w-[218px]">
                <BookCard book={item.book} locale={locale} readLabel={readLabel} />
              </div>
            ) : (
              <div key={item.author.slug} className="shelf-card w-[260px] shrink-0 snap-start sm:w-[290px]">
                <AuthorCard author={item.author} bookCount={item.bookCount} locale={locale} booksLabel={booksLabel} />
              </div>
            ),
          )}
        </div>
      </div>
      </div>
    </section>
  );
}

function AuthorCard({
  author,
  bookCount,
  locale,
  booksLabel,
}: {
  author: AuthorData;
  bookCount: number;
  locale: Locale;
  booksLabel: string;
}) {
  const initials = author.name
    .split(/\s+/)
    .filter((w) => /[A-Za-zÀ-ÿ]/.test(w[0] ?? ""))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <Link
      href={`/${locale}/library`}
      className="group block h-full rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1"
      style={{
        background: "var(--th-surface)",
        border: "1px solid var(--th-surface-border)",
        boxShadow: "var(--th-shadow)",
        backdropFilter: "blur(14px) saturate(150%)",
        WebkitBackdropFilter: "blur(14px) saturate(150%)",
      }}
    >
      <div
        className="font-display flex h-14 w-14 items-center justify-center rounded-full text-xl"
        style={{
          background: "linear-gradient(140deg, #e8c97a, #c9a44a)",
          color: "#14100a",
        }}
        aria-hidden
      >
        {initials || "✒"}
      </div>
      <h3 className="font-display mt-4 text-xl leading-snug" style={{ color: "var(--th-ink)" }}>
        {author.name}
      </h3>
      <p
        className="mt-2 line-clamp-4 text-sm leading-relaxed"
        style={{ color: "var(--th-muted)" }}
      >
        {author.bio}
      </p>
      <p
        className="mt-4 text-[11px] font-medium uppercase tracking-[0.22em]"
        style={{ color: "var(--th-accent)" }}
      >
        {bookCount} {booksLabel}
      </p>
    </Link>
  );
}
