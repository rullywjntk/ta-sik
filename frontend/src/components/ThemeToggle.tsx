"use client";

import { useTheme } from "@/lib/theme";
import { MoonIcon, SunIcon } from "./Icons";

interface ThemeToggleProps {
  variant?: "segmented" | "button";
  className?: string;
}

export default function ThemeToggle({
  variant = "button",
  className = "",
}: ThemeToggleProps) {
  const { theme, setTheme, toggleTheme } = useTheme();

  if (variant === "segmented") {
    return (
      <div
        role="group"
        aria-label="Choose theme"
        className={`grid grid-cols-2 gap-1 rounded-xl border border-line/80 bg-surface2/80 p-1 ${className}`}
      >
        <button
          type="button"
          onClick={() => setTheme("light")}
          aria-pressed={theme === "light"}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
            theme === "light"
              ? "bg-surface text-fg shadow-sm"
              : "text-muted hover:text-fg"
          }`}
        >
          <SunIcon className="size-3.5" />
          <span>Light</span>
        </button>
        <button
          type="button"
          onClick={() => setTheme("dark")}
          aria-pressed={theme === "dark"}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
            theme === "dark"
              ? "bg-surface text-fg shadow-sm"
              : "text-muted hover:text-fg"
          }`}
        >
          <MoonIcon className="size-3.5" />
          <span>Dark</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      }
      title={theme === "dark" ? "Light Mode" : "Dark Mode"}
      className={`inline-flex h-9 items-center gap-2 rounded-xl border border-line/80 bg-surface/85 px-3 text-xs font-medium text-fg shadow-sm backdrop-blur transition hover:border-brand/50 hover:bg-surface2 ${className}`}
    >
      {theme === "dark" ? (
        <>
          <SunIcon className="size-4 text-amber-400" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <MoonIcon className="size-4 text-brand" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </button>
  );
}
