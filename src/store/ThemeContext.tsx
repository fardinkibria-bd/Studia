/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggle: () => void;
  setTheme: (t: Theme) => void;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const THEME_KEY = "studia:theme";
const REDUCED_MOTION_KEY = "studia:reduced-motion";

function getStoredTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

function getPreferredTheme(): Theme {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  } catch {
    return "dark";
  }
}

function getStoredReducedMotion(): boolean | null {
  try {
    const saved = localStorage.getItem(REDUCED_MOTION_KEY);
    return saved === null ? null : saved === "true";
  } catch {
    return null;
  }
}

function getPreferredReducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Resolve the initial theme/motion synchronously so the first paint already
  // uses the stored preference (no flash from the hardcoded default).
  const [theme, setThemeState] = useState<Theme>(
    () => getStoredTheme() ?? getPreferredTheme(),
  );
  const [reducedMotion, setReducedMotionState] = useState<boolean>(
    () => getStoredReducedMotion() ?? getPreferredReducedMotion(),
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore storage restrictions (private browsing, disabled cookies, etc.) */
    }
  }, [theme]);

  // Reflect the in-app reduced-motion setting on the root element so CSS
  // keyframe animations (marquee, pulse rings, shimmer) honor it too — not
  // just the Framer Motion transitions that read the context value.
  // Persist the choice to localStorage so it survives a page refresh.
  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reducedMotion);
    try {
      localStorage.setItem(REDUCED_MOTION_KEY, String(reducedMotion));
    } catch {
      /* ignore storage restrictions (private browsing, disabled cookies, etc.) */
    }
  }, [reducedMotion]);

  const setTheme = (t: Theme) => setThemeState(t);
  const toggle = () => setThemeState((p) => (p === "dark" ? "light" : "dark"));
  const setReducedMotion = (v: boolean) => setReducedMotionState(v);

  // Keep the OS preference live: if the system flips reduced motion while the
  // page is open, the app follows it without a reload.
  useEffect(() => {
    let query: MediaQueryList;
    try {
      query = window.matchMedia("(prefers-reduced-motion: reduce)");
    } catch {
      return;
    }
    const onChange = (e: MediaQueryListEvent) =>
      setReducedMotionState(e.matches);
    query.addEventListener?.("change", onChange);
    return () => query.removeEventListener?.("change", onChange);
  }, []);

  return (
    <ThemeContext.Provider
      value={{ theme, toggle, setTheme, reducedMotion, setReducedMotion }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
