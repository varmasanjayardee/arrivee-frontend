import type { Desk } from "./desk";

export type Theme = "light" | "dark" | "system";

export type Look = { theme: Theme; accent: string; desk: Desk | null };

export const LOOK_STORAGE_KEY = "arrivee-look";

// Each value matches a data-accent colour in globals.css. "" uses the dashboard's own colour.
export const ACCENTS = [
  { value: "", label: "Arrivee" },
  { value: "navy", label: "Navy" },
  { value: "blue", label: "Blue" },
  { value: "green", label: "Green" },
  { value: "teal", label: "Teal" },
  { value: "orange", label: "Orange" },
  { value: "black", label: "Black" },
];

// Also runs as an inline script before the page paints, so it can't use anything outside itself.
export function applyLook({ theme, accent, desk }: Look) {
  const root = document.documentElement;
  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.classList.toggle("dark", isDark);
  root.dataset.accent = accent;
  root.dataset.desk = desk ?? "";
}

// Applies the look and keeps it matched to the device. Returns a function that stops following.
export function followLook(look: Look) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const apply = () => applyLook(look);
  apply();
  media.addEventListener("change", apply);
  return () => media.removeEventListener("change", apply);
}

export const lookScript = `try{var look=JSON.parse(localStorage.getItem("${LOOK_STORAGE_KEY}"));if(look&&!["/login","/arrivee-setup"].includes(location.pathname))(${applyLook.toString()})(look)}catch(e){}`;
