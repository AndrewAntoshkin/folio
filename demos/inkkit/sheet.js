// All 25 drawably pieces unfolded on one sheet.
import * as d from "./vendor/index.js";
import { drawIcon, iconNames } from "./icons.js?v=6";
import { blocks, action, redraw, withArrows } from "./blocks.js?v=2";

const CALL = {
  Button: "button", Checkbox: "checkbox", Radio: "radio", Toggle: "toggle", Chip: "chip", Select: "select", Input: "input",
  Textarea: "textarea", Badge: "badge", Card: "card", List: "list", Alert: "alert", Quote: "quote", Steps: "steps", Kbd: "kbd",
  Tooltip: "tooltip", Underline: "underline", Highlight: "highlight", Circle: "circle", Arrow: "arrow", Divider: "divider",
  Tabs: "tabs", Pager: "pager",
};
const VARIANT = { "Заливка": 'variant: "solid", ', "Штриховка": 'variant: "scribble", ' };
const call = (fn, name, seed) => {
  const id = CALL[fn.replace("drawably", "")];
  const target = id === "arrow" ? "from, to" : id === "tooltip" ? "tip, target" : "el";
  return `ink.${id}(${target}, { ${VARIANT[name] ?? ""}seed: ${seed} })`;
};

const newSeed = () => 1 + ((Math.random() * 1e9) | 0);
const q = (el, s) => el.querySelector(s);
const one = (fn, opts) => (root) => (seed) => fn(root.firstElementChild, { ...opts, seed });

// [name, factory, markup, attach(root) -> (seed) => sketch]
const chapters = [
  ["Кнопки", "Три вида: с контуром, заливкой и штриховкой.", [
    ["Кнопка", "drawablyButton", '<button type="button"><span data-label>Готово</span></button>', action({}, "Секунду", "Готово!")],
    ["Заливка", "drawablyButton", '<button type="button"><span data-label>Отправить</span></button>', action({ variant: "solid" }, "Отправляем", "Отправлено")],
    ["Штриховка", "drawablyButton", '<button type="button"><span data-label>Сохранить</span></button>', action({ variant: "scribble" }, "Сохраняем", "Сохранено")],
  ]],
  ["Выбор", "Под рисунком обычный HTML, поэтому клавиатура и формы работают.", [
    ["Чекбокс", "drawablyCheckbox", '<label class="pair"><span><input type="checkbox" checked></span>Согласен</label>',
      (r) => (seed) => d.drawablyCheckbox(q(r, "span"), { seed })],
    ["Радиокнопка", "drawablyRadio", '<div class="stack"><label class="pair"><span><input type="radio" name="sheet-r" checked></span>Перо</label><label class="pair"><span><input type="radio" name="sheet-r"></span>Карандаш</label></div>',
      (r) => (seed) => {
        const all = [...r.querySelectorAll("span")].map((s, i) => d.drawablyRadio(s, { seed: seed + i }));
        return { resketch: (s) => all.forEach((x, i) => x.resketch(s + i)) };
      }],
    ["Тумблер", "drawablyToggle", '<label class="pair"><span><input type="checkbox" checked></span>Звук</label>',
      (r) => (seed) => d.drawablyToggle(q(r, "span"), { seed })],
    ["Чип", "drawablyChip", '<label><span><input type="checkbox" checked></span>чернила</label>', one(d.drawablyChip)],
    ["Выпадающий список", "drawablySelect", '<div><select aria-label="Инструмент"><option>Перо</option><option>Карандаш</option><option>Маркер</option></select></div>', one(d.drawablySelect)],
  ]],
  ["Ввод", "Поля для текста. Можно печатать.", [
    ["Поле", "drawablyInput", '<div><input placeholder="ваше имя" aria-label="Имя"></div>', one(d.drawablyInput)],
    ["Большое поле", "drawablyTextarea", '<div><textarea rows="2" placeholder="заметка на полях" aria-label="Заметка"></textarea></div>', one(d.drawablyTextarea)],
  ]],
  ["Блоки", "Всё живое: нажимайте и наводите.", blocks],
  ["Пометки", "Выделяют слова, как ручка на распечатке.", [
    ["Подчёркивание", "drawablyUnderline", "<p>это <span>важно</span></p>", (r) => (seed) => d.drawablyUnderline(q(r, "span"), { seed })],
    ["Маркер", "drawablyHighlight", "<p>это <span>запомнить</span></p>", (r) => (seed) => d.drawablyHighlight(q(r, "span"), { seed })],
    ["Обводка", "drawablyCircle", "<p>это <span>проверить</span></p>", (r) => (seed) => d.drawablyCircle(q(r, "span"), { seed })],
    ["Стрелка", "drawablyArrow", '<div class="arrow"><span>отсюда</span><span>сюда</span></div>', (r) => (seed) => {
      const [a, b] = r.querySelectorAll("span");
      return d.drawablyArrow(a, b, { seed });
    }],
    ["Разделитель", "drawablyDivider", '<div class="rule"></div>', one(d.drawablyDivider)],
  ]],
  ["Навигация", "Вкладки и номера страниц.", [
    ["Вкладки", "drawablyTabs", '<div><button type="button">Все</button><button type="button">Мои</button><button type="button">Архив</button></div>', (r) => (seed) => {
      const root = r.firstElementChild;
      const tabs = d.drawablyTabs(root, { seed, active: 0 });
      [...root.querySelectorAll("button")].forEach((b, i) => b.addEventListener("click", () => tabs.setActive(i)));
      return tabs;
    }],
    ["Страницы", "drawablyPager", '<nav aria-label="Страницы"><button type="button">1</button><button type="button">2</button><button type="button">3</button></nav>', (r) => (seed) => {
      const root = r.firstElementChild;
      const pager = d.drawablyPager(root, { seed, active: 0 });
      [...root.querySelectorAll("button")].forEach((b, i) => b.addEventListener("click", () => pager.setPage(i)));
      return pager;
    }],
  ]],
];

const sheet = document.getElementById("sheet");
const all = [];
const pending = [];

for (const [title, about, pieces] of chapters) {
  const row = document.createElement("div");
  row.className = title === "Пометки" ? "chapter marks" : "chapter";
  row.innerHTML = `<header><h3>${title}</h3><p>${about}</p></header><div class="specs"></div>`;
  sheet.append(row);
  for (const [name, fn, markup, attach] of pieces) {
    const spec = document.createElement("figure");
    spec.className = "spec";
    spec.innerHTML = `<div class="live">${markup}</div><figcaption><button type="button" title="Скопировать код">${name}</button></figcaption>`;
    row.lastChild.append(spec);
    pending.push({ spec, name, fn, attach: attach(q(spec, ".live")) });
  }
}

// icons: same pen, one click copies the call
const set = document.createElement("div");
set.className = "chapter";
set.innerHTML = '<header><h3>Иконки</h3><p>Нажмите на иконку, чтобы скопировать код.</p></header><ul class="icons"></ul>';
sheet.append(set);
const TITLES = {
  "arrow-back-up": "Отменить", "arrow-down": "Вниз", "arrow-forward-up": "Вернуть", bell: "Уведомления", bookmark: "Закладка",
  check: "Галочка", command: "Клавиша Command", copy: "Копировать", download: "Скачать", heart: "Нравится", home: "Главная",
  mail: "Почта", moon: "Луна", pencil: "Карандаш", plus: "Добавить", refresh: "Обновить", search: "Поиск", send: "Отправить",
  settings: "Настройки", star: "Избранное", sun: "Солнце", trash: "Удалить", user: "Профиль", x: "Закрыть",
};
for (const name of iconNames) {
  const li = document.createElement("li");
  li.innerHTML = `<button type="button" aria-label="${TITLES[name] ?? name}" title="${TITLES[name] ?? name}"></button>`;
  const button = li.firstElementChild;
  const seed = newSeed();
  drawIcon(button, name, { seed });
  let timer;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(`ink.icon(el, "${name}", { seed: ${seed} })`);
      button.dataset.copied = "";
    } catch {
      return;
    }
    clearTimeout(timer);
    timer = setTimeout(() => delete button.dataset.copied, 1400);
  });
  set.lastChild.append(li);
}

// strokes are measured from real text, so wait for the web font
document.fonts.load('16px "Pangolin"', 'Аяaz').finally(() => {
  for (const p of pending) {
    let seed = newSeed();
    const [sketch, arrows] = withArrows(() => p.attach(seed));
    // marks are redrawn by the pen whenever you come over them
    if (p.spec.closest(".marks")) {
      const live = q(p.spec, ".live");
      const again = () => redraw([...live.querySelectorAll(".drawably-svg"), ...arrows]);
      live.addEventListener("pointerenter", again);
      live.addEventListener("click", again);
    }
    const rewrite = () => sketch.resketch((seed = newSeed()));
    all.push(rewrite);
    const caption = q(p.spec, "figcaption button");
    let timer;
    caption.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(call(p.fn, p.name, seed));
        caption.textContent = "скопировано";
      } catch {
        caption.textContent = `seed ${seed}`;
      }
      clearTimeout(timer);
      timer = setTimeout(() => (caption.textContent = p.name), 1400);
    });
  }
  appear();
});

// every piece is drawn by the pen the first time it scrolls into view
function appear() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, n) => {
      io.unobserve(e.target);
      e.target.classList.remove("waiting");
      e.target.querySelectorAll(".drawably-svg path:not(.drawably-blob, .drawably-check, .drawably-focus)").forEach((path) => {
        path.setAttribute("pathLength", "1");
        const run = path.animate(
          [{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }],
          { duration: 900, delay: n * 90, easing: "cubic-bezier(.45,0,.25,1)", fill: "backwards" },
        );
        run.onfinish = () => path.removeAttribute("pathLength");
      });
    });
  }, { threshold: 0.4 });
  sheet.querySelectorAll(".spec").forEach((s) => (s.classList.add("waiting"), io.observe(s)));
}

const rewriteAll = () => all.forEach((fn, i) => setTimeout(fn, i * 35));
document.getElementById("rewrite").addEventListener("click", rewriteAll);
addEventListener("keydown", (e) => {
  if (e.code === "KeyS" && !e.metaKey && !e.ctrlKey && !e.target.closest("input,textarea,[contenteditable]")) rewriteAll();
});

document.getElementById("energy").addEventListener("input", (e) => (window.penEnergy = +e.target.value));
