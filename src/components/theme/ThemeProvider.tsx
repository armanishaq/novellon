"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  isThemeId,
  themeById,
  type ThemeId,
} from "@/lib/theme";

interface ThemeCtx {
  theme: ThemeId;
  setTheme: (t: ThemeId) => void;
  cycleTheme: () => void;
}

const Ctx = createContext<ThemeCtx>({
  theme: DEFAULT_THEME,
  setTheme: () => {},
  cycleTheme: () => {},
});

export function useNovellonTheme(): ThemeCtx {
  return useContext(Ctx);
}

/**
 * Wraps the locale site in a themed scope: sets `data-theme` and the theme's
 * CSS variables on the wrapper so every themed surface (reader, shelves,
 * cards, controls) shares one mood. Server chrome (header/footer) stays in
 * the signature ink-and-gold; themed surfaces opt in via `.theme-scope`.
 */
export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(DEFAULT_THEME);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (isThemeId(saved)) setThemeState(saved);
    } catch {
      /* private mode — stay on the signature theme */
    }
  }, []);

  const setTheme = useCallback((t: ThemeId) => {
    setThemeState(t);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, t);
    } catch {
      /* ignore */
    }
  }, []);

  const cycleTheme = useCallback(() => {
    const order: ThemeId[] = ["light", "sepia", "dark"];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
  }, [theme, setTheme]);

  const value = useMemo(() => ({ theme, setTheme, cycleTheme }), [theme, setTheme, cycleTheme]);
  const def = themeById(theme);

  return (
    <Ctx.Provider value={value}>
      <div data-theme={theme} style={def.vars as React.CSSProperties} className="contents">
        {children}
      </div>
    </Ctx.Provider>
  );
}
