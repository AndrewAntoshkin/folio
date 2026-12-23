// Ink swatches for the sheet. The first one opens an opaque colour picker.
import { drawablyCard } from "./vendor/index.js";
import { drawIcon } from "./icons.js?v=6";

const sheet = document.getElementById("sheet");
const swatches = [...sheet.querySelectorAll("[data-ink]")];
const row = swatches[0].parentElement;

const PRESETS = [
  "#151515", "#6e675f", "#a8a29a", "#ffffff", "#d7261e", "#ff4b1f", "#ff9500", "#f2c200",
  "#188a42", "#1f7a5c", "#0f9fb5", "#1d7cf2", "#2b45d4", "#6a35d9", "#b833b8", "#e8447a",
];

const clamp = (n) => Math.min(1, Math.max(0, n));
const toHex = (h, s, v) => {
  const f = (n) => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, "0");
  };
  return `#${f(5)}${f(3)}${f(1)}`;
};
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const toHsv = (hex) => {
  const [r, g, b] = rgb(hex);
  const v = Math.max(r, g, b);
  const d = v - Math.min(r, g, b);
  const h = !d ? 0 : v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, v ? d / v : 0, v];
};
const parse = (text) => {
  let t = text.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(t)) t = [...t].map((c) => c + c).join("");
  return /^[0-9a-f]{6}$/i.test(t) ? `#${t.toLowerCase()}` : null;
};

// ---- applying ink ----------------------------------------------------------

const probe = document.createElement("i");
probe.hidden = true;
sheet.append(probe);
let ink = "var(--fg)";

function apply(value) {
  ink = value;
  sheet.style.setProperty("--drawably-stroke", value);
  sheet.style.setProperty("--drawably-fill", value);
  // text on a solid button has to stay readable on any ink
  probe.style.color = value;
  const [r, g, b] = getComputedStyle(probe).color.match(/[\d.]+/g).map(Number);
  sheet.style.setProperty("--on-ink", (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? "#151515" : "#ffffff");
}
addEventListener("themechange", () => apply(ink));
apply(ink);

// ---- popup -----------------------------------------------------------------

const own = document.createElement("button");
own.type = "button";
own.className = "own";
own.setAttribute("aria-label", "Свой цвет");
own.setAttribute("aria-haspopup", "dialog");
own.setAttribute("aria-expanded", "false");
own.setAttribute("aria-pressed", "false");
own.title = "Свой цвет";
row.prepend(own);

const picker = document.createElement("div");
picker.className = "picker";
picker.setAttribute("role", "dialog");
picker.setAttribute("aria-label", "Свой цвет");
picker.hidden = true;
picker.innerHTML = `<div class="picker-body">
  <div class="sv" tabindex="0" role="slider" aria-label="Насыщенность и яркость. Меняются стрелками"><i></i></div>
  <input class="hue" type="range" min="0" max="359" step="1" aria-label="Оттенок">
  <div class="hexline">
    <button type="button" class="dropper" aria-label="Взять цвет с экрана" title="Взять цвет с экрана"></button>
    <label class="hex"><span>HEX</span><input type="text" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Цвет в HEX"></label>
    <b class="now"></b>
  </div>
  <div class="presets">${PRESETS.map((c) => `<button type="button" data-preset="${c}" style="--c:${c}" aria-label="${c}"></button>`).join("")}</div>
</div>`;
row.parentElement.append(picker);

const sv = picker.querySelector(".sv");
const hue = picker.querySelector(".hue");
const hex = picker.querySelector(".hex input");
const dropper = picker.querySelector(".dropper");
let [h, s, v] = toHsv("#6a35d9");

function paint(color = toHex(h, s, v)) {
  picker.style.setProperty("--hue", `hsl(${h} 100% 50%)`);
  picker.style.setProperty("--picked", color);
  sv.firstElementChild.style.cssText = `left:${s * 100}%;top:${(1 - v) * 100}%`;
  sv.setAttribute("aria-valuetext", color);
  hue.value = Math.round(h);
  if (document.activeElement !== hex) hex.value = color.slice(1).toUpperCase();
}

function choose(color = toHex(h, s, v)) {
  paint(color);
  apply(color);
  own.style.setProperty("--picked", color);
  own.dataset.chosen = "";
  swatches.forEach((x) => x.setAttribute("aria-pressed", "false"));
  own.setAttribute("aria-pressed", "true");
}
const set = (color) => {
  [h, s, v] = toHsv(color);
  choose(color);
};

const drag = (e) => {
  const box = sv.getBoundingClientRect();
  s = clamp((e.clientX - box.left) / box.width);
  v = 1 - clamp((e.clientY - box.top) / box.height);
  choose();
};
sv.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  sv.focus();
  sv.setPointerCapture?.(e.pointerId);
  drag(e);
});
sv.addEventListener("pointermove", (e) => e.buttons & 1 && drag(e));
sv.addEventListener("keydown", (e) => {
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (!step) return;
  e.preventDefault();
  const k = e.shiftKey ? 0.1 : 0.02;
  s = clamp(s + step[0] * k);
  v = clamp(v + step[1] * k);
  choose();
});
hue.addEventListener("input", () => {
  h = +hue.value;
  choose();
});
hex.addEventListener("input", () => {
  const color = parse(hex.value);
  if (color && hex.value.replace("#", "").length === 6) set(color);
});
hex.addEventListener("change", () => {
  const color = parse(hex.value);
  if (color) set(color);
  hex.value = (color ?? toHex(h, s, v)).slice(1).toUpperCase();
});
picker.querySelector(".presets").addEventListener("click", (e) => {
  const color = e.target.closest("[data-preset]")?.dataset.preset;
  if (color) set(color);
});

if ("EyeDropper" in window) {
  drawIcon(dropper, "pencil", { seed: 11 });
  dropper.addEventListener("click", async () => {
    try {
      set((await new window.EyeDropper().open()).sRGBHex.toLowerCase());
    } catch {} // the user pressed Esc
  });
} else dropper.hidden = true;

let framed = false;
function toggle(open) {
  picker.hidden = !open;
  own.setAttribute("aria-expanded", String(open));
  if (!open) return;
  paint();
  if (!framed) {
    framed = true;
    drawablyCard(picker.firstElementChild, { seed: 23 });
  }
}
own.addEventListener("click", () => {
  const open = picker.hidden;
  toggle(open);
  if (!open) return;
  if ("chosen" in own.dataset) choose(); // opening alone never repaints the sheet
  sv.focus({ preventScroll: true });
});
addEventListener("pointerdown", (e) => {
  if (!picker.hidden && !picker.contains(e.target) && e.target !== own) toggle(false);
});
// capture phase: Esc closes the picker without also erasing the drawing
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || picker.hidden) return;
  e.stopImmediatePropagation();
  toggle(false);
  own.focus();
}, true);
picker.addEventListener("focusout", (e) => {
  if (e.relatedTarget && !picker.contains(e.relatedTarget) && e.relatedTarget !== own) toggle(false);
});

swatches.forEach((b) =>
  b.addEventListener("click", () => {
    apply(b.dataset.ink);
    toggle(false);
    swatches.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    own.setAttribute("aria-pressed", "false");
  }),
);
