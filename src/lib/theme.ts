// The student panel's light / dark theme. The choice lives in this browser (localStorage) and is put
// on <html data-theme>; "system" = no attribute, the device decides (CSS in globals.css).

export type ThemeChoice = "light" | "dark" | "system";

const KEY = "csa_theme";
const EVENT = "csa-theme"; // tells the top-bar button and the Settings card to update

/** Runs in <head> before the page is drawn (app/layout.tsx). Plain JS: keep it in sync with KEY. */
export const themeScript = `try{var t=localStorage.getItem("${KEY}");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}`;

export function getThemeChoice(): ThemeChoice {
  const value = document.documentElement.dataset.theme;
  return value === "dark" || value === "light" ? value : "system";
}

/** Whether the panel is dark right now (the choice, or the device when it's "system"). */
export function isDark(): boolean {
  const choice = getThemeChoice();
  return choice === "system" ? window.matchMedia("(prefers-color-scheme: dark)").matches : choice === "dark";
}

export function setThemeChoice(choice: ThemeChoice) {
  const root = document.documentElement;
  // switch every colour at once: no element fades on its own (buttons, inputs have transitions)
  const still = document.createElement("style");
  still.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(still);
  if (choice === "system") delete root.dataset.theme;
  else root.dataset.theme = choice;
  void getComputedStyle(root).color; // apply the new colours while transitions are off
  requestAnimationFrame(() => still.remove());
  try {
    if (choice === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch {
    // private mode: the choice lasts until the page is closed
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Calls `onChange` when the choice changes in this tab. Returns the unsubscribe. */
export function onThemeChange(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}
