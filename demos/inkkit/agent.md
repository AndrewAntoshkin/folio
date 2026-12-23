# inkkit: инструкция для агента

Рукописный UI поверх обычного HTML. JavaScript рисует SVG-линии вокруг настоящих кнопок и полей. Без сборки и npm: ES-модули и один CSS-файл.

## 1. Скачай файлы

```bash
base=https://antoshkin.tech/demos/inkkit
for f in inkkit.js icons.js motion.js \
         vendor/index.js vendor/controls.js vendor/composites.js vendor/prng.js vendor/rough.js vendor/style.css \
         LICENSE.drawably.txt LICENSE.tabler.txt; do
  curl -fsS --create-dirs -o "inkkit/$f" "$base/$f"
done
```

Файлы `LICENSE.*.txt` оставь рядом с кодом: этого требует лицензия MIT.

Модули не работают из `file://`. Запускай через сервер, например `python3 -m http.server`.

## 2. Возьми за основу эту страницу

Она лежит рядом с папкой `inkkit/` и показывает все элементы. Лишнее удали.

```html
<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>inkkit</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pangolin&display=swap">
<link rel="stylesheet" href="inkkit/vendor/style.css">
<style>
  :root {
    --drawably-stroke: #151515;  /* линии */
    --drawably-fill: #151515;    /* заливки и точки */
    --drawably-paper: #fcfcfb;   /* фон и текст на залитой кнопке */
  }
  body { margin: 0; padding: 40px; background: var(--drawably-paper); color: var(--drawably-stroke); font: 18px/1.5 "Pangolin", sans-serif; }
  /* без этого элементы возьмут шрифт Inter */
  .drawably-host, .drawably-button, .drawably-badge, .drawably-kbd { font-family: "Pangolin", sans-serif; }
  main { display: grid; gap: 28px; justify-items: start; }
  .rule { width: 200px; }
  .tip { display: grid; gap: 40px; justify-items: center; }
</style>
<script src="inkkit/motion.js" defer></script>
</head>
<body>
<main>
  <button type="button" id="outline">Контур</button>
  <button type="button" id="solid">Заливка</button>
  <button type="button" id="scribble">Штриховка</button>
  <button type="button" id="danger">Удалить</button>

  <label><span id="checkbox"><input type="checkbox" checked></span> Согласен</label>
  <div>
    <label><span class="radio"><input type="radio" name="tool" checked></span> Перо</label>
    <label><span class="radio"><input type="radio" name="tool"></span> Карандаш</label>
  </div>
  <label><span id="toggle"><input type="checkbox" checked></span> Звук</label>
  <label id="chip"><span><input type="checkbox" checked></span> чернила</label>

  <div id="select"><select aria-label="Инструмент"><option>Перо</option><option>Карандаш</option></select></div>
  <div id="input"><input type="text" placeholder="ваше имя" aria-label="Имя"></div>
  <div id="textarea"><textarea rows="2" placeholder="заметка" aria-label="Заметка"></textarea></div>

  <span id="badge">новое</span>
  <div id="card">Карточка с любым содержимым</div>
  <ul id="list"><li>первый пункт</li><li>второй пункт</li></ul>
  <ol id="steps"><li>выбрать</li><li>скопировать</li></ol>
  <div id="alert"><span data-tag>тсс</span> Идёт запись</div>
  <blockquote id="quote"><span>Меньше, но лучше.</span><footer>Дитер Рамс</footer></blockquote>
  <div><kbd class="key">⌘</kbd> <kbd class="key">Z</kbd></div>
  <div class="tip"><span id="tip">отменить</span><button type="button" id="undo" aria-label="Отменить"></button></div>

  <p><span id="underline">важно</span>, <span id="highlight">запомнить</span>, <span id="circle">проверить</span></p>
  <p><span id="from">отсюда</span> <span style="display:inline-block;width:140px"></span> <span id="to">сюда</span></p>
  <div id="divider" class="rule"></div>

  <div id="tabs"><button type="button">Все</button><button type="button">Мои</button></div>
  <nav id="pager" aria-label="Страницы"><button type="button">1</button><button type="button">2</button></nav>
</main>

<script type="module">
  import { ink } from "./inkkit/inkkit.js";

  // линии строятся по размерам текста, поэтому сначала дождись шрифта
  await document.fonts.load('18px "Pangolin"', "Аяaz");

  ink.button(outline);
  ink.button(solid, { variant: "solid" });
  ink.button(scribble, { variant: "scribble" });
  ink.button(danger, { tone: "danger" });
  ink.icon(danger, "trash");

  ink.checkbox(document.getElementById("checkbox"));
  document.querySelectorAll(".radio").forEach((el) => ink.radio(el));
  ink.toggle(toggle);
  ink.chip(chip);

  ink.select(select);
  ink.input(input);
  ink.textarea(textarea);

  ink.badge(badge);
  ink.card(card);
  ink.list(list);
  ink.steps(steps);
  ink.alert(document.getElementById("alert"));
  ink.quote(quote);
  document.querySelectorAll(".key").forEach((el) => ink.kbd(el));
  ink.icon(undo, "arrow-back-up");
  ink.button(undo);
  ink.tooltip(tip, undo);

  ink.underline(underline);
  ink.highlight(highlight);
  ink.circle(circle);
  ink.arrow(from, to);
  ink.divider(divider);

  const views = ink.tabs(tabs);
  [...tabs.children].forEach((button, i) => button.addEventListener("click", () => views.setActive(i)));
  const pages = ink.pager(pager);
  [...pager.children].forEach((button, i) => button.addEventListener("click", () => pages.setPage(i)));
</script>
</body>
</html>
```

## 3. API

Каждый вызов вида `ink.button(el, options)` возвращает объект:

- `resketch(seed)` рисует заново;
- `destroy()` убирает рисунок;
- у кнопки есть `setState("idle" | "loading" | "success" | "error")`;
- у вкладок `setActive(index)`, у номеров страниц `setPage(index)`.

`ink.arrow(from, to)` и `ink.tooltip(tip, target)` принимают два элемента.

| Опция | Что делает |
| --- | --- |
| `seed` | число; один и тот же seed даёт один и тот же рисунок |
| `roughness` | неровность линии, по умолчанию `1` |
| `boil` | дрожание линии, по умолчанию `0.3`; `0` отключает |
| `stroke`, `fill`, `paper` | цвета одного элемента |
| `width` | толщина линии, по умолчанию `2` |
| `variant` | кнопка: `outline`, `solid`, `scribble`; метка: `outline`, `scribble` |
| `tone` | кнопка: `danger` или `neutral` |
| `state` | начальное состояние кнопки |
| `marker` | список: `dash` или `check` |

Иконки: `ink.icon(el, name, { seed, after })`. Имена: `arrow-back-up`, `arrow-down`, `arrow-forward-up`, `bell`, `bookmark`, `check`, `command`, `copy`, `download`, `heart`, `home`, `mail`, `moon`, `pencil`, `plus`, `refresh`, `search`, `send`, `settings`, `star`, `sun`, `trash`, `user`, `x`.

## 4. Правила

- Рисунок хранится внутри элемента. Не заменяй `textContent` и `innerHTML` у элемента с рисунком: линии пропадут. Меняй текст во вложенном `<span>`.
- Чекбоксу, радиокнопке, тумблеру, выпадающему списку и полям нужна обёртка вокруг `input`, `select` или `textarea`. Функции передавай обёртку.
- `list` и `steps` рисуют только те `<li>`, которые есть в момент вызова.
- Поведение добавляй сам: inkkit рисует, а клики, закрытие уведомления и показ подсказки пишутся обычным JavaScript.
- `motion.js` необязателен. Он плавно шевелит линии, усиливает движение у курсора и выключается при `prefers-reduced-motion`.
