// Runtime theme application — drives the CSS vars in :root from settings.
// Lets the admin change colors, fonts, and toggle decorative effects.
import type { AppSettings } from "./settings";

export interface ThemeConfig {
  primaryHsl: string;        // e.g. "142 70% 38%"
  primaryGlowHsl: string;    // e.g. "95 75% 60%"
  accentHsl: string;         // e.g. "95 60% 92%"
  backgroundHsl: string;     // e.g. "0 0% 100%"
  foregroundHsl: string;     // e.g. "0 0% 8%"
  fontFamily: string;        // e.g. "Rubik, system-ui, sans-serif"
  cloudsEnabled: boolean;    // sunset clouds background on Home
  particlesEnabled: boolean; // sparkles particle background
  skyVariant: "sunset" | "day" | "soft";
}

export const DEFAULT_THEME: ThemeConfig = {
  primaryHsl: "358 76% 51%",      // Apple Red #E3242B
  primaryGlowHsl: "33 100% 50%",  // Vibrant Orange #FF8C00
  accentHsl: "202 65% 88%",       // Soft Sky Blue
  backgroundHsl: "0 0% 100%",     // Pure White
  foregroundHsl: "207 44% 28%",   // Deep Slate Blue (text)
  fontFamily: "'Inter', 'Rubik', system-ui, -apple-system, sans-serif",
  cloudsEnabled: true,
  particlesEnabled: true,
  skyVariant: "soft",
};

export function applyTheme(t: ThemeConfig) {
  const r = document.documentElement.style;
  r.setProperty("--primary", t.primaryHsl);
  r.setProperty("--primary-glow", t.primaryGlowHsl);
  r.setProperty("--accent", t.accentHsl);
  r.setProperty("--background", t.backgroundHsl);
  r.setProperty("--foreground", t.foregroundHsl);
  r.setProperty("--ring", t.primaryHsl);
  // gradients use the same vars
  r.setProperty("--gradient-primary", `linear-gradient(135deg, hsl(${t.primaryHsl}), hsl(${t.primaryGlowHsl}))`);
  r.setProperty("--gradient-hero", `linear-gradient(135deg, hsl(${t.primaryHsl}) 0%, hsl(${t.primaryGlowHsl}) 100%)`);
  document.body.style.fontFamily = t.fontFamily;
}

export function applyFromSettings(s: AppSettings) {
  applyTheme({ ...DEFAULT_THEME, ...(s.theme || {}) });
}
