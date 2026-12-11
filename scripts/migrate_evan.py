#!/usr/bin/env python3
"""One-shot migration of the whole site to the light, single-column "index" design.

Reads the pre-migration pages from git (BASE), rewrites the page chrome (top link,
footer, scripts), regenerates the home, projects, writing, contact and UI Lab pages,
and leaves article, case and skill bodies as they are (style.css restyles them).
"""
from __future__ import annotations

import html as H
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RU_COPY = json.loads((ROOT / "content/portfolio.ru.json").read_text(encoding="utf8"))
BASE = "d3d7f21"
CSS_V = "64"
JS_V = "7"

SVG_RE = re.compile(r"<svg.*?</svg>", re.S)


def orig(path: str) -> str:
    return subprocess.run(["git", "show", f"{BASE}:{path}"], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def strip_tags(s: str) -> str:
    return H.unescape(re.sub(r"<[^>]+>", "", s)).strip()


def esc(s: str) -> str:
    return H.escape(s, quote=True)


# ───────────────────────── site strings ─────────────────────────
S = {
    "ru": {
        "home_label": "Главная", "nav_label": "Навигация", "toc": "Содержание",
        "nav": [("projects", "Проекты"), ("writing", "Статьи"), ("approach", "Подход"), ("collab", "Связь"), ("ui-lab", "UI Lab")],
        "theme": "Сменить тему", "other_lang": "English", "other_code": "en", "skip": "К содержимому",
        "name": "Андрей Антошкин", "role_pre": "Я —", "role_hint": "Сменить роль",
        "role_defs": [
            ("design engineer",
             "Проектирую интерфейсы и проверяю в коде то, чего не видно на макете: как открывается окно, куда переходит фокус, что происходит при ошибке.",
             'Сейчас веду дизайн-систему в <a href="#experience">Яндекс HR Tech</a>. До этого работал над <a href="/pulse-ui">Pulse UI</a> в Сбере и проектировал сервис для инвесторов в <a href="/open-social">«Открытие Брокер»</a>.'),
            ("дизайнер дизайн-систем",
             "Делаю компоненты, которыми дизайнеры пользуются в Figma, а разработчики — в коде. Слежу, чтобы в обеих версиях совпадали размеры, состояния и поведение.",
             'В Сбере я руководил работой над <a href="{pre}/pulse-ui">Pulse UI</a>. Вместе с продуктовыми командами мы перевели интерфейсы «Пульса» на общие цветовые токены.'),
            ("автор инструментов для агентов",
             "Когда агент собирает экран, он может написать кнопку заново, хотя в проекте уже есть подходящая. Я делаю инструменты, которые помогают это заметить.",
             '<a href="{pre}/figma-to-design-md">figma-to-design-md</a> описывает библиотеку Figma в Markdown, <a href="{pre}/ds-lint">ds-lint</a> находит цвета и отступы, заданные вручную, а <a href="{pre}/ds-eval">ds-eval</a> проверяет, использованы ли нужные компоненты.'),
        ],
        "social": "Контакты", "all": "Все",
        "sec": {"cases": "Кейсы", "tools": "Инструменты", "writing": "Статьи", "exp": "Опыт", "practice": "Чем занимаюсь", "faq": "Частые вопросы"},
        "subs": {
            "pulse-ui": "дизайн-система HR-платформы в Сбере",
            "open-social": "социальная сеть для инвесторов",
            "intent-os": "прототип рабочего пространства для одной задачи",
            "ds-eval": "бенчмарк: берёт ли агент компоненты системы",
            "ui-lab": "живые эксперименты с интерфейсом",
            "agent-ui": "компоненты для чатов и агентов",
            "figma-to-design-md": "переменные Figma в markdown для агента",
            "ds-lint": "поиск цветов и отступов, заданных вручную",
            "ds-coverage": "какие компоненты системы используются в коде",
        },
        "projects_sub": "Как мы развивали дизайн-систему в Сбере, как я проектировал сервис для инвесторов и какие инструменты пишу для работы с интерфейсами.",
        "writing_sub": "Пишу о работе дизайнера: как описать компонент, проверить реализацию и решить, какую часть задачи поручить агенту.",
        "lab_sub": "Интерактивные примеры кнопок, меню, жестов и анимации. Выберите пример, попробуйте его в действии и измените настройки.",
        "contact_labels": {"mailto": "Почта", "github": "GitHub", "t.me": "Telegram", "setka": "Сетка"},
        "place": "Локация", "min": "мин",
    },
    "en": {
        "home_label": "Index", "nav_label": "Navigation", "toc": "On this page",
        "nav": [("projects", "Projects"), ("writing", "Writing"), ("approach", "Approach"), ("collab", "Contact"), ("ui-lab", "UI Lab")],
        "theme": "Toggle theme", "other_lang": "Русский", "other_code": "ru", "skip": "Skip to content",
        "name": "Andrew Antoshkin", "role_pre": "is a", "role_hint": "Switch role",
        "role_defs": [
            ("design engineer",
             "I design design systems and interfaces for AI agents, and build the tools that check the result.",
             'Now lead designer of the design system at <a href="#experience">Yandex HR Tech</a>. Before that I built design systems and products at <a href="#experience">Sber</a>, <a href="#experience">Otkritie Broker</a> and <a href="#experience">MTS</a>.'),
            ("design system designer",
             "I run a design system from tokens to documentation, so the Figma file and the code in the repo stay the same thing.",
             'Now at <a href="#experience">Yandex HR Tech</a>. Before that I built <a href="{pre}/pulse-ui">Pulse UI</a> at Sber: shared tokens, contributions from product teams and a quality gate. Adoption reached 60% and CSI 81%.'),
            ("builder of agent tooling",
             "I build utilities that check whether an agent uses the design system's components or draws its own.",
             '<a href="{pre}/ds-eval">ds-eval</a> compares an agent\'s output with the system, <a href="{pre}/ds-lint">ds-lint</a> finds hardcoded colors and spacing, and <a href="{pre}/figma-to-design-md">figma-to-design-md</a> hands Figma variables to an agent as markdown.'),
        ],
        "social": "Contacts", "all": "All",
        "sec": {"cases": "Case studies", "tools": "Tools", "writing": "Writing", "exp": "Experience", "practice": "What I do", "faq": "Most asked questions"},
        "subs": {
            "pulse-ui": "design system for Sber's HR platform",
            "open-social": "a social network for investors",
            "intent-os": "an operating system built from intent",
            "ds-eval": "a benchmark: does the agent use the system",
            "ui-lab": "live interface experiments",
            "agent-ui": "components for chat and agent UIs",
            "figma-to-design-md": "Figma variables as markdown for agents",
            "ds-lint": "finds hardcoded colors, spacing, fonts",
            "ds-coverage": "which system components the code uses",
        },
        "projects_sub": "Case studies, tools, utilities, and skills: everything I design and build between design, code, and AI.",
        "writing_sub": "Essays and practical notes on design systems, process, and working with AI agents.",
        "lab_sub": "Live interface experiments. Pick one on the left, then play with it and tweak the settings on the right.",
        "contact_labels": {"mailto": "Email", "github": "GitHub", "t.me": "Telegram", "setka": "Setka"},
        "place": "Location", "min": "min",
    },
}

ROLE_ICON = [
    '<rect class="f" x="6" y="10" width="42" height="32" rx="5"/><path d="M6 19h42"/><path d="M22 26l-5 5 5 5M32 26l5 5-5 5"/>'
    '<path class="f" d="M38 36v15l4-3.5 3.5 7.5 3.2-1.5-3.5-7.2H52Z"/>',
    '<path class="f" d="M29 33 52 44 29 55 6 44Z"/><path class="f" d="M29 21 52 32 29 43 6 32Z"/><path class="f" d="M29 9 52 20 29 31 6 20Z"/>',
    '<path class="f" d="M29 6 51 17v24L29 52 7 41V17Z"/><path d="M7 17l22 11 22-11M29 28v24"/>'
    '<g transform="translate(7 17) skewY(26.565)"><path d="M5 9l5 4-5 4M13 18h6"/></g>',
]
ICON = {
    "swap": '<svg class="role-sw" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h9.5M10 3.5 12.5 6 10 8.5M13 10H3.5M6 7.5 3.5 10 6 12.5"/></svg>',
    "github": '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
    "tg": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 4 3 11l7 2.5L12.5 21 21 4Z"/><path d="m10 13.5 5-4.5"/></svg>',
    "mail": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7.5 8.5 6 8.5-6"/></svg>',
    "back": '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3 2.5 6.5 6 10"/><path d="M2.5 6.5H10a3.5 3.5 0 0 1 0 7H8"/></svg>',
    "theme": '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/></svg>',
}

THEME_SCRIPT = "<script>try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>"


# ───────────────────────── helpers ─────────────────────────
def lang_of(rel: str) -> str:
    return "en" if rel.startswith("en/") or rel.endswith("-en.html") or rel == "en.html" else "ru"


def prefix(lang: str) -> str:
    return "/en" if lang == "en" else ""


def link(lang: str, slug: str) -> str:
    if slug == "home":
        return "/en" if lang == "en" else "/"
    return f"{prefix(lang)}/{slug}"


WIRE = ("design-system-ai-starter", "spektr")


def other_lang_href(rel: str, lang: str, old: str) -> str:
    stem = re.sub(r"-en\.html$|\.html$", "", rel)
    if stem in WIRE:
        return f"/{stem}" if lang == "en" else f"/{stem}-en"
    m = re.search(r'<a class="lang" href="([^"]+)"', old)
    if m:
        return m.group(1)
    path = "/" + re.sub(r"(/index)?\.html$", "", rel)
    path = re.sub(r"-en$", "", path)
    if lang == "ru":
        return "/en" if path in ("/", "/index") else "/en" + path
    return "/" if path in ("/en", "/en/index") else re.sub(r"^/en", "", path)


def footer(lang: str, rel: str, other_href: str, lab: bool = False) -> str:
    t = S[lang]
    nav = "".join(f'<a href="{link(lang, slug)}">{label}</a>' for slug, label in t["nav"])
    nav += '<a href="https://github.com/AndrewAntoshkin" target="_blank" rel="noopener">GitHub</a>'
    nav += '<a href="https://t.me/andrewaitken" target="_blank" rel="noopener">Telegram</a>'
    cls = "lang lab-language" if lab else "lang"
    return (
        '<footer class="foot">\n'
        f'  <nav class="foot-nav" aria-label="{t["nav_label"]}">{nav}</nav>\n'
        '  <div class="foot-bar">\n'
        '    <time data-clock></time>\n'
        '    <div class="foot-r">'
        f'<a class="{cls}" href="{other_href}" lang="{t["other_code"]}">{t["other_lang"]}</a>'
        '<a href="/llm.md" target="_blank" rel="noopener" aria-label="Machine-readable profile">llm.md</a>'
        f'<button class="theme" type="button" aria-label="{t["theme"]}">{ICON["theme"]}</button></div>\n'
        '  </div>\n'
        '</footer>'
    )


def top(lang: str, with_home: bool = True) -> str:
    if not with_home:
        return ""
    t = S[lang]
    return f'<header class="top"><a class="top-home" href="{link(lang, "home")}" aria-label="{t["home_label"]}">{ICON["back"]}<span>{t["home_label"]}</span></a></header>\n'


def clean_attrs(s: str) -> str:
    s = re.sub(r'\sdata-split(?=[\s>])', "", s)
    s = re.sub(r'\sdata-r(?=[\s>])', "", s)
    s = re.sub(r'\sstyle="--d:[^"]*"', "", s)
    return s


# ───────────────────────── data parsing ─────────────────────────
def parse_cards(chunk: str) -> list[dict]:
    out = []
    for m in re.finditer(r'<a class="(?:pcard|jrow)"[^>]*?href="([^"]+)".*?</a>', chunk, re.S):
        t = m.group(0)
        name = re.search(r'class="plogo">(.*?)</span>', t, re.S) or re.search(r'class="jtitle">(.*?)</div>', t, re.S)
        tag = re.search(r'<span class="tag">(.*?)</span>', t, re.S)
        desc = re.search(r"<p>(.*?)</p>", t, re.S)
        bg = re.search(r'class="bg" style="background-image:([^"]+)"', t)
        out.append({
            "href": m.group(1),
            "name": name.group(1).strip() if name else "",
            "tag": strip_tags(tag.group(1)) if tag else "",
            "desc": desc.group(1).strip() if desc else "",
            "bg": bg.group(1) if bg else "",
        })
    return out


def parse_projects(src: str) -> tuple[list[tuple[str, str, str, list[dict]]], str]:
    tabs = re.findall(r'data-tab="(\w+)">(.*?)<sup', src)
    panels = {}
    for m in re.finditer(r'<section class="tab-panel"[^>]*?id="panel-(\w+)"[^>]*>(.*?)</section>', src, re.S):
        panels[m.group(1)] = parse_cards(m.group(2))
    sub = re.search(r'<p class="sub"[^>]*>(.*?)</p>', src, re.S)
    sections = [(k, strip_tags(lbl), "", panels.get(k, [])) for k, lbl in tabs]
    return sections, strip_tags(sub.group(1)) if sub else ""


def parse_writing(src: str) -> tuple[list[tuple[str, list[dict]]], str]:
    sections = []
    for m in re.finditer(r'<section class="stack">(.*?)</section>', src, re.S):
        body = m.group(1)
        if 'class="prod"' in body:
            continue
        title = strip_tags(re.search(r"<h2>(.*?)</h2>", body, re.S).group(1))
        items = []
        for a in re.finditer(r'<a class="jrow"[^>]*?href="([^"]+)".*?</a>', body, re.S):
            t = a.group(0)
            spans = re.findall(r"<span>([^<]*)</span>", t.split('class="jmeta"')[1]) if 'class="jmeta"' in t else []
            items.append({
                "href": a.group(1),
                "name": re.search(r'class="jtitle">(.*?)</div>', t, re.S).group(1).strip(),
                "desc": (re.search(r"<p>(.*?)</p>", t, re.S) or [None, ""])[1].strip() if re.search(r"<p>", t) else "",
                "date": spans[0] if spans else "",
                "read": spans[1] if len(spans) > 1 else "",
            })
        sections.append((title, items))
    sub = re.search(r'<p class="sub"[^>]*>(.*?)</p>', src, re.S)
    return sections, strip_tags(sub.group(1)) if sub else ""


def parse_home(src: str) -> dict:
    d: dict = {}
    d["services"] = [
        (strip_tags(h), p.strip())
        for h, p in re.findall(r'<div class="svc-in">.*?<h3>(.*?)</h3><p>(.*?)</p>', src, re.S)
    ]
    exp = []
    for m in re.finditer(r'<div class="vcard">(.*?)</div></div>(?=<div data-r|</div></section>)', src, re.S):
        v = m.group(1)
        img = re.search(r'<img src="([^"]+)"', v).group(1)
        name = strip_tags(re.search(r'class="vname">(.*?)</div>', v, re.S).group(1))
        handle = strip_tags(re.search(r'class="vhandle">(.*?)</div>', v, re.S).group(1))
        desc = re.search(r"<p>(.*?)</p>", v, re.S).group(1).strip()
        role, _, when = handle.rpartition(" · ")
        exp.append({"img": img, "name": name, "role": role, "when": when, "desc": desc})
    d["exp"] = exp
    d["faq"] = [
        (strip_tags(q), a.strip())
        for q, a in re.findall(r'<div class="qa".*?<button[^>]*><span>(.*?)</span>.*?<div class="ans"><div><p>(.*?)</p>', src, re.S)
    ]
    d["articles"] = []
    for a in re.finditer(r'<a class="jrow"[^>]*?href="([^"]+)".*?</a>', src, re.S):
        t = a.group(0)
        spans = re.findall(r"<span>([^<]*)</span>", t)
        d["articles"].append({"href": a.group(1), "name": re.search(r'class="jtitle">(.*?)</div>', t, re.S).group(1).strip(), "date": spans[0] if spans else ""})
    return d


def article_copy(entry):
    """Keep the Russian indexes in sync with the published article source."""
    slug = entry["href"].strip("/")
    meta = json.loads((ROOT / "content/articles" / f"{slug}.json").read_text(encoding="utf8"))
    return {**entry, "name": meta["h1"], "desc": meta["tldr"]}


def project_description(card, lang):
    if lang == "ru":
        return RU_COPY["projects"][card["href"].strip("/")]
    return lab_count(card)


# ───────────────────────── page builders ─────────────────────────
def row(href: str, name: str, sub: str, end: str, peek: tuple[str, str] | None = None) -> str:
    attrs = f' data-peek="{esc(peek[0])}" data-cap="{esc(peek[1])}"' if peek else ""
    sub_html = f'<span class="comma">, </span><span class="sub">{sub}</span>' if sub else ""
    end_html = f'<span class="end">{end}</span>' if end else ""
    return f'<a class="row" href="{href}"{attrs}><span class="row-main"><b>{name}</b>{sub_html}</span>{end_html}</a>'


def sec(title: str, body: str, more: tuple[str, str] | None = None, sid: str = "") -> str:
    more_html = f'<a href="{more[0]}">{more[1]}</a>' if more else ""
    ident = f' id="{sid}"' if sid else ""
    return f'  <section class="sec"{ident}><div class="sec-h"><h2>{title}</h2>{more_html}</div>\n    {body}\n  </section>\n'


def build_home(lang: str, rel: str) -> str:
    t = S[lang]
    src_rel = {"ru": "index.html", "en": "en.html"}[lang]
    src = orig(src_rel)
    data = parse_home(src)
    if lang == "ru":
        data.update(services=RU_COPY["services"], faq=RU_COPY["faq"])
        for entry in data["exp"]:
            entry["desc"] = RU_COPY["experience"][entry["name"]]
        data["articles"] = [article_copy(a) for a in data["articles"]]
    proj_src, _ = parse_projects(orig("projects.html" if lang == "ru" else "projects-en.html"))
    plist = {k: cards for k, _, _, cards in proj_src}
    pre = prefix(lang)

    def project_row(c: dict, tools: bool = False) -> str:
        slug = c["href"].rstrip("/").split("/")[-1]
        bg = c["bg"]
        peek = (f"url(/img/peek/{slug}.jpg)", strip_tags(project_description(c, lang)))
        end = {"pulse-ui": "Adoption 60%"}.get(slug) or esc(c["tag"])
        return row(c["href"], strip_tags(c["name"]), t["subs"].get(slug, ""), end, peek)

    cases = '<div class="rows">' + "".join(project_row(c) for c in plist["cases"]) + "</div>"
    tools = '<div class="rows">' + "".join(project_row(c, True) for c in plist["tools"]) + "</div>"
    arts = '<div class="rows">' + "".join(row(a["href"], a["name"], "", a["date"], (f'url(/img/peek/{a["href"].strip("/")}.jpg)', a["date"])) for a in data["articles"]) + "</div>"
    exp = '<div class="items items-plain">' + "".join(
        f'<div class="item"><span class="item-ico"><img src="{e["img"]}" alt=""></span><div class="item-body">'
        f'<div class="item-top"><b>{e["name"]}</b><span class="end">{e["when"]}</span></div>'
        f'<p class="item-desc"><span>{e["role"]}.</span> {e["desc"]}</p></div></div>'
        for e in data["exp"]
    ) + "</div>"
    practice = '<div class="items items-plain">' + "".join(
        f'<div class="item"><span class="item-n">{i + 1:02d}</span><div class="item-body"><div class="item-top"><b>{h}</b></div><p class="item-desc">{p}</p></div></div>'
        for i, (h, p) in enumerate(data["services"])
    ) + "</div>"
    faq = '<div class="faq">' + "".join(
        f'<details><summary><b>{esc(q)}</b><i aria-hidden="true"></i></summary><p>{a}</p></details>' for q, a in data["faq"]
    ) + "</div>"

    social = (
        f'<nav class="social" aria-label="{t["social"]}">'
        f'<a href="https://t.me/andrewaitken" target="_blank" rel="noopener" aria-label="Telegram">{ICON["tg"]}</a>'
        f'<a href="https://github.com/AndrewAntoshkin" target="_blank" rel="noopener" aria-label="GitHub">{ICON["github"]}</a>'
        f'<a href="mailto:andrew.antoshkin@gmail.com" aria-label="Email">{ICON["mail"]}</a></nav>'
    )
    defs = t["role_defs"]
    icons = "".join(f'<svg viewBox="0 0 58 58" class="{"on" if k == 0 else ""}">{ROLE_ICON[k]}</svg>' for k in range(len(defs)))
    labels = "".join(f'<span class="rl{" on" if k == 0 else ""}">{d[0]}</span>' for k, d in enumerate(defs))
    variants = "".join(
        f'<div class="iv{" on" if k == 0 else ""}"><p class="lead">{d[1]}</p><p>{d[2].replace("{pre}", pre)}</p></div>'
        for k, d in enumerate(defs)
    )
    head = (
        '  <header class="who" data-role="0">\n'
        f'    <div class="who-ico" aria-hidden="true">{icons}</div>\n'
        f'    <div class="who-main"><div class="who-top"><h1 class="who-name">{t["name"]}</h1>{social}</div>'
        f'<p class="who-role"><span>{t["role_pre"]}</span><button class="role" type="button" aria-label="{t["role_hint"]}" title="{t["role_hint"]}">'
        f'<span class="role-labels">{labels}</span>{ICON["swap"]}</button></p></div>\n'
        '  </header>\n'
        f'  <div class="intro" aria-live="polite">{variants}</div>\n'
    )
    body = (
        head
        + sec(t["sec"]["cases"], cases, (f"{pre}/projects#cases", t["all"]), "cases")
        + sec(t["sec"]["tools"], tools, (f"{pre}/projects#tools", t["all"]), "tools")
        + sec(t["sec"]["writing"], arts, (f"{pre}/writing", t["all"]), "writing")
        + sec(t["sec"]["exp"], exp, None, "experience")
        + sec(t["sec"]["practice"], practice, None, "practice")
        + sec(t["sec"]["faq"], faq, None, "faq")
    )
    return f'<main id="main"><div class="col">\n{body}</div></main>\n<div class="peek" aria-hidden="true"><div class="peek-img"></div><p class="peek-cap"></p></div>'


def item(href: str, name: str, desc: str, end: str = "", meta: str = "", tag: str = "") -> str:
    tag_html = f'<span class="tag-sm">{esc(tag)}</span>' if tag else ""
    end_html = f'<span class="end">{end}</span>' if end else ""
    desc_html = f'<p class="item-desc">{desc}</p>' if desc else ""
    meta_html = f'<p class="item-meta">{meta}</p>' if meta else ""
    return f'<a class="item" href="{href}"><div class="item-body"><div class="item-top"><span><b>{name}</b>{tag_html}</span>{end_html}</div>{desc_html}{meta_html}</div></a>'


def lab_count(c: dict) -> str:
    n = len(lab_items(orig("ui-lab.html")))
    d = c["desc"]
    if c["href"].endswith("/ui-lab"):
        d = d.replace("двадцати", str(n)).replace("twenty", str(n))
    return d


def build_projects(lang: str, rel: str) -> str:
    t = S[lang]
    src = orig("projects.html" if lang == "ru" else "projects-en.html")
    sections, sub = parse_projects(src)
    if lang == "ru":
        sub = t["projects_sub"]
    h1 = strip_tags(re.search(r"<h1[^>]*>(.*?)</h1>", src, re.S).group(1))
    parts = []
    for i, (key, label, _, cards) in enumerate(sections):
        items = '<div class="items">' + "".join(
            item(c["href"], c["name"], project_description(c, lang), tag=c["tag"]) for c in cards
        ) + "</div>"
        if lang == "ru" and key == "skills":
            label = "Инструкции для агентов"
        parts.append(sec(f'{label} <span class="count">{len(cards)}</span>', items, None, key))
    inner = "".join(parts)
    return (
        f'<main id="main"><div class="col">\n  <header class="page-head"><h1>{h1}</h1><p class="sub">{sub}</p></header>\n'
        + inner.replace('class="sec"', 'class="sec"', 1)
        + "</div></main>"
    )


def build_writing(lang: str, rel: str) -> str:
    t = S[lang]
    src = orig("writing.html" if lang == "ru" else "writing-en.html")
    sections, sub = parse_writing(src)
    if lang == "ru":
        sub = t["writing_sub"]
    h1 = strip_tags(re.search(r"<h1[^>]*>(.*?)</h1>", src, re.S).group(1))
    parts = []
    for title, items in sections:
        if lang == "ru":
            items = [article_copy(a) for a in items]
        body = '<div class="items">' + "".join(item(a["href"], a["name"], a["desc"], a["date"], a["read"]) for a in items) + "</div>"
        parts.append(sec(title, body))
    return (
        f'<main id="main"><div class="col">\n  <header class="page-head"><h1>{h1}</h1><p class="sub">{sub}</p></header>\n'
        + "".join(parts)
        + "</div></main>"
    )


def build_contact(lang: str, rel: str) -> str:
    t = S[lang]
    src = orig(rel)
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", src, re.S).group(1)
    label = strip_tags(re.search(r'class="contact-k">(.*?)</p>', src, re.S).group(1))
    links = re.findall(r'<a href="([^"]+)"([^>]*)>(.*?)</a>', re.search(r'class="contact-body">(.*?)</div>', src, re.S).group(1), re.S)
    labels = t["contact_labels"]

    def lab(href: str) -> str:
        for key, val in labels.items():
            if key in href:
                return val
        return ""

    clist = '<div class="contact-list">' + "".join(
        f'<a href="{h}"{attrs}><b>{txt}</b><span>{lab(h)}</span></a>' for h, attrs, txt in links
    ) + "</div>"
    place_k = strip_tags(re.findall(r'class="contact-k">(.*?)</p>', src, re.S)[1])
    place = strip_tags(re.search(r'class="contact-place">(.*?)</p>', src, re.S).group(1))
    form = re.search(r'<form[^>]*data-subject="([^"]*)"', src).group(1)
    f_h = strip_tags(re.search(r"<form.*?<h2>(.*?)</h2>", src, re.S).group(1))
    lead = strip_tags(re.search(r'class="contact-lead">(.*?)</p>', src, re.S).group(1))
    fields = re.findall(r'<(input|textarea) name="(\w+)"([^>]*)>', re.search(r'class="contact-fields">(.*?)</div>', src, re.S).group(1), re.S)
    field_html = ""
    for tag, name, attrs in fields:
        field_html += f"<{tag} name=\"{name}\"{attrs}>" + ("</textarea>" if tag == "textarea" else "")
    btn = strip_tags(re.search(r'<button type="submit">(.*?)</button>', src, re.S).group(1))
    if lang == "ru":
        h1, place_k, f_h = "Как со мной связаться", "Город", "Обсудить задачу"
        lead = "Расскажите, над чем работаете и в чём нужна помощь. Кнопка откроет черновик письма в вашей почте."
        btn = "Открыть письмо"
    return (
        f'<main id="main"><div class="col">\n  <header class="page-head"><h1>{h1}</h1></header>\n'
        + sec(label, clist)
        + sec(place_k, f'<p class="page-sub" style="margin:0">{place}</p>')
        + sec(f_h, f'<p class="page-sub" style="margin:0 0 4px">{lead}</p><form class="contact-form" data-subject="{esc(form)}">{field_html}<button type="submit">{btn}</button></form>')
        + "</div></main>"
    )


LAB_REMOVED = {
    "pull-cord", "parallax-ticket", "word-roll", "weight-wave", "goo-morph", "otp-code", "segmented-control",
    "step-progress", "stat-card", "detent-dial", "metronome-slide", "voice-memo", "goo-split",
}
LAB_ITEM = re.compile(r'<a class="lab-item" href="/ui-lab/([\w-]+)\.html" data-slug="[\w-]+"><span class="lab-num">\d+</span><span class="lab-title">([^<]*)</span></a>')


def lab_items(src: str) -> list[tuple[str, str]]:
    return [(slug, title) for slug, title in LAB_ITEM.findall(src) if slug not in LAB_REMOVED]


LAB_GROUPS = [
    ("Кнопки и переключатели", "Controls",
     ["hold-button", "magnetic-button", "like-burst", "plan-switch", "zip-confirm", "jelly-slider", "flick-ruler", "fm-tuner"]),
    ("Меню и навигация", "Menus and navigation",
     ["goo-menu", "dynamic-menu", "rubber-dock", "command-palette", "morph-island", "morph-tooltip", "focus-mode", "swipe-deck", "reorder-list", "pull-refresh"]),
    ("Текст и ввод", "Text and input",
     ["prompt-box", "streaming-reply", "ghost-suggestion", "scramble-text", "sign-pad"]),
    ("Эффекты", "Effects",
     ["glass-lens", "ripple-field", "slosh-level", "cursor-trail", "peel-sticker", "shape-filters", "voice-room", "distortion-wave", "thinking-orbs", "image-fx"]),
]
_G = lambda d: f'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'
LAB_GLYPH = {
    "focus-mode": '<circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="1.6" fill="currentColor"/>',
    "plan-switch": '<rect x="2" y="5" width="12" height="6" rx="3"/><circle cx="11" cy="8" r="1.5" fill="currentColor"/>',
    "morph-tooltip": '<path d="M3 3.5h10v7H8.5L6 13v-2.5H3z"/>',
    "morph-island": '<rect x="2" y="5.5" width="12" height="5" rx="2.5"/>',
    "goo-menu": '<circle cx="5.5" cy="8" r="3"/><circle cx="11.5" cy="8" r="2"/>',
    "jelly-slider": '<path d="M2 8h12"/><circle cx="10" cy="8" r="2.4" fill="currentColor"/>',
    "hold-button": '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>',
    "swipe-deck": '<rect x="4.5" y="3" width="9" height="10" rx="2"/><path d="M2 5.5v5"/>',
    "rubber-dock": '<rect x="2" y="9" width="12" height="4" rx="2"/><circle cx="5" cy="5.5" r="1.2"/><circle cx="8" cy="5" r="1.2"/><circle cx="11" cy="5.5" r="1.2"/>',
    "glass-lens": '<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3.5 3.5"/>',
    "pull-refresh": '<path d="M8 3v8M5 8l3 3 3-3M3 13.5h10"/>',
    "scramble-text": '<path d="M2.5 12 5.5 4l3 8M3.7 9.5h3.6M11 6.5h2.5M11 9.5h2.5"/>',
    "magnetic-button": '<path d="M4 3v5a4 4 0 0 0 8 0V3M4 5.5h2M10 5.5h2"/>',
    "like-burst": '<path d="m8 2 1.8 3.8 4.2.5-3.1 2.9.8 4.1L8 11.2l-3.7 2.1.8-4.1L2 6.3l4.2-.5z"/>',
    "dynamic-menu": '<path d="M3 4.5h10M3 8h10M3 11.5h6"/>',
    "prompt-box": '<rect x="2" y="4" width="12" height="8" rx="2"/><path d="M5 8h4"/>',
    "streaming-reply": '<path d="M3 5h6M3 8h10M3 11h8"/>',
    "ghost-suggestion": '<path d="M4 13V7a4 4 0 0 1 8 0v6l-1.5-1.2L9 13l-1-1.2L7 13l-1.5-1.2z"/>',
    "command-palette": '<path d="M6 3.5a2 2 0 1 0-2 2h8a2 2 0 1 0-2-2v9a2 2 0 1 0 2-2H4a2 2 0 1 0 2 2z"/>',
    "zip-confirm": '<path d="M8 2v12M6.5 4h3M6.5 7h3M6.5 10h3"/>',
    "slosh-level": '<rect x="2" y="4.5" width="12" height="7" rx="3.5"/><circle cx="8" cy="8" r="1.5"/>',
    "ripple-field": '<circle cx="8" cy="8" r="1.5" fill="currentColor"/><circle cx="8" cy="8" r="4.5"/>',
    "voice-room": '<rect x="6" y="2.5" width="4" height="7" rx="2"/><path d="M3.5 8a4.5 4.5 0 0 0 9 0M8 12.5v2"/>',
    "flick-ruler": '<path d="M2 11h12M4 11V8M6.5 11V6M9 11V8M11.5 11V6"/>',
    "sign-pad": '<path d="M2.5 11c2-5 3-6 4-4s1 4 3 1 1-3 4-3M2.5 13.5h11"/>',
    "fm-tuner": '<rect x="2" y="6" width="12" height="7" rx="2"/><path d="m4 6 7-3"/><circle cx="5.5" cy="9.5" r="1.4"/><path d="M9.5 9.5h2.5"/>',
    "shape-filters": '<path d="m3 13 3-7 3 7z"/><circle cx="11" cy="5.5" r="2.5"/>',
    "distortion-wave": '<path d="M1.5 8c1.5-3 3-3 4.5 0s3 3 4.5 0 2.5-3 4 0"/>',
    "thinking-orbs": '<circle cx="8" cy="8" r="5.5" stroke-dasharray="1 2.3"/>',
    "reorder-list": '<path d="M5 13V3M3 5l2-2 2 2M11 3v10M9 11l2 2 2-2"/>',
    "peel-sticker": '<path d="M3 3h10v6l-4 4H3z"/><path d="M13 9H9v4"/>',
    "image-fx": '<rect x="2" y="3" width="12" height="10" rx="2"/><circle cx="6" cy="7" r="1"/><path d="m3 12 3.5-3.5 2.5 2 2-2 3 3"/>',
    "cursor-trail": '<path d="m4 3 8 3.5-3.5 1.2L7 11.5z"/>',
}


def build_lab(lang: str, rel: str) -> str:
    src = orig(rel)
    titles = dict(lab_items(src))
    groups = []
    for ru, en, slugs in LAB_GROUPS:
        label = ru if lang == "ru" else en
        links = "\n".join(
            f'<a class="lab-item" href="/ui-lab/{slug}.html" data-slug="{slug}"><span class="lab-ico">{_G(LAB_GLYPH[slug])}</span><span class="lab-title">{titles[slug]}</span></a>'
            for slug in slugs
        )
        groups.append(f'<div class="lab-group"><p class="lab-label">{label}</p>\n{links}\n</div>')
    label = "Эксперименты" if lang == "ru" else "Experiments"
    return (
        '<main id="main" class="lb"><div class="lab-app">\n'
        f'<aside class="lab-rail" aria-label="{label}">\n' + "\n".join(groups) + '\n</aside>\n'
        '<section class="lab-view"></section>\n</div></main>'
    )


# ───────────────────────── page rewrite ─────────────────────────
def rewrite_page(rel: str, kind: str) -> None:
    path = ROOT / rel
    cur = path.read_text(encoding="utf8")
    lang = lang_of(rel)
    base_src = orig(rel) if kind in ("home", "projects", "writing", "contact", "lab") else None
    old_for_lang = base_src or cur

    other = other_lang_href(rel, lang, orig(rel) if subprocess.run(["git", "cat-file", "-e", f"{BASE}:{rel}"], cwd=ROOT).returncode == 0 else cur)

    head_end = cur.index("<body")
    head = cur[:head_end]
    head = re.sub(r'<html lang="\w+"( class="nojs")?>', f'<html lang="{lang}">', head)
    head = re.sub(r"<script>document\.documentElement\.classList\.remove\('nojs'\).*?</script>", THEME_SCRIPT, head, flags=re.S)
    if THEME_SCRIPT not in head:
        head = re.sub(r'(\s*<link rel="stylesheet" href="/style\.css)', "\n  " + THEME_SCRIPT + r"\1", head, count=1)
    head = re.sub(r'href="/style\.css\?v=\d+"', f'href="/style.css?v={CSS_V}"', head)
    head = re.sub(r'lab\.css\?v=\d+', "lab.css?v=76", head)
    if lang == "ru" and kind in ("projects", "writing", "lab"):
        desc = S["ru"][kind + "_sub"]
        head = re.sub(r'(<meta (?:name="(?:twitter:)?description"|property="og:description") content=")[^"]*',
                      lambda m: m[1] + esc(desc), head)

    rest = cur[head_end:]
    scripts_keep = []
    if kind == "lab":
        scripts_keep.append('<script src="/ui-lab/lab.js?v=77" defer></script>')

    # main
    if kind == "home":
        main = build_home(lang, rel)
    elif kind == "projects":
        main = build_projects(lang, rel)
    elif kind == "writing":
        main = build_writing(lang, rel)
    elif kind == "contact":
        main = build_contact(lang, rel)
    elif kind == "lab":
        main = build_lab(lang, rel)
    else:
        m = re.search(r"<main[^>]*>.*?</main>", rest, re.S)
        main = clean_attrs(m.group(0))
        main = re.sub(r"<main[^>]*>", '<main id="main">', main, count=1)
        if lang == "ru" and rel.startswith("skills/"):
            slug = rel.removesuffix("/index.html")
            main = main.replace('href="/projects#skills">Скиллы', 'href="/projects#skills">Инструкции')
            main = main.replace('class="tag">Скилл для агента', 'class="tag">Инструкция для агента')
            main = re.sub(r'(<div class="art-intro"><p>).*?</p>',
                          lambda m: m[1] + RU_COPY["projects"][slug] + "</p>", main, count=1)
        if "<article" in main:
            main = main.replace('<div class="col">', '<div class="col">', 1)

    is_art = "<article" in main
    body_cls = "has-art" if is_art else ("lab-wide lab-page" if kind == "lab" else ("home" if kind == "home" else ""))
    body_open = f'<body class="{body_cls}">' if body_cls else "<body>"

    # trailing leftovers after </main> that must survive (skill modal + scripts)
    tail = rest[rest.index("</main>") + len("</main>"):]
    tail = re.sub(r'\s*<section class="cta".*?</section>', "", tail, flags=re.S)
    tail = re.sub(r'\s*<footer class="foot">.*?</footer>', "", tail, flags=re.S)
    tail = re.sub(r'\s*<script src="/(motion\.js|site\.js)[^"]*"></script>', "", tail)
    tail = re.sub(r'\s*<script src="/ui-lab/lab\.js[^"]*" defer></script>', "", tail)
    tail = tail.replace("</body></html>", "").replace("</body>", "").replace("</html>", "").strip()
    tail = re.sub(r'<div class="peek".*?</p></div>', "", tail, flags=re.S)

    out = (
        head
        + body_open
        + f'\n<a class="skip" href="#main">{S[lang]["skip"]}</a>\n'
        + top(lang, kind != "home")
        + main
        + "\n"
        + footer(lang, rel, other, lab=(kind == "lab"))
        + ("\n" + tail if tail else "")
        + "\n"
        + "".join(s + "\n" for s in scripts_keep)
        + f'<script src="/site.js?v={JS_V}"></script>\n</body>\n</html>\n'
    )
    path.write_text(out, encoding="utf8")


def convert_wireframe(rel: str) -> None:
    """Old wireframe-style project pages (assets/wireframe.css) become regular .art pages."""
    path = ROOT / rel
    src = path.read_text(encoding="utf8")
    if 'assets/wireframe.css' not in src:
        return
    lang = lang_of(rel)
    stem = re.sub(r"-en\.html$|\.html$", "", rel)
    pick = lambda pat: re.search(pat, src, re.S)
    title = pick(r"<title>(.*?)</title>").group(1)
    desc = pick(r'<meta name="description" content="(.*?)">').group(1)
    tag = strip_tags(pick(r'<p class="section-label">(.*?)</p>').group(1))
    h1 = pick(r'<h1 class="title">(.*?)</h1>').group(1)
    intro = pick(r'<p class="body-text">(.*?)</p>').group(1)
    prose = pick(r'<div class="prose prose--docs">(.*?)</div>\s*<nav class="article-nav"').group(1)
    pre = prefix(lang)

    def fix(m: re.Match) -> str:
        slug = re.sub(r"-en$", "", m.group(1))
        return f'href="{pre}/{slug}"'

    prose = re.sub(r'href="([\w-]+)\.html"', fix, prose)
    icon = re.search(r'<link rel="icon" href="[^"]+">', orig("index.html")).group(0)
    canon = f"https://antoshkin.tech/{stem}" + ("-en" if lang == "en" else "")
    back_label = "Projects" if lang == "en" else "Проекты"
    back_word = "Back" if lang == "en" else "Назад"
    page = f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:type" content="website">
  <link rel="canonical" href="{canon}">
  {icon}
  <link rel="stylesheet" href="/style.css?v={CSS_V}">
</head>
<body>
<main><div class="col"><article class="art">
  <header class="art-top">
    <a class="back" href="{pre}/projects">&lsaquo; {back_word}</a>
    <h1>{h1}</h1>
    <div class="tags"><span class="tag">{tag}</span></div>
  </header>
  <div class="art-intro"><p>{intro}</p></div>
  <div class="prose">{prose}</div>
</article></div></main>
</body></html>
"""
    path.write_text(page, encoding="utf8")


def classify(rel: str) -> str | None:
    name = rel
    if re.fullmatch(r"(index|en|en/index)\.html", name):
        return "home"
    if re.fullmatch(r"(en/)?projects(-en)?\.html", name):
        return "projects"
    if re.fullmatch(r"(en/)?writing(-en)?\.html", name):
        return "writing"
    if re.fullmatch(r"(en/)?collab(-en)?\.html", name):
        return "contact"
    if re.fullmatch(r"(en/)?ui-lab(-en)?\.html", name):
        return "lab"
    return "page"


def target_pages() -> list[str]:
    pages = []
    for p in sorted(ROOT.rglob("*.html")):
        rel = p.relative_to(ROOT).as_posix()
        if rel.startswith(("newww/", "newnew/", "content/", "demos/", "agent-ui/", "ds-eval/", "scripts/", "ui-lab/", "spektr/", "node_modules/")):
            continue
        if rel in ("index.backup.html",) or rel.startswith(("about",)):
            continue
        txt = p.read_text(encoding="utf8", errors="ignore")
        if 'http-equiv="refresh"' in txt[:1500]:
            continue
        if 'href="/style.css' not in txt:
            continue
        pages.append(rel)
    return pages


if __name__ == "__main__":
    for rel in ("design-system-ai-starter.html", "design-system-ai-starter-en.html", "spektr.html", "spektr-en.html"):
        convert_wireframe(rel)
    n = 0
    for rel in target_pages():
        rewrite_page(rel, classify(rel))
        n += 1
    print("rewrote", n, "pages")
