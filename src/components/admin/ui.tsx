export const aInput =
  "w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm text-[#f3ead3] outline-none placeholder:text-white/30 focus:border-[#ddba63]/60";
export const aLabel =
  "mb-1.5 block text-[11px] font-medium uppercase tracking-[0.22em] text-[#ddba63]/80";
export const aBtn =
  "rounded-full bg-gradient-to-r from-[#e8c97a] to-[#c9a44a] px-5 py-2.5 text-sm font-semibold text-[#14100a] transition hover:brightness-110";
export const aBtnGhost =
  "rounded-full border border-white/15 px-4 py-2 text-xs text-white/70 transition hover:bg-white/5 hover:text-white";
export const aBtnDanger =
  "rounded-full border border-red-400/30 px-4 py-2 text-xs text-red-300 transition hover:bg-red-400/10";

export function DbBanner({ configured }: { configured: boolean }) {
  if (configured) return null;
  return (
    <div className="mb-8 rounded-2xl border border-amber-300/25 bg-amber-300/[0.07] px-5 py-4 text-sm leading-relaxed text-amber-100/90">
      <strong className="font-semibold">Database not configured.</strong> The admin panel is
      showing the bundled seed catalog in read-only mode. To enable editing: set{" "}
      <code className="rounded bg-black/40 px-1.5 py-0.5">DATABASE_URL</code> in{" "}
      <code className="rounded bg-black/40 px-1.5 py-0.5">.env.local</code>, run{" "}
      <code className="rounded bg-black/40 px-1.5 py-0.5">docker compose up -d</code>,{" "}
      <code className="rounded bg-black/40 px-1.5 py-0.5">npm run db:migrate</code> and{" "}
      <code className="rounded bg-black/40 px-1.5 py-0.5">npm run db:seed</code>. Save actions
      will report this state instead of failing silently.
    </div>
  );
}
