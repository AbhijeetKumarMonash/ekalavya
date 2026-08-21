import { defineStore } from "pinia";

export type Theme = "light" | "dark" | "system";

interface PrefsState {
  theme: Theme;
  reduceMotion: boolean;
  largeText: boolean;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const systemPrefersDark = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-color-scheme: dark)").matches;

export const usePreferencesStore = defineStore("preferences", {
  state: (): PrefsState => ({
    theme: "system",
    // Honour the OS setting by default; the user can still override.
    reduceMotion: Boolean(prefersReducedMotion()),
    largeText: false,
  }),

  getters: {
    resolvedTheme: (s): "light" | "dark" =>
      s.theme === "system" ? (systemPrefersDark() ? "dark" : "light") : s.theme,
  },

  actions: {
    setTheme(theme: Theme) {
      this.theme = theme;
      this.apply();
    },
    setReduceMotion(v: boolean) {
      this.reduceMotion = v;
      this.apply();
    },
    setLargeText(v: boolean) {
      this.largeText = v;
      this.apply();
    },

    /** Reflect current preferences onto the document root. */
    apply() {
      if (typeof document === "undefined") return;
      const root = document.documentElement;
      root.classList.toggle("dark", this.resolvedTheme === "dark");
      root.classList.toggle("reduce-motion", this.reduceMotion);
      root.classList.toggle("text-large", this.largeText);
    },
  },
});
