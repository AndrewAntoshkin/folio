#!/usr/bin/env python3
"""Build only Garry case pages (RU/EN) into the repo root — no full site regen."""
from __future__ import annotations

import importlib.util
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "newww"
SCRIPTS = ROOT / "scripts"
sys.path.insert(0, str(SCRIPTS))

from garry_pages import GARRY, SLUG, garry_page, load_doc  # noqa: E402

_spec = importlib.util.spec_from_file_location("build_newww", SCRIPTS / "build-newww.py")
_build = importlib.util.module_from_spec(_spec)
assert _spec.loader is not None
_spec.loader.exec_module(_build)

legacy_file_for = _build.legacy_file_for
shell = _build.shell


def write_garry(lang: str) -> None:
    ru = lang == "ru"
    who = "Андрей Антошкин" if ru else "Andrew Antoshkin"
    i = 0 if ru else 1
    doc = load_doc(lang)
    title = f'{GARRY["name"]} — {who}'
    inner = garry_page(lang)
    page_html = shell(lang, title, "projects", SLUG, inner, True, doc["lead"] or GARRY["desc"][i])
    OUT.mkdir(exist_ok=True)
    (OUT / "en").mkdir(exist_ok=True)
    (OUT / legacy_file_for(SLUG, lang)).write_text(page_html, encoding="utf-8")
    if not ru:
        (OUT / "en" / f"{SLUG}.html").write_text(page_html, encoding="utf-8")
    dest = ROOT / legacy_file_for(SLUG, lang)
    dest.write_text(page_html, encoding="utf-8")
    if not ru:
        (ROOT / "en" / f"{SLUG}.html").write_text(page_html, encoding="utf-8")
    print(dest.relative_to(ROOT))


def main() -> None:
    for lang in ("ru", "en"):
        write_garry(lang)
    print("done")


if __name__ == "__main__":
    main()