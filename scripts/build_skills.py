#!/usr/bin/env python3
"""Build the public Skills pages (ru + en) from skills/<slug>/SKILL.md and the data below.

Writes: skills/index.html, skills/<slug>/index.html, en/skills/index.html, en/skills/<slug>/index.html
Run:    python3 scripts/build_skills.py
"""
from html import escape
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from skills_ru import RU  # noqa: E402

REPO = "AndrewAntoshkin/skills"
CSS_V = "23"
SITE = "https://antoshkin.tech"

# svg markup is reused from the current page so the header stays identical
_sample = (ROOT / "skills/design-md/index.html").read_text(encoding="utf-8")
ARROW = re.search(r'<a class="back"[^>]*>(<svg.*?</svg>)</a>', _sample, re.S).group(1)
LINK_ICON = re.search(r'<button type="button" class="copy"[^>]*>(.*?)</button>', _sample, re.S).group(1)
NEW_TAB = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>'
COPY_ICON = ('<svg class="i-cp" aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="3"/><path d="M5 15V7a3 3 0 0 1 3-3h8"/></svg>'
             '<svg class="i-ok" aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>')

# group -> slugs (the order here is the order of prev / next)
GROUPS = [
    ("system", ["design-md", "token-map", "component-adoption", "component-docs", "ds-migrate"]),
    ("build", ["ds-variants", "ui-states", "motion", "interaction-spec", "antoshkin-reanimate"]),
    ("review", ["ds-review", "ui-review", "viewport-sweep", "a11y-pass"]),
]
ORDER = [s for _, items in GROUPS for s in items]

UI = {
    "ru": {
        "html": "ru", "prefix": "", "name": "Андрей Антошкин",
        "skip": "К содержимому", "toc": "Оглавление", "home": "На главную", "home_href": "/",
        "back_to": "Назад: Скиллы", "copy": "Скопировать ссылку", "prev": "Назад", "next": "Дальше",
        "lang_label": "English", "lang_attr": "en", "lang_prefix": "/en",
        "title": "Скиллы",
        "desc": "Скиллы для агентов: короткие инструкции, которые делают работу над UI повторяемой.",
        "lead": "Короткие инструкции для AI-агента. Ставишь одной командой, вызываешь по имени, и агент делает рутину по одним и тем же правилам.",
        "install": "Установка",
        "install_all": "Все скиллы сразу:",
        "install_one": "Один скилл: добавь <code>--skill имя</code>. Или положи <code>SKILL.md</code> в папку скиллов агента вручную.",
        "install_page": "Команда для этого скилла. Агент подхватит его сам или по имени: <code>/{slug}</code>.",
        "prompts": "Как вызвать", "related": "Рядом", "file": "Файл",
        "file_lead": "Положи файл в папку скиллов агента, например <code>.cursor/skills/{slug}/SKILL.md</code>. Файл на английском: так его читает агент.",
        "meta": "скилл для агента", "cp": "Скопировать", "cp_done": "Скопировано",
        "h2": {"Steps": "Шаги", "Done when": "Готово, когда", "Each finding has": "Что в каждой находке"},
        "groups": {"system": "Система", "build": "Сборка", "review": "Проверка"},
        "group_lead": {
            "system": "Берут правила из системы и переносят их в код.",
            "build": "Помогают собрать и довести компонент.",
            "review": "Проверяют готовое: экран, изменение, ширины, доступность.",
        },
        "source": "Исходники и лицензия: ",
    },
    "en": {
        "html": "en", "prefix": "/en", "name": "Andrew Antoshkin",
        "skip": "Skip to content", "toc": "Contents", "home": "Home", "home_href": "/en/",
        "back_to": "Back: Skills", "copy": "Copy link", "prev": "Back", "next": "Next",
        "lang_label": "Русский", "lang_attr": "ru", "lang_prefix": "",
        "title": "Skills",
        "desc": "Skills for agents: short instructions that make UI work repeatable.",
        "lead": "Short instructions for an AI agent. Install with one command, call by name, and the agent does the routine by the same rules.",
        "install": "Install",
        "install_all": "All skills at once:",
        "install_one": "One skill: add <code>--skill name</code>. Or put <code>SKILL.md</code> in the agent's skills folder by hand.",
        "install_page": "The command for this skill. The agent picks it up on its own, or call it by name: <code>/{slug}</code>.",
        "prompts": "How to call it", "related": "Related", "file": "File",
        "file_lead": "Put the file in the agent's skills folder, for example <code>.cursor/skills/{slug}/SKILL.md</code>.",
        "meta": "agent skill", "cp": "Copy", "cp_done": "Copied",
        "h2": {},
        "groups": {"system": "System", "build": "Build", "review": "Review"},
        "group_lead": {
            "system": "Take the rules from the system and carry them into code.",
            "build": "Help build a component and finish it.",
            "review": "Check what is built: a screen, a change, widths, accessibility.",
        },
        "source": "Source and license: ",
    },
}

# slug -> lang -> (title, description, list subtitle)
DATA = {
    "design-md": {
        "ru": ("Написать DESIGN.md", "Собирает короткий DESIGN.md, по которому работает агент.", "Собирает DESIGN.md, по которому работает агент"),
        "en": ("Write DESIGN.md", "Builds a short DESIGN.md that agents can follow.", "Builds a short DESIGN.md that agents can follow"),
    },
    "token-map": {
        "ru": ("Убрать хардкод", "Заменяет цвета, отступы и радиусы, прописанные в коде, на токены.", "Заменяет хардкод на токены системы"),
        "en": ("Replace hardcoded values", "Replaces hardcoded colors, spacing, and radii with design tokens.", "Replaces hardcoded colors, spacing, and radii with design tokens"),
    },
    "component-adoption": {
        "ru": ("Найти дубли компонентов", "Находит свои копии компонентов системы и заменяет их компонентами из системы.", "Находит дубли компонентов системы"),
        "en": ("Find duplicate components", "Finds local copies of design-system components and swaps them back.", "Finds local copies of design-system components and swaps them back"),
    },
    "component-docs": {
        "ru": ("Описать компонент", "Описывает компонент по реальному коду и местам использования.", "Описывает компонент по реальному коду"),
        "en": ("Document a component", "Documents a component from its real code and usage.", "Documents a component from its real code and usage"),
    },
    "ds-migrate": {
        "ru": ("Перевести экран на дизайн-систему", "Переводит один экран на компоненты системы, не меняя поведение.", "Переводит экран на компоненты системы"),
        "en": ("Move a screen to the design system", "Moves one screen to design-system components without changing behavior.", "Moves one screen to design-system components without changing behavior"),
    },
    "ds-variants": {
        "ru": ("Сравнить варианты", "Строит три разных варианта одного компонента на реальной странице, чтобы выбрать.", "Три разных варианта компонента на живой странице"),
        "en": ("Compare variants", "Builds three different versions of one component in the real page so you can pick.", "Three different versions of a component in the real page"),
    },
    "ui-states": {
        "ru": ("Проверить все состояния", "Показывает все состояния компонента и ломает их длинным текстом, нулём и 200% зумом.", "Все состояния компонента и стресс-кейсы"),
        "en": ("Check every state", "Renders every state of a component, then breaks it with long text, empty data, and 200% zoom.", "Every state of a component, plus stress cases"),
    },
    "motion": {
        "ru": ("Добавить анимацию", "Добавляет анимацию только там, где она помогает, и учитывает настройку «уменьшить движение».", "Добавляет анимацию только там, где она нужна"),
        "en": ("Add animation", "Adds motion only where it helps, and respects reduced motion.", "Adds motion only where it helps, and respects reduced motion"),
    },
    "interaction-spec": {
        "ru": ("Описать поведение действия", "Фиксирует, что происходит при клике, ошибке и отмене.", "Фиксирует поведение клика, ошибки и отмены"),
        "en": ("Describe an action", "Writes down what happens on click, on error, and on cancel.", "Writes down what happens on click, on error, and on cancel"),
    },
    "antoshkin-reanimate": {
        "ru": ("Перенести анимацию", "Разбирает анимацию с сайта, видео или gif и пересобирает её в стиле сайта, сверяя тайминги по кадрам.", "Клонирует анимацию с сайта или видео и сверяет по кадрам"),
        "en": ("Port an animation", "Takes an animation from a site, video, or gif and rebuilds it in the site's style, checking timing frame by frame.", "Clones a motion from a site or video and checks it frame by frame"),
    },
    "ds-review": {
        "ru": ("Проверить изменение", "Проверяет ветку, PR или незакоммиченные правки на нарушения дизайн-системы.", "Проверяет дифф или PR на нарушения системы"),
        "en": ("Review a change", "Reviews a branch, PR, or uncommitted change for design-system violations it introduced.", "Reviews a diff or PR for design-system violations"),
    },
    "ui-review": {
        "ru": ("Проверить экран", "Проверяет экран на 390 и 1280 px, с клавиатурой и реальными данными.", "Проверяет экран на 390 и 1280 px"),
        "en": ("Review a screen", "Checks a screen at 390 and 1280 px, with keyboard and real data.", "Checks a screen at 390 and 1280 px, with keyboard and real data"),
    },
    "viewport-sweep": {
        "ru": ("Прогнать по ширинам", "Проверяет ключевые маршруты на пяти ширинах и чинит то, что ломается.", "Маршруты на 320–1920 px, с исправлением поломок"),
        "en": ("Sweep widths", "Checks key routes at five widths and fixes what breaks.", "Routes from 320 to 1920 px, with fixes for what breaks"),
    },
    "a11y-pass": {
        "ru": ("Проверить доступность", "Проверяет контраст, фокус, имена и читаемость текста в работающем UI.", "Контраст, фокус и имена в живом UI"),
        "en": ("Check accessibility", "Checks contrast, focus, names, and readable type in the running UI.", "Checks contrast, focus, names, and readable type in the running UI"),
    },
}

PROMPTS = {
    "design-md": {
        "ru": ["/design-md собери DESIGN.md из токенов в src/styles", "/design-md выгрузи систему из Figma и сверь с кодом", "/design-md обнови DESIGN.md после смены палитры"],
        "en": ["/design-md build DESIGN.md from the tokens in src/styles", "/design-md export the system from Figma and compare it with the code", "/design-md update DESIGN.md after the palette change"],
    },
    "token-map": {
        "ru": ["/token-map замени хардкод в Button.tsx", "/token-map проверь файлы, которые я менял сегодня", "/token-map найди цвета без токена в src/pages"],
        "en": ["/token-map replace the hardcoded values in Button.tsx", "/token-map check the files I changed today", "/token-map find colors without a token in src/pages"],
    },
    "component-adoption": {
        "ru": ["/component-adoption найди свои копии Button и Input", "/component-adoption сколько у нас самописных карточек вместо Card", "/component-adoption замени дубли в src/features/billing"],
        "en": ["/component-adoption find local copies of Button and Input", "/component-adoption how many hand-made cards do we have instead of Card", "/component-adoption replace the duplicates in src/features/billing"],
    },
    "component-docs": {
        "ru": ["/component-docs опиши Select по коду и местам использования", "/component-docs обнови описание Modal после правок", "/component-docs найди в Tooltip то, что не описано"],
        "en": ["/component-docs document Select from its code and usage", "/component-docs update the Modal docs after my changes", "/component-docs find what is undocumented in Tooltip"],
    },
    "ds-migrate": {
        "ru": ["/ds-migrate переведи экран профиля на компоненты системы", "/ds-migrate замени самописные табы на Tabs без смены поведения", "/ds-migrate покажи план для страницы заказов, ничего не меняя"],
        "en": ["/ds-migrate move the profile screen to system components", "/ds-migrate replace the custom tabs with Tabs without changing behavior", "/ds-migrate show the plan for the orders page, change nothing"],
    },
    "ds-variants": {
        "ru": ["/ds-variants пустое состояние списка заказов", "/ds-variants карточка тарифа: три разных подхода", "/ds-variants форма входа: одна страница и по шагам"],
        "en": ["/ds-variants the empty state of the orders list", "/ds-variants the plan card: three different approaches", "/ds-variants the sign-in form: one page and in steps"],
    },
    "ui-states": {
        "ru": ["/ui-states покажи все состояния Select", "/ui-states проверь карточку заказа с очень длинным названием", "/ui-states что ломается у таблицы при 0 и 1000 строк"],
        "en": ["/ui-states show every state of Select", "/ui-states check the order card with a very long title", "/ui-states what breaks in the table with 0 and 1000 rows"],
    },
    "motion": {
        "ru": ["/motion добавь появление тоста", "/motion проверь, что анимации в меню учитывают reduced motion", "/motion убери лишнюю анимацию у частых действий"],
        "en": ["/motion add an enter animation to the toast", "/motion check that the menu animations respect reduced motion", "/motion remove the animation from frequent actions"],
    },
    "interaction-spec": {
        "ru": ["/interaction-spec опиши, что происходит при удалении проекта", "/interaction-spec зафиксируй поведение формы при ошибке сети", "/interaction-spec опиши отмену загрузки файла"],
        "en": ["/interaction-spec describe what happens when a project is deleted", "/interaction-spec write down how the form behaves on a network error", "/interaction-spec describe canceling a file upload"],
    },
    "antoshkin-reanimate": {
        "ru": ["/antoshkin-reanimate перенеси hover карточек с https://example.com в блок проектов", "/antoshkin-reanimate склонируй появление героя из этого gif", "/antoshkin-reanimate движение один в один: бегущая строка как в этом видео"],
        "en": ["/antoshkin-reanimate port the card hover from https://example.com into the projects block", "/antoshkin-reanimate clone the hero reveal from this gif", "/antoshkin-reanimate motion exact: the marquee from this video"],
    },
    "ds-review": {
        "ru": ["/ds-review", "/ds-review staged", "/ds-review pr 482"],
        "en": ["/ds-review", "/ds-review staged", "/ds-review pr 482"],
    },
    "ui-review": {
        "ru": ["/ui-review проверь экран настроек", "/ui-review проверь оформление заказа с длинным адресом", "/ui-review пройди форму входа только с клавиатуры"],
        "en": ["/ui-review check the settings screen", "/ui-review check checkout with a long address", "/ui-review go through the sign-in form with the keyboard only"],
    },
    "viewport-sweep": {
        "ru": ["/viewport-sweep", "/viewport-sweep проверь главную и тарифы на телефоне", "/viewport-sweep найди, где текст обрезается на 320 px"],
        "en": ["/viewport-sweep", "/viewport-sweep check the home page and pricing on a phone", "/viewport-sweep find where text gets cut off at 320 px"],
    },
    "a11y-pass": {
        "ru": ["/a11y-pass проверь контраст на главной", "/a11y-pass проверь диалог удаления: фокус и Escape", "/a11y-pass найди кнопки-иконки без имени"],
        "en": ["/a11y-pass check the contrast on the home page", "/a11y-pass check the delete dialog: focus and Escape", "/a11y-pass find icon buttons without a name"],
    },
}

RELATED = {
    "design-md": ["token-map", "component-docs"],
    "token-map": ["ds-review", "component-adoption"],
    "component-adoption": ["ds-migrate", "ds-review"],
    "component-docs": ["design-md"],
    "ds-migrate": ["ui-states", "ds-review"],
    "ds-variants": ["ui-states"],
    "ui-states": ["viewport-sweep", "ui-review"],
    "motion": ["a11y-pass", "interaction-spec"],
    "antoshkin-reanimate": ["motion", "a11y-pass"],
    "interaction-spec": ["ui-states"],
    "ds-review": ["token-map", "ui-review"],
    "ui-review": ["a11y-pass", "viewport-sweep"],
    "viewport-sweep": ["ui-review"],
    "a11y-pass": ["ui-review"],
}


# skills whose SKILL.md is not a short procedure: the page shows hand-written sections instead of the file body
CUSTOM = {
    "antoshkin-reanimate": {
        "ru": [
            ("Как работает", "<ol><li><strong>Запись.</strong> Открывает референс в headless Chromium и пишет кадры, CSS- и WAAPI-анимации и положение элементов на каждом кадре. Источником может быть сайт, видео, gif или Lottie.</li><li><strong>Спек.</strong> Раскладывает движение в таблицу: старт, длительность, стаггер, кривая. Рядом пишет, во что это превращается на сайте.</li><li><strong>Сборка.</strong> Пишет на HTML, CSS и JS, только на токенах: <code>--glass</code>, <code>--mint</code>, <code>--ease</code>. Ветка «уменьшить движение» обязательна.</li><li><strong>Проверка.</strong> Снимает клон той же командой и сравнивает треки. Чинит, пока тайминги не сойдутся в пределах 80&nbsp;мс, обычно за 2–5 кругов.</li></ol>"),
            ("Режимы", "<table><thead><tr><th>Режим</th><th>Совпадает</th><th>Своё</th></tr></thead><tbody><tr><td>в стиле сайта (по умолчанию)</td><td>триггер, порядок, стаггер, тайминги, дистанции</td><td>цвета, шрифт, стекло, кривая <code>--ease</code></td></tr><tr><td>движение один в один</td><td>всё выше плюс кривая референса</td><td>вид</td></tr><tr><td>1:1</td><td>всё, включая пиксели</td><td>ничего</td></tr></tbody></table>"),
            ("Требования", "<p>Нужен Bun 1.1+. Один раз поставь зависимости (около 250 MB: Chromium и ffmpeg), запустив <code>scripts/setup.sh</code> в папке скилла. Артефакты складываются в <code>.reanimate/</code>, добавь её в <code>.gitignore</code>.</p><p>Скилл заточен под дом-стиль antoshkin.tech. Для своего сайта поменяй <code>references/antoshkin-style.md</code>.</p>"),
            ("Источник", "<p>Адаптация <a href=\"https://github.com/NiazMorshed2007/reanimate\" target=\"_blank\" rel=\"noopener\">reanimate</a> Niaz Morshed под лицензией MIT. Скрипты записи и сравнения взяты оттуда без изменений. Моё: дом-стиль, режим «в стиле сайта» и проверка по трекам. Инструкции скилла написаны по-русски.</p>"),
        ],
        "en": [
            ("How it works", "<ol><li><strong>Record.</strong> Opens the reference in headless Chromium and records frames, CSS and WAAPI animations, and where each element is on every frame. The source can be a site, a video, a gif, or a Lottie file.</li><li><strong>Spec.</strong> Breaks the motion into a table: start, duration, stagger, easing. Next to each value it notes what that becomes on the site.</li><li><strong>Build.</strong> Writes plain HTML, CSS, and JS using only tokens: <code>--glass</code>, <code>--mint</code>, <code>--ease</code>. A reduced-motion fallback is required.</li><li><strong>Verify.</strong> Records the clone with the same command and compares the tracks. It keeps fixing until timings match within 80&nbsp;ms, usually in 2 to 5 rounds.</li></ol>"),
            ("Modes", "<table><thead><tr><th>Mode</th><th>Matches</th><th>Stays yours</th></tr></thead><tbody><tr><td>site style (default)</td><td>trigger, order, stagger, timing, distances</td><td>colors, font, glass, the <code>--ease</code> curve</td></tr><tr><td>motion exact</td><td>all of the above plus the reference curve</td><td>the look</td></tr><tr><td>1:1</td><td>everything, down to pixels</td><td>nothing</td></tr></tbody></table>"),
            ("Requirements", "<p>Needs Bun 1.1+. Run <code>scripts/setup.sh</code> in the skill folder once to install the dependencies (about 250 MB: Chromium and ffmpeg). Artifacts go to <code>.reanimate/</code>, so add it to <code>.gitignore</code>.</p><p>The skill is tuned to the antoshkin.tech house style. For your own site, change <code>references/antoshkin-style.md</code>.</p>"),
            ("Credit", "<p>An adaptation of <a href=\"https://github.com/NiazMorshed2007/reanimate\" target=\"_blank\" rel=\"noopener\">reanimate</a> by Niaz Morshed, under the MIT license. The recording and comparison scripts come from it unchanged. My part is the house style, the site style mode, and track-based verification. The skill instructions are written in Russian.</p>"),
        ],
    },
}


# --------------------------------------------------------------------------- markdown -> html (SKILL.md body)

def inline(s: str) -> str:
    s = escape(s, quote=False)
    return re.sub(r"`([^`]+)`", r"<code>\1</code>", s)


def md_sections(md: str, h2: dict):
    body = re.sub(r"^---.*?---\s*", "", md, flags=re.S)
    parts = re.split(r"^## (.+)$", body, flags=re.M)
    out = []
    for i in range(1, len(parts), 2):
        title, lines = parts[i].strip(), parts[i + 1].strip("\n").split("\n")
        html, list_tag, items, n = [], None, [], 0

        def flush():
            nonlocal list_tag, items
            if list_tag:
                html.append(f"<{list_tag}>" + "".join(f"<li>{x}</li>" for x in items) + f"</{list_tag}>")
            list_tag, items = None, []

        while n < len(lines):
            ln = lines[n]
            if ln.startswith("```"):
                code = []
                n += 1
                while n < len(lines) and not lines[n].startswith("```"):
                    code.append(lines[n])
                    n += 1
                block = f"<pre><code>{escape(chr(10).join(code))}</code></pre>"
                if list_tag and items:
                    items[-1] += block
                else:
                    html.append(block)
            elif re.match(r"\d+\.\s", ln):
                if list_tag != "ol":
                    flush()
                    list_tag = "ol"
                items.append(inline(re.sub(r"^\d+\.\s", "", ln)))
            elif ln.startswith("- "):
                if list_tag != "ul":
                    flush()
                    list_tag = "ul"
                items.append(inline(ln[2:]))
            elif ln.startswith("   ") and list_tag and items:
                items[-1] += f"<p>{inline(ln.strip())}</p>"
            elif ln.strip():
                flush()
                html.append(f"<p>{inline(ln)}</p>")
            n += 1
        flush()
        out.append((h2.get(title, title), "".join(html)))
    return out


# --------------------------------------------------------------------------- templates

def cmd(text: str, lang: str, prompt: bool = False) -> str:
    u = UI[lang]
    cls = "cmd p" if prompt else "cmd"
    return (f'<div class="{cls}"><code>{escape(text)}</code>'
            f'<button type="button" class="cp" aria-label="{u["cp"]}" data-done="{u["cp_done"]}" data-label="{u["cp"]}">{COPY_ICON}</button></div>')


def head(lang: str, title: str, desc: str, path: str) -> str:
    u = UI[lang]
    url = f"{SITE}{path}"
    return f"""<!doctype html>
<html lang="{u["html"]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)} — {u["name"]}</title>
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:title" content="{escape(title, quote=True)} — {u["name"]}">
<meta property="og:description" content="{escape(desc, quote=True)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/og/home.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="description" content="{escape(desc, quote=True)}">
<meta name="theme-color" content="#000000">
<link rel="preload" href="/courses/fonts/Inter-Variable-latin-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/page.css?v={CSS_V}">
</head>
"""


def page(lang: str, path: str, title: str, desc: str, body: str, toc: list, back_href: str, back_label: str, other: str, copy: bool) -> str:
    u = UI[lang]
    toc_html = ""
    if len(toc) > 1:
        toc_html = f'<nav class="toc" aria-label="{u["toc"]}"><ol>' + "".join(
            f'<li><a href="#{i}" aria-label="{escape(tt, quote=True)}" data-label="{escape(tt, quote=True)}"><span></span></a></li>' for i, tt in toc) + "</ol></nav>\n"
    copy_btn = f'<button type="button" class="copy" aria-label="{u["copy"]}">{LINK_ICON}</button>' if copy else ""
    return (head(lang, title, desc, path) + f"""<body>
<a class="skip" href="#main">{u["skip"]}</a>
<header class="pg-top"><a class="back" href="{back_href}" aria-label="{escape(back_label, quote=True)}">{ARROW}</a><a class="lang" href="{other}" lang="{u["lang_attr"]}">{u["lang_label"]}</a>{copy_btn}</header>
<main id="main" class="pg">
{body}
</main>
{toc_html}<script src="/page.js?v={CSS_V}"></script>
</body>
</html>
""")


def build_index(lang: str):
    u = UI[lang]
    pre = u["prefix"]
    out = []
    toc = [("install", u["install"])]
    out.append(f'<article>\n<header class="art-h">\n<h1>{u["title"]}</h1>\n<p class="lead">{u["lead"]}</p>\n</header>')
    out.append(f'<section id="install"><h2>{u["install"]}</h2>\n<p>{u["install_all"]}</p>\n{cmd(f"npx skills add {REPO}", lang)}\n<p>{u["install_one"]}</p>\n</section>')
    for g, slugs in GROUPS:
        toc.append((g, u["groups"][g]))
        rows = "\n".join(
            f'<li><a class="w" href="{pre}/skills/{s}/">{s}</a><span class="sub">{escape(DATA[s][lang][2])}</span></li>' for s in slugs)
        out.append(f'<section id="{g}"><h2>{u["groups"][g]}</h2>\n<p>{u["group_lead"][g]}</p>\n<ul class="rows">\n{rows}\n</ul>\n</section>')
    out.append(f'<section id="source"><p>{u["source"]}<a href="https://github.com/{REPO}" target="_blank" rel="noopener" class="ext">github.com/{REPO}{NEW_TAB}</a></p></section>')
    out.append("</article>")
    path = f"{pre}/skills/"
    other = f'{u["lang_prefix"]}/skills/'
    html = page(lang, path, u["title"], u["desc"], "\n".join(out), toc, u["home_href"], u["home"], other, False)
    target = ROOT / (f"{pre[1:]}/skills/index.html" if pre else "skills/index.html")
    target.write_text(html, encoding="utf-8")


def build_item(lang: str, slug: str):
    u = UI[lang]
    pre = u["prefix"]
    title, desc, _ = DATA[slug][lang]
    raw = (ROOT / "skills" / slug / "SKILL.md").read_text(encoding="utf-8")
    sections = []  # (id, title, html)
    sections.append(("install", u["install"],
                     f'<p>{u["install_page"].format(slug=slug)}</p>\n{cmd(f"npx skills add {REPO} --skill {slug}", lang)}'))
    sections.append(("prompts", u["prompts"], "\n".join(cmd(p, lang, True) for p in PROMPTS[slug][lang])))
    if slug in CUSTOM:
        parts = CUSTOM[slug][lang]
    else:
        parts = md_sections(RU[slug] if lang == "ru" else raw, u["h2"])
    for st, sh in parts:
        sections.append((f"s{len(sections) - 1}", st, sh))
    rel = "".join(
        f'<li><a href="{pre}/skills/{r}/">{r}</a> <span class="rsub">{escape(DATA[r][lang][2])}</span></li>' for r in RELATED[slug])
    sections.append(("related", u["related"], f'<ul class="rel">{rel}</ul>'))
    lead = u["file_lead"].format(slug=slug)
    if slug in CUSTOM and lang == "ru":
        lead = lead.replace(" Файл на английском: так его читает агент.", "")
    sections.append(("file", u["file"], f'<p>{lead}</p><pre><code>{escape(raw.strip())}</code></pre>'))

    i = ORDER.index(slug)
    prv = ORDER[i - 1] if i > 0 else None
    nxt = ORDER[i + 1] if i < len(ORDER) - 1 else None
    nav = ('<footer class="next">'
           + (f'<div class="prev"><span>{u["prev"]}</span><a href="{pre}/skills/{prv}/">{escape(DATA[prv][lang][0])}</a></div>' if prv else "<div></div>")
           + (f'<div class="fwd"><span>{u["next"]}</span><a href="{pre}/skills/{nxt}/">{escape(DATA[nxt][lang][0])}</a></div>' if nxt else "<div></div>")
           + "</footer>")
    secs = "\n".join(f'<section id="{sid}"><h2>{escape(st)}</h2>\n{sh}\n</section>' for sid, st, sh in sections)
    body = (f'<article>\n<header class="art-h">\n<h1>{escape(title)}</h1>\n'
            f'<p class="meta"><span class="mono">{slug}</span> · {u["meta"]}</p>\n'
            f'<p class="lead">{escape(desc, quote=False)}</p>\n'
            f'<p class="links"><a href="/skills/{slug}/SKILL.md">SKILL.md{NEW_TAB}</a></p>\n</header>\n'
            f'{secs}\n</article>\n{nav}')
    path = f"{pre}/skills/{slug}/"
    other = f'{u["lang_prefix"]}/skills/{slug}/'
    html = page(lang, path, title, desc, body, [(sid, st) for sid, st, _ in sections], f"{pre}/skills/", u["back_to"], other, True)
    target = ROOT / (f"{pre[1:]}/skills/{slug}/index.html" if pre else f"skills/{slug}/index.html")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(html, encoding="utf-8")


if __name__ == "__main__":
    for slug in ORDER:
        assert (ROOT / "skills" / slug / "SKILL.md").exists(), slug
        assert slug in DATA and slug in PROMPTS and slug in RELATED and (slug in RU or slug in CUSTOM), slug
    for lang in ("ru", "en"):
        build_index(lang)
        for slug in ORDER:
            build_item(lang, slug)
    print("ok", len(ORDER), "skills")
