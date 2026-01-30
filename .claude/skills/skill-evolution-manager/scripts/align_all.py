#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Align All: Batch stitch evolution.json back to SKILL.md for all skills

Usage:
    python align_all.py [skills_dir]

Useful after skill-manager batch updates to restore learned experiences.
"""

import sys
import io
from pathlib import Path

# UTF-8 output for Windows
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')


def align_all(skills_dir):
    """Run smart_stitch.py on all skills with evolution.json"""
    skills_path = Path(skills_dir).expanduser()
    script_path = Path(__file__).parent / "smart_stitch.py"

    results = {"aligned": 0, "skipped": 0, "errors": []}

    for skill_dir in skills_path.iterdir():
        if not skill_dir.is_dir():
            continue

        evolution_json = skill_dir / "evolution.json"
        if not evolution_json.exists():
            results["skipped"] += 1
            continue

        # Run smart_stitch.py
        import subprocess
        result = subprocess.run(
            [sys.executable, str(script_path), str(skill_dir)],
            capture_output=True
        )

        if result.returncode == 0:
            results["aligned"] += 1
            print(f"✅ {skill_dir.name}")
        else:
            results["errors"].append(skill_dir.name)
            print(f"❌ {skill_dir.name}: {result.stderr.decode('utf-8')}")

    return results


def main():
    skills_dir = sys.argv[1] if len(sys.argv) > 1 else "~/.claude/skills"

    print(f"Scanning {skills_dir} for evolution.json files...\n")

    results = align_all(skills_dir)

    print(f"\n=== Summary ===")
    print(f"Aligned: {results['aligned']}")
    print(f"Skipped: {results['skipped']}")
    if results['errors']:
        print(f"Errors: {len(results['errors'])}")
        for err in results['errors']:
            print(f"  - {err}")


if __name__ == "__main__":
    main()
