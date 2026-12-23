// The content pieces, wired to behave like the real thing.
import * as d from "./vendor/index.js";
import { drawIcon } from "./icons.js?v=6";

const q = (el, s) => el.querySelector(s);
const qa = (el, s) => [...el.querySelectorAll(s)];
const newSeed = () => 1 + ((Math.random() * 1e9) | 0);
const still = matchMedia("(prefers-reduced-motion: reduce)");

const pop = (el, frames = { scale: [0.85, 1.06, 1] }) =>
  still.matches || el.animate(frames, { duration: 360, easing: "ease-out" });

// click, Enter and Space for things that are not native buttons
function press(el, fn) {
  el.addEventListener("click", fn);
  el.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    fn(e);
  });
}

// the pen goes over the strokes once more
export function redraw(svgs) {
  if (still.matches) return;
  svgs.flatMap((svg) => qa(svg, "path:not(.drawably-focus)")).forEach((path) => {
    path.setAttribute("pathLength", "1");
    const run = path.animate(
      [{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }],
      { duration: 700, easing: "cubic-bezier(.45,0,.25,1)" },
    );
    run.onfinish = () => path.removeAttribute("pathLength");
  });
}

// runs attach() and also returns the arrows it added to <body>
export function withArrows(attach) {
  const before = new Set(qa(document, ".drawably-arrow"));
  const sketch = attach();
  return [sketch, qa(document, ".drawably-arrow").filter((a) => !before.has(a))];
}

// a button that goes through its states: idle → busy → done → idle
export const action = (opts, busy, done) => (root) => (seed) => {
  const button = root.firstElementChild;
  const sketch = d.drawablyButton(button, { ...opts, seed });
  const slot = q(button, "[data-label]");
  const label = slot.textContent;
  let running = false;
  button.addEventListener("click", () => {
    if (running) return;
    running = true;
    slot.textContent = busy;
    sketch.setState("loading");
    setTimeout(() => {
      slot.textContent = done;
      sketch.setState("success");
      setTimeout(() => {
        slot.textContent = label;
        sketch.setState("idle");
        running = false;
      }, 1600);
    }, 1100);
  });
  return sketch;
};

function badge(root) {
  return (seed) => {
    const button = root.firstElementChild;
    const tag = button.firstElementChild;
    const sketch = d.drawablyBadge(tag, { seed });
    const states = [["новое", "var(--accent)"], ["в работе", "var(--ink-blue)"], ["готово", "var(--ink-green)"]];
    let i = 0;
    const show = () => {
      q(tag, "[data-label]").textContent = states[i][0];
      tag.style.setProperty("--drawably-stroke", states[i][1]);
    };
    show();
    button.addEventListener("click", () => {
      i = (i + 1) % states.length;
      show();
      sketch.resketch(newSeed());
    });
    return sketch;
  };
}

function card(root) {
  return (seed) => {
    const el = root.firstElementChild;
    const sketch = d.drawablyCard(el, { seed });
    const status = q(el, "span");
    let busy = false;
    press(el, () => {
      if (busy) return;
      busy = true;
      status.textContent = "Сохраняем…";
      pop(el, { scale: [1, 0.96, 1] });
      setTimeout(() => {
        status.textContent = "Сохранён только что";
        sketch.resketch(newSeed());
        setTimeout(() => {
          status.textContent = "Нажмите, чтобы сохранить";
          busy = false;
        }, 2400);
      }, 900);
    });
    return sketch;
  };
}

function list(root) {
  return (seed) => {
    const ul = root.firstElementChild;
    const sketch = d.drawablyList(ul, { seed, marker: "check" });
    qa(ul, "li").forEach((li) =>
      press(li, () => {
        const on = li.getAttribute("aria-checked") !== "true";
        li.setAttribute("aria-checked", String(on));
        if (on) pop(li, { translate: ["0 0", "4px 0", "0 0"] });
      }),
    );
    return sketch;
  };
}

function steps(root) {
  return (seed) => {
    const ol = root.firstElementChild;
    const sketch = d.drawablySteps(ol, { seed });
    const items = qa(ol, "li");
    let done = 1;
    const show = () =>
      items.forEach((li, i) => {
        li.setAttribute("aria-checked", String(i < done));
        li.toggleAttribute("data-now", i === done);
      });
    show();
    // a step closes everything before it; pressing the last closed one reopens it
    items.forEach((li, i) =>
      press(li, () => {
        done = done === i + 1 ? i : i + 1;
        show();
        pop(li, { translate: ["0 0", "4px 0", "0 0"] });
      }),
    );
    return sketch;
  };
}

function notice(root) {
  return (seed) => {
    const alert = q(root, "[data-alert]");
    const again = q(root, "[data-again]");
    const clock = q(alert, "time");
    const sketch = d.drawablyAlert(alert, { seed });
    const button = d.drawablyButton(again, { seed: seed + 1 });
    let seconds = 0;
    setInterval(() => {
      if (alert.hidden || document.hidden) return;
      seconds += 1;
      clock.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
    }, 1000);
    const toggle = (open) => {
      alert.hidden = !open;
      again.hidden = open;
      if (!open) return again.focus({ preventScroll: true });
      seconds = 0;
      clock.textContent = "0:00";
      pop(alert, { translate: ["0 -14px", "0 3px", "0 0"], opacity: [0, 1, 1] });
    };
    q(alert, "button").addEventListener("click", () => {
      if (still.matches) return toggle(false);
      alert.animate({ translate: ["0 0", "24px 0"], opacity: [1, 0] }, { duration: 220, easing: "ease-in" }).onfinish = () => toggle(false);
    });
    again.addEventListener("click", () => toggle(true));
    return { resketch: (s) => (sketch.resketch(s), button.resketch(s + 1)) };
  };
}

function quote(root) {
  return (seed) => {
    const el = root.firstElementChild;
    const line = el.firstElementChild;
    const sketch = d.drawablyQuote(el, { seed });
    // three of Dieter Rams' design principles
    const lines = ["Меньше, но лучше.", "Хороший дизайн честен.", "Хороший дизайн ненавязчив."];
    let i = 0;
    press(el, () => {
      i = (i + 1) % lines.length;
      q(line, "[data-label]").textContent = lines[i];
      sketch.resketch(newSeed());
      redraw(qa(line, ".drawably-svg"));
    });
    return sketch;
  };
}

function keys(root) {
  return (seed) => {
    const kbds = qa(root, "kbd");
    drawIcon(kbds[0], "command", { seed });
    const all = kbds.map((k, i) => d.drawablyKbd(k, { seed: seed + i }));
    const hold = (i, down) => kbds[i].classList.toggle("down", down);
    kbds.forEach((k, i) =>
      press(k, () => {
        hold(i, true);
        setTimeout(() => hold(i, false), 160);
      }),
    );
    // the real keys push the drawn ones down
    const which = (e) => (e.key === "Meta" || e.key === "Control" ? 0 : e.code === "KeyZ" ? 1 : -1);
    addEventListener("keydown", (e) => which(e) >= 0 && hold(which(e), true));
    addEventListener("keyup", (e) => (e.key === "Meta" ? kbds.forEach((_, i) => hold(i, false)) : which(e) >= 0 && hold(which(e), false)));
    addEventListener("blur", () => kbds.forEach((_, i) => hold(i, false)));
    return { resketch: (s) => all.forEach((x, i) => x.resketch(s + i)) };
  };
}

function tooltip(root) {
  return (seed) => {
    const tip = q(root, "[role=tooltip]");
    const button = q(root, "button");
    drawIcon(button, "arrow-back-up", { seed });
    d.drawablyButton(button, { seed });
    const [sketch, arrows] = withArrows(() => d.drawablyTooltip(tip, button, { seed }));
    const parts = [tip, ...arrows];
    const set = (open) => parts.forEach((p) => p.classList.toggle("tip-off", !open));
    const show = () => {
      q(tip, "[data-label]").textContent = "отменить";
      sketch.resketch(newSeed()); // also re-measures where the arrow goes
      set(true);
      pop(tip, { translate: ["0 6px", "0 -2px", "0 0"] });
      redraw(arrows);
    };
    set(false);
    button.addEventListener("pointerenter", show);
    button.addEventListener("focus", show);
    button.addEventListener("pointerleave", () => set(false));
    button.addEventListener("blur", () => set(false));
    button.addEventListener("click", () => {
      set(true);
      q(tip, "[data-label]").textContent = "отменено";
    });
    return sketch;
  };
}

const item = (text, on, role = "checkbox") => `<li role="${role}" tabindex="0" aria-checked="${on}">${text}</li>`;

export const blocks = [
  ["Метка", "drawablyBadge", '<button type="button" title="Сменить статус"><span><span data-label>новое</span></span></button>', badge],
  ["Карточка", "drawablyCard", '<div class="save" role="button" tabindex="0"><strong>Черновик</strong><br><span aria-live="polite">Нажмите, чтобы сохранить</span></div>', card],
  ["Список", "drawablyList", `<ul class="pick">${item("без сборки", true)}${item("без зависимостей", true)}${item("свой цвет", false)}</ul>`, list],
  ["Уведомление", "drawablyAlert", '<div class="notice"><div data-alert role="status"><span data-tag>тсс</span> Идёт запись <time>0:00</time><button type="button" aria-label="Закрыть">×</button></div><button type="button" data-again hidden>Начать запись</button></div>', notice],
  ["Цитата", "drawablyQuote", '<blockquote role="button" tabindex="0" title="Другая цитата"><span><span data-label>Меньше, но лучше.</span></span><footer>Дитер Рамс</footer></blockquote>', quote],
  ["Шаги", "drawablySteps", `<ol class="pick">${item("выбрать", true)}${item("скопировать", false)}${item("вставить", false)}</ol>`, steps],
  ["Клавиши", "drawablyKbd", '<div class="pair keys"><kbd tabindex="0" aria-label="Command"></kbd><kbd tabindex="0">Z</kbd></div>', keys],
  ["Подсказка", "drawablyTooltip", '<div class="tip"><span role="tooltip"><span data-label>отменить</span></span><button type="button" aria-label="Отменить"></button></div>', tooltip],
];
