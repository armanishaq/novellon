import { requireAdmin } from "@/server/guard";
import { isDbConfigured } from "@/db";
import { adminReviews } from "@/server/admin-data";
import { deleteReview, setReviewStatus } from "@/server/actions/admin";
import { DbBanner, aBtnDanger, aBtnGhost } from "@/components/admin/ui";

const STATUS_STYLES: Record<string, string> = {
  pending: "border-amber-300/40 text-amber-200",
  approved: "border-emerald-300/40 text-emerald-200",
  rejected: "border-red-300/40 text-red-200",
};

/**
 * Review moderation (Phase 2). Reader reviews arrive as `pending`; only
 * approved ones render on book pages. In no-DB mode, reviews submitted on
 * the demo site live in each visitor's browser, so there is nothing here
 * to moderate — the banner explains the state instead of failing.
 */
export default async function AdminReviewsPage() {
  await requireAdmin();
  const rows = await adminReviews();
  const configured = isDbConfigured() && rows !== null;
  const pendingCount = rows?.filter((r) => r.moderationStatus === "pending").length ?? 0;

  return (
    <div>
      <div className="flex items-end justify-between">
        <h1 className="font-display text-4xl text-[#f3ead3]">Reviews</h1>
        {configured && pendingCount > 0 && (
          <p className="text-sm text-amber-200/90">
            {pendingCount} awaiting moderation
          </p>
        )}
      </div>
      <div className="mt-8">
        <DbBanner configured={configured} />
      </div>

      {configured && rows!.length === 0 && (
        <div className="glass rounded-3xl p-8 text-sm leading-relaxed text-white/60">
          <p className="font-display text-lg text-[#f3ead3]">No reviews yet</p>
          <p className="mt-2">
            When readers submit reviews on a book page, they will appear here as{" "}
            <strong className="text-amber-200">pending</strong>. Approve them to publish them
            on the book page, or reject them to keep them hidden.
          </p>
        </div>
      )}

      {configured && rows!.length > 0 && (
        <div className="space-y-4">
          {rows!.map((r) => (
            <article key={r.id} className="glass rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <p className="font-medium text-[#f3ead3]">
                    {r.displayName ?? "Anonymous reader"}
                  </p>
                  {r.stars ? (
                    <span className="text-sm text-[#ddba63]" aria-label={`${r.stars} of 5 stars`}>
                      {"★".repeat(r.stars)}
                      <span className="text-white/25">{"★".repeat(5 - r.stars)}</span>
                    </span>
                  ) : null}
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.16em] ${STATUS_STYLES[r.moderationStatus] ?? ""}`}
                  >
                    {r.moderationStatus}
                  </span>
                </div>
                <p className="text-xs text-white/40">
                  on <span className="text-white/65">{r.bookTitle}</span> ·{" "}
                  {r.createdAt.toISOString().slice(0, 10)}
                </p>
              </div>
              <p className="mt-3 leading-relaxed text-white/75">{r.body}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {r.moderationStatus !== "approved" && (
                  <form action={setReviewStatus}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="status" value="approved" />
                    <button type="submit" className="rounded-full bg-gradient-to-r from-[#e8c97a] to-[#c9a44a] px-4 py-2 text-xs font-semibold text-[#14100a] transition hover:brightness-110">
                      Approve
                    </button>
                  </form>
                )}
                {r.moderationStatus !== "rejected" && (
                  <form action={setReviewStatus}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="status" value="rejected" />
                    <button type="submit" className={aBtnGhost}>Reject</button>
                  </form>
                )}
                {r.moderationStatus !== "pending" && (
                  <form action={setReviewStatus}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="status" value="pending" />
                    <button type="submit" className={aBtnGhost}>Back to pending</button>
                  </form>
                )}
                <form action={deleteReview}>
                  <input type="hidden" name="id" value={r.id} />
                  <button type="submit" className={aBtnDanger}>Delete</button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
