/**
 * Novellon's one design system, three moods.
 *
 * The same CSS variables drive the E-Reader, the GSAP shelves, cards and
 * controls, so a mood chosen anywhere follows the reader everywhere.
 * Theme names are product names and are shown verbatim in both locales.
 */
export type ThemeId = "light" | "dark" | "sepia";

export interface NovellonTheme {
  id: ThemeId;
  name: string;
  /** CSS custom properties applied on the themed scope element. */
  vars: Record<string, string>;
}

export const THEME_STORAGE_KEY = "novellon:theme";
export const DEFAULT_THEME: ThemeId = "sepia"; // the signature mood

export const THEMES: NovellonTheme[] = [
  {
    id: "light",
    name: "Light",
    vars: {
      "--th-bg": "#faf7ef",
      "--th-bg-2": "#f1e9d8",
      "--th-ink": "#26200f",
      "--th-ink-soft": "rgba(38, 32, 15, 0.82)",
      "--th-muted": "rgba(38, 32, 15, 0.68)",
      "--th-accent": "#8a6414",
      "--th-accent-strong": "#6d4e0d",
      "--th-surface": "rgba(255, 255, 255, 0.62)",
      "--th-surface-border": "rgba(138, 100, 20, 0.28)",
      "--th-shadow": "0 24px 60px rgba(90, 70, 20, 0.18)",
      "--th-page-line": "rgba(138, 100, 20, 0.16)",
    },
  },
  {
    id: "dark",
    name: "Dark",
    vars: {
      "--th-bg": "#0a0f1e",
      "--th-bg-2": "#060913",
      "--th-ink": "#ece5d3",
      "--th-ink-soft": "rgba(236, 229, 211, 0.82)",
      "--th-muted": "rgba(236, 229, 211, 0.55)",
      "--th-accent": "#ddba63",
      "--th-accent-strong": "#ecd28a",
      "--th-surface": "rgba(255, 255, 255, 0.07)",
      "--th-surface-border": "rgba(236, 210, 138, 0.22)",
      "--th-shadow": "0 24px 60px rgba(0, 0, 0, 0.5)",
      "--th-page-line": "rgba(236, 210, 138, 0.14)",
    },
  },
  {
    id: "sepia",
    name: "Royal Sepia / Library Gold",
    vars: {
      "--th-bg": "#f3e7cd",
      "--th-bg-2": "#e9d9b8",
      "--th-ink": "#3d2c17",
      "--th-ink-soft": "rgba(61, 44, 23, 0.88)",
      "--th-muted": "rgba(61, 44, 23, 0.7)",
      "--th-accent": "#96700f",
      "--th-accent-strong": "#7a5a0a",
      "--th-surface": "rgba(255, 250, 238, 0.6)",
      "--th-surface-border": "rgba(150, 112, 15, 0.32)",
      "--th-shadow": "0 24px 60px rgba(96, 74, 24, 0.22)",
      "--th-page-line": "rgba(150, 112, 15, 0.18)",
    },
  },
];

export function themeById(id: ThemeId): NovellonTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES[2];
}

export function isThemeId(v: unknown): v is ThemeId {
  return v === "light" || v === "dark" || v === "sepia";
}

/** Reader text sizes: rem per step; pagination budget derives from these. */
export const FONT_STEPS = [0.95, 1.075, 1.2, 1.35] as const;
export const DEFAULT_FONT_STEP = 1;

/** Approx. words per reader page for each font step (larger text → fewer words). */
export function wordsPerPage(fontStep: number): number {
  const scale = FONT_STEPS[DEFAULT_FONT_STEP] / FONT_STEPS[fontStep];
  return Math.round(185 * scale);
}
