import React from "react";
import { useTheme } from "../context/ThemeContext.jsx";
import { useLang } from "../context/LangContext.jsx";

/* Three modes, one button: light, dark, paper. The icon shows where
   the next press goes. */
export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const { t } = useLang();
  const next = theme === "light" ? "dark" : theme === "dark" ? "paper" : "light";
  const label = t(next === "dark" ? "theme.dark" : next === "paper" ? "theme.paper" : "theme.light");
  return (
    <button
      className="theme-btn"
      type="button"
      onClick={toggle}
      aria-label={t("theme.switchTo", { mode: label.toLowerCase() })}
      title={label}
    >
      {next === "dark" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 14.5A8.2 8.2 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
        </svg>
      ) : next === "paper" ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 3.5h8L19 8v12.5H6z" />
          <path d="M14 3.5V8h5" />
          <path d="M9 12.5h6M9 16h6" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" />
        </svg>
      )}
    </button>
  );
}
