"use client";

import { MoonIcon, SunIcon } from "@/components/ui/Icons";
import { isDark, setThemeChoice } from "@/lib/theme";
import { topbarIconButton } from "./DashboardTopbar";

/**
 * Top-bar button: switches between light and dark. Which icon shows is pure CSS (the dark: variant),
 * so the server-drawn button is right before any JavaScript runs. "Follow my device" is in Settings.
 */
export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={() => setThemeChoice(isDark() ? "light" : "dark")}
      aria-label="Switch light / dark theme"
      title="Light / dark theme"
      className={topbarIconButton}>
      <MoonIcon className="size-5 dark:hidden" />
      <SunIcon className="hidden size-5 dark:block" />
    </button>
  );
}
