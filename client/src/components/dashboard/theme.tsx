"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { getSetting, setSetting } from "@/lib/db";

export type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function DashboardThemeProvider({ children }: { children: React.ReactNode }) {
  const stored = useLiveQuery(() => getSetting<Theme>("theme"), []);
  const [override, setOverride] = useState<Theme | null>(null);

  // The saved preference drives the theme; a toggle overrides it immediately.
  const theme: Theme = override ?? (stored === "dark" ? "dark" : "light");

  const setTheme = useCallback((next: Theme) => {
    setOverride(next);
    void setSetting("theme", next);
  }, []);

  const toggle = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useDashboardTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useDashboardTheme must be used within DashboardThemeProvider");
  return ctx;
}
