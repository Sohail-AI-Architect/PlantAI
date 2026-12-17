"use client";
import { useTheme } from "./theme-provider";

/** Small accessible theme toggle for header. */
export function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();
  const isDark = mounted ? theme === "dark" : false;
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className="hover:bg-surface-muted text-foreground-muted hover:text-foreground inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-muted transition-colors"
    >
      <span aria-hidden="true" className="text-sm">{isDark ? "☀️" : "🌙"}</span>
    </button>
  );
}
