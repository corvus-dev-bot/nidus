/**
 * Theme state: light/dark persisted to localStorage, defaulting to the
 * system preference. The inline script in index.html applies the same
 * rule before first paint; this hook owns changes after load and keeps
 * Forma's data-effective-mode attribute in sync.
 */
import { useCallback, useEffect, useState } from "react";

const THEME_KEY = "nidus.theme";

const initialDark = (): boolean => {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "dark") return true;
  if (saved === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
};

export const useTheme = () => {
  const [isDark, setIsDark] = useState<boolean>(initialDark);

  useEffect(() => {
    document.documentElement.dataset.effectiveMode = isDark ? "dark" : "light";
  }, [isDark]);

  /* Follow system changes only while the user has not chosen manually. */
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (!localStorage.getItem(THEME_KEY)) setIsDark(media.matches);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const setDark = useCallback((on: boolean) => {
    setIsDark(on);
    try {
      localStorage.setItem(THEME_KEY, on ? "dark" : "light");
    } catch {
      /* Storage unavailable: toggle still works for this visit. */
    }
  }, []);

  return { isDark, setDark };
};
