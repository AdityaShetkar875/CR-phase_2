"use client";

import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { cn } from "@/components/ui/utils";
import { applyTheme, readDomTheme, THEME_EVENT, type ThemeMode } from "@/lib/theme";

function subscribeTheme(callback: () => void): () => void {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    observer.disconnect();
    window.removeEventListener(THEME_EVENT, callback);
  };
}

export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(subscribeTheme, readDomTheme, () => "light");
}

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useThemeMode();
  const nextTheme: ThemeMode = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={() => applyTheme(nextTheme)}
      aria-label={`Switch to ${nextTheme} theme`}
      title={`Switch to ${nextTheme} theme`}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rule-strong bg-surface text-ink transition-colors duration-300 hover:border-ink/40",
        className,
      )}
    >
      {theme === "dark" ? (
        <SunIcon className="h-4 w-4" />
      ) : (
        <MoonIcon className="h-4 w-4" />
      )}
    </button>
  );
}
