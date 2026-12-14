import React, { createContext, useContext, useEffect, useState } from "react";

const KEY = "br-theme";
const Ctx = createContext({ theme: "light", toggle: () => {}, set: () => {} });

function firstTheme() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark" || saved === "paper") return saved;
  } catch (e) { /* private mode */ }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(firstTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(KEY, theme); } catch (e) { /* ignore */ }
  }, [theme]);

  const value = {
    theme,
    set: setTheme,
    /* light, then dark, then paper, then back to light */
    toggle: () => setTheme((t) => (t === "light" ? "dark" : t === "dark" ? "paper" : "light"))
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme() { return useContext(Ctx); }
