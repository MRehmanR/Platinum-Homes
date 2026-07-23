import { createContext, useContext, useEffect, useLayoutEffect, useState, ReactNode } from "react";

export type Theme = "midnight" | "platinum" | "sepia";
const KEY = "platinum_theme";
const themes: Theme[] = ["midnight", "platinum", "sepia"];

interface Ctx { theme: Theme; setTheme: (t: Theme) => void; }
const ThemeCtx = createContext<Ctx | null>(null);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem(KEY) as Theme | null;
    return savedTheme && themes.includes(savedTheme) ? savedTheme : "midnight";
  });

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.remove("theme-platinum", "theme-sepia");
    if (theme === "platinum") root.classList.add("theme-platinum");
    if (theme === "sepia") root.classList.add("theme-sepia");
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(KEY, theme);
  }, [theme]);
  return <ThemeCtx.Provider value={{ theme, setTheme }}>{children}</ThemeCtx.Provider>;
};

export const useTheme = () => {
  const c = useContext(ThemeCtx);
  if (!c) throw new Error("useTheme must be inside ThemeProvider");
  return c;
};
