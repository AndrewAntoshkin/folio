#!/usr/bin/env python3
"""Use the home-page preview images (img/peek) as the cover of tool pages."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOOLS = ["agent-ui", "figma-to-design-md", "ds-lint", "ds-coverage"]
PAT = re.compile(r'<div class="pcover[^"]*">(?:<div class="bg".*?</div><span.*?</span>|<img[^>]*>)</div>', re.S)

for slug in TOOLS:
    for f in (ROOT / f"{slug}.html", ROOT / f"{slug}-en.html", ROOT / "en" / f"{slug}.html"):
        s = f.read_text()
        new = PAT.sub(lambda m: f'<div class="pcover pshot"><img src="/img/peek/{slug}.jpg" alt="{slug}"></div>', s, count=1)
        if new != s:
            f.write_text(new)
            print("updated", f.relative_to(ROOT))
