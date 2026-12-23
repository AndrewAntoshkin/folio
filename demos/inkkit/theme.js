// Light and dark paper. The first paint is set by the inline script in <head>.
import { drawIcon } from "./icons.js?v=6";

const root = document.documentElement;
const button = document.getElementById("theme");
const saved = () => {
  try { return localStorage.getItem("inkkit-theme"); } catch { return null; }
};

let icon;
function show(theme) {
  root.dataset.theme = theme;
  const dark = theme === "dark";
  button.setAttribute("aria-label", dark ? "Включить светлую тему" : "Включить тёмную тему");
  button.title = button.getAttribute("aria-label");
  icon?.destroy();
  icon = drawIcon(button, dark ? "sun" : "moon", { seed: 7 });
  dispatchEvent(new Event("themechange"));
}

button.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("inkkit-theme", next); } catch {}
  show(next);
});

const system = matchMedia("(prefers-color-scheme: dark)");
system.addEventListener("change", () => saved() || show(system.matches ? "dark" : "light"));
show(root.dataset.theme || "light");
