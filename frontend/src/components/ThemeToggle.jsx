"use client";

import React, { useEffect, useState } from "react";

const STORAGE_KEY = "qubix-theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const current = document.documentElement.dataset.qubixTheme;
    if (current === "dark" || current === "light") {
      setTheme(current);
    }
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.dataset.qubixTheme = next;
    document.documentElement.style.colorScheme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage restrictions
    }
  }

  const isDark = mounted && theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="theme-toggle type-mono-bold"
      suppressHydrationWarning
    >
      <span
        className="theme-toggle-label"
        style={{ opacity: isDark ? 0.4 : 1 }}
      >
        LIGHT
      </span>
      <span className="theme-toggle-track" aria-hidden="true">
        <span className="theme-toggle-line" />
        <span className="theme-toggle-dot" />
      </span>
      <span
        className="theme-toggle-label"
        style={{ opacity: isDark ? 1 : 0.4 }}
      >
        DARK
      </span>
    </button>
  );
}
