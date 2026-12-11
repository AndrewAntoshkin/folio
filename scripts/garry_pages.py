"""Garry playground case page — outside commercial PROJECTS catalog."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SLUG = "garry"
DEMO_PATH = "/demos/garry/"
FIGMA_URL = (
    "https://www.figma.com/design/wJDiiLodTdLy5D09itoG6g/Garry/Concepts?node-id=58-2"
)

GARRY = {
    "slug": SLUG,
    "name": "Garry",
    "kicker": ("Интерактивный концепт", "Interactive concept"),
    "badge": ("Playground", "Playground"),
    "desc": (
        "Со звонка — в задачи, из задачи — к исходному письму. Пройдите один рабочий день в прототипе Garry.",
        "From a meeting to its action items, then back to the email behind a task. Try this short workflow in Garry.",
    ),
    "demo_label": ("Открыть прототип", "Open prototype"),
    "figma_label": ("Исходник в Figma", "Figma source"),
}


def case_href(lang: str) -> str:
    return f"/{SLUG}" if lang == "ru" else f"/en/{SLUG}"


def demo_href(lang: str) -> str:
    """EN case links add ?lang=en so the demo can point “back” to /en/garry; UI stays Russian."""
    return f"{DEMO_PATH}?lang=en" if lang == "en" else DEMO_PATH


def projects_playground_back(lang: str) -> str:
    base = "/projects" if lang == "ru" else "/en/projects"
    return f"{base}#playground"


def load_doc(lang: str) -> dict:
    folder = ROOT / "scripts" / ("ru_bodies" if lang == "ru" else "en_bodies")
    body = (folder / f"{SLUG}.html").read_text(encoding="utf-8")
    meta = json.loads((folder / f"{SLUG}.json").read_text(encoding="utf-8"))
    return {"lead": meta.get("lead", ""), "body": body}


def garry_page(lang: str) -> str:
    ru = lang == "ru"
    i = 0 if ru else 1
    doc = load_doc(lang)
    lead = doc["lead"] or GARRY["desc"][i]
    back = projects_playground_back(lang)
    demo = f'<a class="btn mint" href="{demo_href(lang)}">{GARRY["demo_label"][i]}</a>'
    figma = (
        f'<a class="btn dark" href="{FIGMA_URL}" target="_blank" rel="noopener noreferrer">'
        f'{GARRY["figma_label"][i]}</a>'
    )
    return f'''<main><div class="col"><article class="art">
  <header class="art-top">
    <a class="back" href="{back}" data-r>‹ {"Назад" if ru else "Back"}</a>
    <h1 data-split>{GARRY["name"]}</h1>
    <div class="tags" data-r style="--d:.25s"><span class="tag">{GARRY["kicker"][i]}</span><span class="tag">{GARRY["badge"][i]}</span></div>
  </header>
  <div class="art-intro" data-r style="--d:.3s"><p>{lead}</p><div class="actions" style="justify-content:flex-start">{demo}{figma}</div></div>
  <div class="prose">{doc["body"]}</div>
</article></div></main>'''