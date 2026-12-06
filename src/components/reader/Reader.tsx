"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { BookData, Locale } from "@/lib/types";
import type { Dictionary } from "@/i18n/dictionaries";
import { paginateChapter } from "@/lib/paginate";
import { FONT_STEPS, THEMES, wordsPerPage } from "@/lib/theme";
import { useNovellonTheme } from "@/components/theme/ThemeProvider";
import {
  findBookmark,
  getBookmarks,
  getReaderPrefs,
  setProgress,
  setReaderPrefs,
  toggleBookmark,
  getProgressMap,
} from "@/lib/reader-store";

const FLIP_MS = 560;

interface FlipState {
  /** page we are leaving */
  fromChapter: number;
  fromPage: number;
  /** page we land on */
  toChapter: number;
  toPage: number;
  forward: boolean;
  started: boolean; // becomes true on the next frame so the transition runs
}

export default function Reader({
  book,
  locale,
  dict,
  initialChapter,
}: {
  book: BookData;
  locale: Locale;
  dict: Dictionary;
  initialChapter: number;
}) {
  const { theme, setTheme } = useNovellonTheme();
  const isUrduBook = book.language === "ur";
  const bookDir: "ltr" | "rtl" = isUrduBook ? "rtl" : "ltr";

  const startIdx = Math.max(
    0,
    book.chapters.findIndex((c) => c.position === initialChapter),
  );
  const [chapterIdx, setChapterIdx] = useState(startIdx);
  const [pageIdx, setPageIdx] = useState(0);
  const [fontStep, setFontStep] = useState(1);
  const [flip, setFlip] = useState<FlipState | null>(null);
  const [tocOpen, setTocOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [, setBookmarkTick] = useState(0);
  const [widthFactor, setWidthFactor] = useState(1);
  const reducedRef = useRef(false);
  const restoredRef = useRef(false);
  const touchX = useRef<number | null>(null);
  const flipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const chapter = book.chapters[chapterIdx];

  /* ---------------- pagination (word-budget, SSR-stable) ---------------- */
  const allPages = useMemo(() => {
    const budget = Math.max(60, Math.round(wordsPerPage(fontStep) * widthFactor));
    return book.chapters.map((c) => paginateChapter(c.paragraphs, budget));
  }, [book.chapters, fontStep, widthFactor]);
  const pages = allPages[chapterIdx] ?? [[]];
  const totalPages = allPages.reduce((n, p) => n + p.length, 0);
  const pagesBefore = allPages.slice(0, chapterIdx).reduce((n, p) => n + p.length, 0);
  const fraction = totalPages ? (pagesBefore + pageIdx + 1) / totalPages : 0;

  const pageParagraphs = useCallback(
    (ci: number, pi: number): string[] => allPages[ci]?.[pi] ?? [],
    [allPages],
  );

  const chapterOffset = useCallback(
    (ci: number): number => allPages.slice(0, ci).reduce((n, p) => n + p.length, 0),
    [allPages],
  );

  // Persist the text-size choice (theme persists via ThemeProvider).
  useEffect(() => {
    if (mounted) setReaderPrefs({ fontStep });
  }, [fontStep, mounted]);

  // Repagination (font size / viewport change) can shrink the page count.
  useEffect(() => {
    if (pageIdx > pages.length - 1) setPageIdx(Math.max(0, pages.length - 1));
  }, [pages.length, pageIdx]);

  /* ------------------------------ lifecycle ------------------------------ */
  useEffect(() => {
    setMounted(true);
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const prefs = getReaderPrefs();
    if (prefs.fontStep >= 0 && prefs.fontStep < FONT_STEPS.length) setFontStep(prefs.fontStep);
    const onResize = () => {
      const w = window.innerWidth;
      setWidthFactor(w < 640 ? 0.52 : w < 1024 ? 0.78 : 1);
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Restore the saved page for the chapter the URL points at (once).
  useEffect(() => {
    if (!mounted || restoredRef.current) return;
    restoredRef.current = true;
    const saved = getProgressMap()[book.publicId];
    if (saved && saved.chapter === book.chapters[startIdx]?.position) {
      const max = (allPages[startIdx]?.length ?? 1) - 1;
      setPageIdx(Math.min(saved.page, Math.max(0, max)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  // Persist progress + keep the URL chapter segment honest.
  useEffect(() => {
    if (!mounted || !chapter) return;
    setProgress({
      bookId: book.publicId,
      bookTitle: book.title,
      chapter: chapter.position,
      page: pageIdx,
      fraction,
      updatedAt: Date.now(),
    });
    const url = `/${locale}/read/${book.publicId}/${chapter.position}`;
    if (window.location.pathname !== url) {
      window.history.replaceState(null, "", url);
    }
  }, [mounted, chapter, pageIdx, fraction, book.publicId, book.title, locale]);

  /* ----------------------------- navigation ------------------------------ */
  const commitFlip = useCallback(() => {
    if (flipTimer.current) clearTimeout(flipTimer.current);
    flipTimer.current = null;
    setFlip((f) => {
      if (f) {
        setChapterIdx(f.toChapter);
        setPageIdx(f.toPage);
      }
      return null;
    });
  }, []);

  const startFlip = useCallback(
    (toChapter: number, toPage: number, forward: boolean) => {
      if (flip) commitFlip(); // interruptible: settle the in-flight turn first
      if (reducedRef.current) {
        setChapterIdx(toChapter);
        setPageIdx(toPage);
        return;
      }
      const f: FlipState = {
        fromChapter: chapterIdx,
        fromPage: pageIdx,
        toChapter,
        toPage,
        forward,
        started: false,
      };
      setFlip(f);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setFlip((cur) => (cur ? { ...cur, started: true } : cur))),
      );
      flipTimer.current = setTimeout(commitFlip, FLIP_MS + 60);
    },
    [flip, commitFlip, chapterIdx, pageIdx],
  );

  const next = useCallback(() => {
    if (pageIdx < pages.length - 1) startFlip(chapterIdx, pageIdx + 1, true);
    else if (chapterIdx < book.chapters.length - 1) startFlip(chapterIdx + 1, 0, true);
  }, [pageIdx, pages.length, chapterIdx, book.chapters.length, startFlip]);

  const prev = useCallback(() => {
    if (pageIdx > 0) startFlip(chapterIdx, pageIdx - 1, false);
    else if (chapterIdx > 0) {
      const target = chapterIdx - 1;
      startFlip(target, (allPages[target]?.length ?? 1) - 1, false);
    }
  }, [pageIdx, chapterIdx, allPages, startFlip]);

  const jumpTo = useCallback(
    (ci: number, pi: number) => {
      if (flipTimer.current) clearTimeout(flipTimer.current);
      setFlip(null);
      setChapterIdx(ci);
      setPageIdx(pi);
      setTocOpen(false);
    },
    [],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const forwardKey = bookDir === "rtl" ? "ArrowLeft" : "ArrowRight";
      const backKey = bookDir === "rtl" ? "ArrowRight" : "ArrowLeft";
      if (e.key === forwardKey || e.key === "PageDown") {
        e.preventDefault();
        next();
      } else if (e.key === backKey || e.key === "PageUp") {
        e.preventDefault();
        prev();
      } else if (e.key === "Escape") {
        setTocOpen(false);
        setThemeOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, bookDir]);

  /* ------------------------------ bookmarks ------------------------------ */
  const bookmarkedHere =
    mounted && chapter ? findBookmark(book.publicId, chapter.position, pageIdx) : false;

  const onToggleBookmark = () => {
    if (!chapter) return;
    toggleBookmark({
      bookId: book.publicId,
      bookTitle: book.title,
      chapter: chapter.position,
      chapterTitle: chapter.title,
      page: pageIdx,
    });
    setBookmarkTick((t) => t + 1);
  };

  const myBookmarks = mounted
    ? getBookmarks().filter((b) => b.bookId === book.publicId)
    : [];

  /* -------------------------------- render -------------------------------- */
  if (!chapter) return null;

  const isForward = flip?.forward ?? true;
  // The leaf turns around the spine edge: LTR books hinge on the left,
  // RTL books on the right — and "forward" sweeps opposite ways.
  const turnedAngle = bookDir === "rtl" ? 180 : -180;
  const leafAngle = flip ? (isForward ? (flip.started ? turnedAngle : 0) : flip.started ? 0 : turnedAngle) : 0;
  const leafOrigin = bookDir === "rtl" ? "right center" : "left center";
  const underChapter = flip ? (isForward ? flip.toChapter : flip.fromChapter) : chapterIdx;
  const underPage = flip ? (isForward ? flip.toPage : flip.fromPage) : pageIdx;
  const leafChapter = flip ? (isForward ? flip.fromChapter : flip.toChapter) : chapterIdx;
  const leafPage = flip ? (isForward ? flip.fromPage : flip.toPage) : pageIdx;
  const atEnd = chapterIdx === book.chapters.length - 1 && pageIdx === pages.length - 1;

  const pageStyle: React.CSSProperties = {
    fontSize: `${FONT_STEPS[fontStep] * (isUrduBook ? 1.12 : 1)}rem`,
    lineHeight: isUrduBook ? 2.45 : 1.95,
    fontFamily: isUrduBook ? "var(--font-urdu)" : undefined,
    color: "var(--th-ink-soft)",
  };

  const renderPage = (ci: number, pi: number) => (
    <div className="flex h-full flex-col px-6 py-8 sm:px-12 sm:py-10" style={{ background: "var(--th-bg)" }}>
      <div
        dir={bookDir}
        className="space-y-[1.4em] overflow-hidden"
        style={pageStyle}
        aria-hidden={flip ? true : undefined}
      >
        {pageParagraphs(ci, pi).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <div
        className="mt-auto flex items-center justify-between pt-6 text-[11px] uppercase tracking-[0.24em]"
        style={{ color: "var(--th-muted)" }}
      >
        <span>{book.title}</span>
        <span>
          {chapterOffset(ci) + pi + 1} / {totalPages}
        </span>
      </div>
    </div>
  );

  const btnCls =
    "pressable flex h-10 w-10 items-center justify-center rounded-full text-lg disabled:opacity-30";

  return (
    <div className="relative" style={{ color: "var(--th-ink)" }}>
      {/* progress bar — scaleX transform only, origin follows reading direction */}
      <div
        className="fixed inset-x-0 top-16 z-40 h-[3px]"
        style={{ background: "var(--th-page-line)" }}
        role="progressbar"
        aria-label={dict.reader.progress}
        aria-valuenow={Math.round(fraction * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full w-full bg-gradient-to-r from-[#e8c97a] to-[#c9a44a] transition-transform duration-300"
          style={{
            transform: `scaleX(${fraction})`,
            transformOrigin: bookDir === "rtl" ? "right center" : "left center",
          }}
        />
      </div>

      <div className="mx-auto w-full max-w-4xl px-4 pt-8 sm:px-5">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={`/${locale}/book/${book.publicId}`}
            className="pressable rounded-full px-2 py-1 text-sm"
            style={{ color: "var(--th-muted)" }}
          >
            ← {book.title}
          </Link>
          <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: "var(--th-accent)" }}>
            {dict.book.chapter} {chapter.position} · {dict.reader.pageOf
              .replace("{page}", String(pageIdx + 1))
              .replace("{total}", String(pages.length))}
          </p>
        </div>

        <h1
          className="font-display mt-6 text-center text-3xl sm:text-4xl"
          dir={bookDir}
          style={isUrduBook ? { fontFamily: "var(--font-urdu)", lineHeight: 1.9 } : undefined}
        >
          {chapter.title}
        </h1>

        {/* ------------------------------ the stage ------------------------------ */}
        <div
          className="reader-stage relative mt-8 overflow-hidden rounded-[1.6rem] shadow-2xl"
          style={{
            background: "var(--th-bg-2)",
            boxShadow: "var(--th-shadow)",
            border: "1px solid var(--th-surface-border)",
          }}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) < 48) return;
            // LTR: swipe left = next. RTL: swipe right = next.
            const swipeNext = bookDir === "rtl" ? dx > 0 : dx < 0;
            if (swipeNext) next();
            else prev();
          }}
        >
          <div className="relative h-[62dvh] min-h-[430px]">
            {/* page beneath */}
            <div className="absolute inset-0">{renderPage(underChapter, underPage)}</div>

            {/* the turning leaf */}
            {flip && (
              <div
                className="reader-leaf absolute inset-0 z-10"
                style={{
                  transform: `rotateY(${leafAngle}deg)`,
                  transformOrigin: leafOrigin,
                  transition: `transform ${FLIP_MS}ms var(--ease-in-out)`,
                }}
                aria-hidden
              >
                <div className="reader-face absolute inset-0 overflow-hidden">
                  {renderPage(leafChapter, leafPage)}
                  <div
                    className="leaf-sheen pointer-events-none absolute inset-0"
                    style={{
                      background:
                        bookDir === "rtl"
                          ? "linear-gradient(to left, rgba(0,0,0,0.28), transparent 45%)"
                          : "linear-gradient(to right, rgba(0,0,0,0.28), transparent 45%)",
                    }}
                  />
                </div>
                <div
                  className="reader-face reader-face-back absolute inset-0 overflow-hidden"
                  style={{ background: "var(--th-bg-2)" }}
                >
                  <div
                    className="leaf-shade pointer-events-none absolute inset-0"
                    style={{
                      background:
                        bookDir === "rtl"
                          ? "linear-gradient(to right, rgba(60,40,5,0.5), rgba(60,40,5,0.06) 55%, rgba(255,255,255,0.25))"
                          : "linear-gradient(to left, rgba(60,40,5,0.5), rgba(60,40,5,0.06) 55%, rgba(255,255,255,0.25))",
                    }}
                  />
                  <div
                    className="absolute inset-y-0 w-10"
                    style={{
                      [bookDir === "rtl" ? "right" : "left"]: 0,
                      background:
                        "linear-gradient(to right, rgba(0,0,0,0.18), transparent)",
                    } as React.CSSProperties}
                  />
                </div>
              </div>
            )}

            {/* bookmark ribbon */}
            {bookmarkedHere && (
              <div key={`${chapter.position}-${pageIdx}`} className="ribbon-in absolute -top-1 z-20" style={{ insetInlineEnd: "2.2rem" }} aria-hidden>
                <svg width="34" height="52" viewBox="0 0 34 52">
                  <path d="M3 0h28v50l-14-9-14 9z" fill="#b3392e" />
                  <path
                    className="ribbon-draw"
                    pathLength={1}
                    d="M8 5v38l9-6 9 6V5"
                    fill="none"
                    stroke="rgba(255,235,200,0.85)"
                    strokeWidth="1.4"
                    strokeDasharray="1"
                  />
                </svg>
              </div>
            )}

            {/* tap zones (physical thirds; mirrored by reading direction) */}
            <button
              type="button"
              aria-label={bookDir === "rtl" ? dict.reader.next : dict.reader.previous}
              onClick={bookDir === "rtl" ? next : prev}
              className="absolute inset-y-0 left-0 z-10 w-[18%] cursor-w-resize opacity-0"
            />
            <button
              type="button"
              aria-label={bookDir === "rtl" ? dict.reader.previous : dict.reader.next}
              onClick={bookDir === "rtl" ? prev : next}
              className="absolute inset-y-0 right-0 z-10 w-[18%] cursor-e-resize opacity-0"
            />
          </div>
        </div>

        {atEnd && !flip && (
          <p className="mt-6 text-center text-sm" style={{ color: "var(--th-muted)" }}>
            {dict.reader.endOfBook}
          </p>
        )}

        <div className="h-32" />
      </div>

      {/* --------------------------- glass toolbar --------------------------- */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4">
        <div
          className="glass pointer-events-auto relative flex items-center gap-1.5 rounded-full px-3 py-2"
          style={{
            background: "var(--th-surface)",
            borderColor: "var(--th-surface-border)",
            color: "var(--th-ink)",
            boxShadow: "var(--th-shadow)",
          }}
        >
          <button type="button" className={btnCls} onClick={prev} aria-label={dict.reader.previous}>
            {bookDir === "rtl" ? "›" : "‹"}
          </button>
          <button
            type="button"
            className={btnCls}
            onClick={() => setTocOpen(true)}
            aria-label={dict.reader.contents}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M4 6h16M4 12h16M4 18h10" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            className={`${btnCls} ${bookmarkedHere ? "" : ""}`}
            onClick={onToggleBookmark}
            aria-label={bookmarkedHere ? dict.reader.bookmarked : dict.reader.bookmark}
            aria-pressed={bookmarkedHere}
            style={bookmarkedHere ? { color: "#e0574a" } : undefined}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill={bookmarkedHere ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M6 3.5h12V21l-6-4.2L6 21z" strokeLinejoin="round" />
            </svg>
          </button>
          <span className="mx-1 h-6 w-px" style={{ background: "var(--th-page-line)" }} />
          <button
            type="button"
            className={btnCls}
            onClick={() => setFontStep((s) => Math.max(0, s - 1))}
            disabled={fontStep === 0}
            aria-label={`${dict.reader.fontSize} −`}
          >
            <span className="text-sm">A−</span>
          </button>
          <button
            type="button"
            className={btnCls}
            onClick={() => {
              setFontStep((s) => Math.min(FONT_STEPS.length - 1, s + 1));
            }}
            disabled={fontStep === FONT_STEPS.length - 1}
            aria-label={`${dict.reader.fontSize} +`}
          >
            <span className="text-base">A+</span>
          </button>
          <span className="mx-1 h-6 w-px" style={{ background: "var(--th-page-line)" }} />
          <div className="relative">
            <button
              type="button"
              className="pressable flex h-10 items-center gap-2 rounded-full px-3 text-xs font-medium"
              onClick={() => setThemeOpen((o) => !o)}
              aria-haspopup="listbox"
              aria-expanded={themeOpen}
            >
              <span
                aria-hidden
                className="h-3.5 w-3.5 rounded-full border"
                style={{ background: "var(--th-bg)", borderColor: "var(--th-surface-border)" }}
              />
              <span className="hidden sm:inline">{THEMES.find((t) => t.id === theme)?.name}</span>
            </button>
            <div
              role="listbox"
              aria-label={dict.reader.theme}
              data-open={themeOpen || undefined}
              className="theme-menu glass absolute bottom-[calc(100%+12px)] end-0 z-50 w-64 rounded-2xl p-2"
              style={{
                background: "var(--th-surface)",
                borderColor: "var(--th-surface-border)",
                color: "var(--th-ink)",
                transformOrigin: "bottom center",
              }}
            >
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  role="option"
                  aria-selected={t.id === theme}
                  onClick={() => {
                    setTheme(t.id);
                    setThemeOpen(false);
                  }}
                  className="pressable flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-start text-sm hover:bg-black/5"
                >
                  <span>{t.name}</span>
                  <span
                    aria-hidden
                    className="h-4 w-4 rounded-full border border-black/15"
                    style={{ background: t.vars["--th-bg"] }}
                  />
                </button>
              ))}
            </div>
          </div>
          <span className="mx-1 h-6 w-px" style={{ background: "var(--th-page-line)" }} />
          <button type="button" className={btnCls} onClick={next} aria-label={dict.reader.next}>
            {bookDir === "rtl" ? "‹" : "›"}
          </button>
        </div>
      </div>

      {/* ----------------------------- TOC drawer ----------------------------- */}
      {tocOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={dict.reader.contents}>
          <button
            type="button"
            aria-label="Close"
            className="absolute inset-0 h-full w-full bg-black/55 backdrop-blur-[2px]"
            onClick={() => setTocOpen(false)}
          />
          <aside
            className="glass absolute inset-y-0 start-0 flex max-w-[86vw] flex-col p-6"
            style={{
              background: "var(--th-surface)",
              borderColor: "var(--th-surface-border)",
              color: "var(--th-ink)",
              animation: "toc-in 340ms var(--ease-drawer) both",
              width: "21rem",
            }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl">{dict.reader.contents}</h2>
              <button type="button" autoFocus onClick={() => setTocOpen(false)} className="pressable flex h-9 w-9 items-center justify-center rounded-full text-lg" aria-label="Close">
                ×
              </button>
            </div>
            <p className="mt-1 text-sm" style={{ color: "var(--th-muted)" }} dir={bookDir}>
              {book.title}
            </p>
            <ol className="mt-6 flex-1 space-y-1 overflow-y-auto">
              {book.chapters.map((c, i) => (
                <li key={c.position}>
                  <button
                    type="button"
                    onClick={() => jumpTo(i, 0)}
                    className="pressable flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm"
                    style={
                      i === chapterIdx
                        ? { background: "var(--th-page-line)", color: "var(--th-accent-strong)" }
                        : undefined
                    }
                  >
                    <span className="font-display text-base" style={{ color: "var(--th-accent)" }}>
                      {String(c.position).padStart(2, "0")}
                    </span>
                    <span dir={bookDir} style={isUrduBook ? { fontFamily: "var(--font-urdu)" } : undefined}>
                      {c.title}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            {myBookmarks.length > 0 && (
              <div className="mt-4 border-t pt-4" style={{ borderColor: "var(--th-page-line)" }}>
                <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: "var(--th-accent)" }}>
                  {dict.shelf.bookmarks}
                </p>
                <ul className="mt-2 space-y-1">
                  {myBookmarks.map((b) => {
                    const ci = book.chapters.findIndex((c) => c.position === b.chapter);
                    return (
                      <li key={`${b.chapter}-${b.page}-${b.createdAt}`}>
                        <button
                          type="button"
                          onClick={() => ci >= 0 && jumpTo(ci, b.page)}
                          className="pressable flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-sm"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="#b3392e" aria-hidden>
                            <path d="M6 3.5h12V21l-6-4.2L6 21z" />
                          </svg>
                          <span dir={bookDir} style={isUrduBook ? { fontFamily: "var(--font-urdu)" } : undefined}>
                            {b.chapterTitle} · {dict.shelf.page} {b.page + 1}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </aside>
          <style>{`@keyframes toc-in { from { transform: translateX(${bookDir === "rtl" ? "100%" : "-100%"}); } to { transform: translateX(0); } }`}</style>
        </div>
      )}
    </div>
  );
}
