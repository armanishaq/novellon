"use client";

import { useState } from "react";
import { THEMES } from "@/lib/theme";
import { useNovellonTheme } from "./ThemeProvider";

/**
 * Header theme switch. The menu is origin-aware (emil-design-eng): it scales
 * in from the button itself (transform-origin: bottom-right in LTR chrome),
 * starts at scale(0.95)+opacity, and uses a CSS transition so it can be
 * interrupted/retargeted mid-flight.
 */
export default function ThemeToggle({ label }: { label: string }) {
  const { theme, setTheme } = useNovellonTheme();
  const [open, setOpen] = useState(false);
  const current = THEMES.find((t) => t.id === theme) ?? THEMES[2];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        className="rounded-full px-3 py-1.5 text-white/60 transition hover:bg-white/5 hover:text-white active:scale-[0.97]"
      >
        <span className="inline-flex items-center gap-2">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 3.8a8.2 8.2 0 0 1 0 16.4z" fill="currentColor" />
          </svg>
          <span className="hidden lg:inline">{current.name}</span>
        </span>
      </button>
      <div
        role="listbox"
        aria-label={label}
        data-open={open || undefined}
        className="theme-menu glass absolute end-0 top-[calc(100%+10px)] z-50 w-60 rounded-2xl p-2"
      >
        {THEMES.map((t) => (
          <button
            key={t.id}
            role="option"
            aria-selected={t.id === theme}
            onClick={() => {
              setTheme(t.id);
              setOpen(false);
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-start text-sm transition active:scale-[0.98] ${
              t.id === theme
                ? "bg-[#ddba63]/15 text-[#ecd28a]"
                : "text-white/70 hover:bg-white/5 hover:text-white"
            }`}
          >
            <span>{t.name}</span>
            <span
              aria-hidden
              className="h-4 w-4 shrink-0 rounded-full border border-white/25"
              style={{ background: t.vars["--th-bg"] }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
