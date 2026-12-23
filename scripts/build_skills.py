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
CSS_V = "26"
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
    ("system", ["token-map", "ds-migrate", "design-md"]),
    ("review", ["ds-review", "ui-review"]),
]
ORDER = [s for _, items in GROUPS for s in items]

UI = {
    "ru": {
        "html": "ru", "prefix": "", "name": "Андрей Антошкин",
        "skip": "К содержимому", "toc": "Оглавление", "home": "На главную", "home_href": "/",
        "back_to": "Назад: Скиллы", "copy": "Скопировать ссылку", "prev": "Назад", "next": "Дальше",
        "lang_label": "English", "lang_attr": "en", "lang_prefix": "/en",
        "title": "Скиллы",
        "desc": "Скиллы для агентов: токены без изменения вида, ревью диффа и экрана, миграция на компоненты системы.",
        "lead": "Пять скиллов для работы внутри готовой дизайн-системы. Общие советы сильная модель знает и так, поэтому здесь скрипты, которые измеряют, и правила о том, чего не менять.",
        "install": "Установка",
        "install_all": "Все скиллы сразу:",
        "install_one": "Один скилл: добавь <code>--skill имя</code>. В Claude Code: <code>/plugin marketplace add AndrewAntoshkin/skills</code>, затем <code>/plugin install design-system-skills@antoshkin-ds-skills</code>.",
        "install_page": "Команда для этого скилла. Агент подхватит его сам или по имени: <code>/{slug}</code>.",
        "prompts": "Как вызвать", "related": "Рядом", "file": "Файл",
        "file_lead": "Это только <code>SKILL.md</code>. Скрипты лежат рядом в репозитории, поэтому ставь командой выше или копируй всю папку <code>skills/{slug}</code>. Файл на английском: так его читает агент.",
        "meta": "скилл для агента", "cp": "Скопировать", "cp_done": "Скопировано",
        "h2": {"Steps": "Шаги", "Done when": "Готово, когда", "Each finding has": "Что в каждой находке"},
        "groups": {"system": "Система", "review": "Проверка"},
        "group_lead": {
            "system": "Берут правила из системы и переносят их в код.",
            "review": "Проверяют готовое: изменение в коде и работающий экран.",
        },
        "source": "Исходники и лицензия: ",
    },
    "en": {
        "html": "en", "prefix": "/en", "name": "Andrew Antoshkin",
        "skip": "Skip to content", "toc": "Contents", "home": "Home", "home_href": "/en/",
        "back_to": "Back: Skills", "copy": "Copy link", "prev": "Back", "next": "Next",
        "lang_label": "Русский", "lang_attr": "ru", "lang_prefix": "",
        "title": "Skills",
        "desc": "Agent skills for design systems: tokens without visual changes, diff and screen review, component migration.",
        "lead": "Five skills for working inside an existing design system. A strong model already knows the general advice, so these carry scripts that measure and rules about what not to change.",
        "install": "Install",
        "install_all": "All skills at once:",
        "install_one": "One skill: add <code>--skill name</code>. In Claude Code: <code>/plugin marketplace add AndrewAntoshkin/skills</code>, then <code>/plugin install design-system-skills@antoshkin-ds-skills</code>.",
        "install_page": "The command for this skill. The agent picks it up on its own, or call it by name: <code>/{slug}</code>.",
        "prompts": "How to call it", "related": "Related", "file": "File",
        "file_lead": "This is <code>SKILL.md</code> only. Its scripts live next to it in the repo, so use the command above or copy the whole <code>skills/{slug}</code> folder.",
        "meta": "agent skill", "cp": "Copy", "cp_done": "Copied",
        "h2": {},
        "groups": {"system": "System", "review": "Review"},
        "group_lead": {
            "system": "Take the rules from the system and carry them into code.",
            "review": "Check what is built: a change in code and a running screen.",
        },
        "source": "Source and license: ",
    },
}

# slug -> lang -> (title, description, list subtitle)
DATA = {
    "token-map": {
        "ru": ("Убрать хардкод", "Заменяет прописанные в коде цвета, отступы и радиусы на токены, не меняя вид, и доказывает это сравнением стилей до и после.", "Токены вместо хардкода, вид не меняется"),
        "en": ("Replace hardcoded values", "Replaces hardcoded colors, spacing, and radii with tokens without changing the look, and proves it with a before and after style diff.", "Tokens instead of hardcoded values, same look"),
    },
    "ds-migrate": {
        "ru": ("Перейти на компоненты системы", "Заменяет самописные кнопки, поля и диалоги компонентами системы и сначала сравнивает, чем они отличаются в поведении.", "Самописные компоненты в системные без поломок"),
        "en": ("Migrate to system components", "Replaces hand-rolled buttons, inputs, and dialogs with system components, comparing how they behave first.", "Local components to system ones without breakage"),
    },
    "design-md": {
        "ru": ("Написать DESIGN.md", "Пишет короткий DESIGN.md с точными токенами и пропсами из кода и проверяет названные токены по файлу.", "DESIGN.md из кода, с проверкой токенов"),
        "en": ("Write DESIGN.md", "Writes a short DESIGN.md with exact tokens and props from source, and checks the tokens it names.", "DESIGN.md from source, tokens checked"),
    },
    "ds-review": {
        "ru": ("Проверить изменение", "Проверяет только то, что принесли ветка, PR или незакоммиченные правки, и даёт вердикт: мержить или чинить.", "Ревью диффа по дизайн-системе"),
        "en": ("Review a change", "Reviews only what a branch, PR, or uncommitted change introduced, with a ship or fix verdict.", "Design-system review of a diff"),
    },
    "ui-review": {
        "ru": ("Проверить экран", "Измеряет на пяти ширинах переполнение, контраст, имена, размер целей и фокус, потом проходит действия и состояния.", "Измерения на 320–1920 px и проход по сценариям"),
        "en": ("Review a screen", "Measures overflow, contrast, names, target size, and focus at five widths, then exercises actions and states.", "Measured at 320 to 1920 px, then used"),
    },
}

PROMPTS = {
    "token-map": {
        "ru": ["/token-map замени хардкод на странице заказов", "/token-map убери hex-цвета из src/features/billing", "/token-map подготовь настройки к тёмной теме"],
        "en": ["/token-map replace the hardcoded values on the orders page", "/token-map remove the hex colors from src/features/billing", "/token-map get the settings screen ready for dark mode"],
    },
    "ds-migrate": {
        "ru": ["/ds-migrate замени наш самописный Dropdown на компонент из системы", "/ds-migrate сколько у нас своих карточек вместо Card", "/ds-migrate покажи план для страницы заказов, ничего не меняя"],
        "en": ["/ds-migrate replace our custom dropdown with the system one", "/ds-migrate how many hand-made cards do we have instead of Card", "/ds-migrate show the plan for the orders page, change nothing"],
    },
    "design-md": {
        "ru": ["/design-md собери DESIGN.md из токенов и компонентов", "/design-md агенты выдумывают варианты кнопок, исправь правилами", "/design-md обнови DESIGN.md после смены палитры"],
        "en": ["/design-md build DESIGN.md from our tokens and components", "/design-md agents keep inventing button variants, fix it with rules", "/design-md update DESIGN.md after the palette change"],
    },
    "ds-review": {
        "ru": ["/ds-review", "/ds-review проверь незакоммиченные правки", "/ds-review pr 482"],
        "en": ["/ds-review", "/ds-review check my uncommitted changes", "/ds-review pr 482"],
    },
    "ui-review": {
        "ru": ["/ui-review проверь экран настроек перед релизом", "/ui-review страница разъезжается на телефоне", "/ui-review проверь доступность формы входа"],
        "en": ["/ui-review check the settings screen before release", "/ui-review the page breaks on my phone", "/ui-review check the sign-in form for accessibility"],
    },
}

RELATED = {
    "token-map": ["ds-review", "ds-migrate"],
    "ds-migrate": ["token-map", "ds-review"],
    "design-md": ["token-map", "ds-review"],
    "ds-review": ["token-map", "ui-review"],
    "ui-review": ["ds-review"],
}

# skills whose page shows hand-written sections instead of the file body
CUSTOM = {}


# --------------------------------------------------------------------------- markdown -> html (SKILL.md body)

def inline(s: str) -> str:
    s = escape(s, quote=False)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    return re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", r'<a href="\2" target="_blank" rel="noopener">\1</a>', s)


def table(rows: list) -> str:
    cells = [[inline(c.strip().replace("\\|", "|")) for c in re.split(r"(?<!\\)\|", r.strip()[1:-1])] for r in rows]
    head = "".join(f"<th>{c}</th>" for c in cells[0])
    body = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in row) + "</tr>" for row in cells[2:])
    return f'<div style="overflow-x:auto"><table><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table></div>'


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
            if ln.startswith("|"):
                flush()
                rows = []
                while n < len(lines) and lines[n].startswith("|"):
                    rows.append(lines[n])
                    n += 1
                html.append(table(rows))
                continue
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
        folder = f"https://github.com/{REPO}/blob/main/skills/{slug}/references/"
        parts = md_sections((RU[slug] if lang == "ru" else raw).replace("](references/", f"]({folder}"), u["h2"])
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
