#!/usr/bin/env python3
"""Copy every SKILL.md from the skills repo into this site, then rebuild the pages.

The repo github.com/AndrewAntoshkin/skills is the single source of truth.
Edit a skill there, then run:

    python3 scripts/sync_skills.py              # clone the repo from GitHub
    python3 scripts/sync_skills.py ~/code/skills   # or use a local checkout

Writes skills/<slug>/SKILL.md for every skill listed in scripts/build_skills.py
and runs scripts/build_skills.py. It stops if a skill is missing from the repo.
"""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_skills import ORDER  # noqa: E402

REPO = "AndrewAntoshkin/skills"


def main():
    if len(sys.argv) > 1:
        src = Path(sys.argv[1]).expanduser().resolve()
        tmp = None
    else:
        tmp = tempfile.mkdtemp(prefix="skills-")
        src = Path(tmp)
        subprocess.run(["gh", "repo", "clone", REPO, str(src), "--", "--depth", "1", "-q"], check=True)
    try:
        missing = [s for s in ORDER if not (src / "skills" / s / "SKILL.md").exists()]
        if missing:
            sys.exit(f"missing in the repo: {', '.join(missing)}")
        changed = []
        for slug in ORDER:
            a = (src / "skills" / slug / "SKILL.md").read_text(encoding="utf-8")
            dst = ROOT / "skills" / slug / "SKILL.md"
            dst.parent.mkdir(parents=True, exist_ok=True)
            if not dst.exists() or dst.read_text(encoding="utf-8") != a:
                dst.write_text(a, encoding="utf-8")
                changed.append(slug)
        print("updated:", ", ".join(changed) if changed else "nothing, already in sync")
    finally:
        if tmp:
            shutil.rmtree(tmp, ignore_errors=True)
    subprocess.run([sys.executable, str(ROOT / "scripts" / "build_skills.py")], check=True)


if __name__ == "__main__":
    main()
