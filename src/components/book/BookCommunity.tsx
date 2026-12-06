"use client";

import { useEffect, useMemo, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { ApprovedReview } from "@/server/community-data";
import { submitRating, submitReview } from "@/server/actions/community";
import {
  addMyReview,
  getMyRating,
  getMyReviews,
  getVisitorId,
  setMyRating,
  type LocalReview,
} from "@/lib/reader-store";
import RatingStars from "@/components/catalog/RatingStars";

function StarRow({
  value,
  onPick,
  size = 26,
  label,
}: {
  value: number;
  onPick?: (n: number) => void;
  size?: number;
  label: string;
}) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex gap-1" role={onPick ? "radiogroup" : undefined} aria-label={label}>
      {Array.from({ length: 5 }).map((_, i) => {
        const n = i + 1;
        const filled = n <= shown;
        const star = (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={filled ? "#ddba63" : "rgba(255,255,255,0.16)"}
            stroke={filled ? "#c9a44a" : "rgba(255,255,255,0.25)"}
            strokeWidth="0.8"
            aria-hidden
          >
            <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6z" />
          </svg>
        );
        if (!onPick) return <span key={n}>{star}</span>;
        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} / 5`}
            onClick={() => onPick(n)}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            className="pressable rounded-full p-0.5 transition-transform duration-150 hover:scale-110"
          >
            {star}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Ratings + reviews for one book.
 *
 * DB mode: ratings upsert server-side (visitor_hash uniqueness) and the
 * books-table average is recomputed by the action; reviews are stored as
 * `pending` and only appear publicly after admin approval.
 * No-DB mode: the visitor's rating blends into the displayed average
 * locally, and their reviews are kept in localStorage as pending.
 */
export default function BookCommunity({
  bookPublicId,
  serverAvg,
  serverCount,
  serverReviews,
  dbMode,
  dict,
  isUrduBook,
}: {
  bookPublicId: string;
  serverAvg: number;
  serverCount: number;
  serverReviews: ApprovedReview[];
  dbMode: boolean;
  dict: Dictionary;
  isUrduBook: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const [myStars, setMyStars] = useState<number | null>(null);
  const [agg, setAgg] = useState({ avg: serverAvg, count: serverCount });
  const [thanks, setThanks] = useState(false);
  const [myPending, setMyPending] = useState<LocalReview[]>([]);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [reviewStars, setReviewStars] = useState(0);
  const [formMsg, setFormMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setMounted(true);
    setMyStars(getMyRating(bookPublicId));
    setMyPending(getMyReviews(bookPublicId));
  }, [bookPublicId]);

  // In no-DB mode, blend the visitor's own rating into the seed average so
  // the display (and their sense of having rated) stays honest.
  const display = useMemo(() => {
    if (!mounted || dbMode || myStars === null) return agg;
    return {
      avg: Math.round(((agg.avg * agg.count + myStars) / (agg.count + 1)) * 10) / 10,
      count: agg.count + 1,
    };
  }, [mounted, dbMode, myStars, agg]);

  const pickStars = async (n: number) => {
    setMyStars(n);
    setMyRating(bookPublicId, n);
    setThanks(true);
    if (dbMode) {
      const res = await submitRating({ bookPublicId, stars: n, visitorId: getVisitorId() });
      if (res.mode === "db") setAgg({ avg: res.avg, count: res.count });
    }
  };

  const sendReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || body.trim().length < 3) return;
    setBusy(true);
    setFormMsg(null);
    const review: LocalReview = {
      bookId: bookPublicId,
      name: name.trim() ? name.trim() : null,
      stars: reviewStars || null,
      body: body.trim(),
      createdAt: Date.now(),
      status: "pending",
    };
    if (dbMode) {
      const res = await submitReview({
        bookPublicId,
        name: review.name ?? undefined,
        stars: review.stars,
        body: review.body,
        visitorId: getVisitorId(),
      });
      if (res.mode === "error") {
        setFormMsg(res.message);
        setBusy(false);
        return;
      }
    }
    // Keep a local copy in both modes so the visitor sees their pending review.
    addMyReview(review);
    setMyPending(getMyReviews(bookPublicId));
    setBody("");
    setReviewStars(0);
    setFormMsg(dict.reviews.pendingNote);
    setBusy(false);
  };

  const inputCls =
    "w-full rounded-xl border hairline bg-black/25 px-4 py-3 text-sm text-[#f3ead3] outline-none placeholder:text-white/30 focus:border-[#ddba63]/60";

  return (
    <section className="mt-14" aria-label={dict.reviews.title}>
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* rating panel */}
        <div className="glass h-fit rounded-3xl p-6">
          <div className="flex justify-center">
            <RatingStars value={display.avg} count={display.count} size={18} />
          </div>
          <p className="mt-2 text-center text-xs text-white/45">
            {display.count} {dict.book.ratings}
          </p>
          <div className="mx-auto mt-5 h-px w-16 bg-gradient-to-r from-transparent via-[#c9a44a] to-transparent" />
          <p className="mt-5 text-center text-sm font-medium text-[#f3ead3]">{dict.reviews.rateBook}</p>
          <div className="mt-3 flex justify-center">
            <StarRow value={myStars ?? 0} onPick={pickStars} label={dict.reviews.rateBook} />
          </div>
          {mounted && myStars !== null && (
            <p className="mt-3 text-center text-xs text-[#ecd28a]">
              {dict.reviews.yourRating}: {myStars} / 5{thanks ? ` · ${dict.reviews.thanksRating}` : ""}
            </p>
          )}

          <form onSubmit={sendReview} className="mt-7 space-y-3">
            <p className="text-sm font-medium text-[#f3ead3]">{dict.reviews.writeReview}</p>
            <div className="flex justify-start">
              <StarRow value={reviewStars} onPick={setReviewStars} size={20} label={dict.reviews.rateBook} />
            </div>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={dict.reviews.nameOptional}
              className={inputCls}
              maxLength={80}
            />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={dict.reviews.bodyPlaceholder}
              className={`${inputCls} min-h-24 resize-y`}
              maxLength={2000}
              required
              dir={isUrduBook ? "rtl" : "ltr"}
            />
            <button
              type="submit"
              disabled={busy}
              className="pressable w-full rounded-full bg-gradient-to-r from-[#e8c97a] to-[#c9a44a] py-2.5 text-sm font-semibold text-[#14100a] transition hover:brightness-110 disabled:opacity-50"
            >
              {dict.reviews.submit}
            </button>
            {formMsg && <p className="text-xs leading-relaxed text-white/50">{formMsg}</p>}
          </form>
        </div>

        {/* reviews list */}
        <div>
          <h2 className="font-display text-2xl text-[#f3ead3]">{dict.reviews.title}</h2>

          {mounted && myPending.length > 0 && (
            <div className="mt-5 space-y-3">
              {myPending.map((r) => (
                <article
                  key={r.createdAt}
                  className="rounded-2xl border border-dashed border-[#ddba63]/35 bg-[#ddba63]/[0.05] px-5 py-4"
                >
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#ddba63]">
                    {dict.reviews.yourPending}
                  </p>
                  <p className="mt-2 leading-relaxed text-white/75" dir={isUrduBook ? "rtl" : "ltr"}>
                    {r.body}
                  </p>
                  <p className="mt-2 text-xs text-white/40">
                    {r.name ?? dict.reviews.anonymous}
                    {r.stars ? ` · ${r.stars} / 5` : ""}
                  </p>
                </article>
              ))}
            </div>
          )}

          {serverReviews.length === 0 && myPending.length === 0 ? (
            <p className="mt-5 text-sm text-white/45">{dict.reviews.noReviews}</p>
          ) : (
            <div className="mt-5 space-y-3">
              {serverReviews.map((r) => (
                <article key={r.id} className="glass rounded-2xl px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-[#f3ead3]">
                      {r.displayName ?? dict.reviews.anonymous}
                    </p>
                    {r.stars ? <StarRow value={r.stars} size={13} label={`${r.stars} / 5`} /> : null}
                  </div>
                  <p className="mt-2 leading-relaxed text-white/75" dir={isUrduBook ? "rtl" : "ltr"}>
                    {r.body}
                  </p>
                  <p className="mt-2 text-xs text-white/35">{r.createdAt}</p>
                </article>
              ))}
            </div>
          )}
          <p className="mt-4 text-xs text-white/35">{dict.reviews.pendingNote}</p>
        </div>
      </div>
    </section>
  );
}
