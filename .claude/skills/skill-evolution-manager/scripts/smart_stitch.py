#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Smart Stitch: Intelligently merge evolution.json into SKILL.md

Usage:
    python smart_stitch.py <skill_path>

Creates or updates the "User-Learned Best Practices" section.
"""

import sys
import io
import json
import re
from pathlib import Path

# UTF-8 output for Windows
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')


def load_evolution(skill_path):
    """Load evolution.json"""
    evolution_path = Path(skill_path).expanduser() / "evolution.json"

    if not evolution_path.exists():
        return None

    with open(evolution_path, 'r', encoding='utf-8') as f:
        return json.load(f)


def stitch_to_skill_md(skill_path, evolution):
    """Append evolution data to SKILL.md"""
    skill_md = Path(skill_path).expanduser() / "SKILL.md"

    with open(skill_md, 'r', encoding='utf-8') as f:
        content = f.read()

    # Check if section already exists
    section_marker = "## User-Learned Best Practices & Constraints"

    if section_marker in content:
        # Section exists, replace it
        parts = content.split(section_marker)
        content = parts[0] + generate_section(evolution)
    else:
        # Append new section
        content = content.rstrip() + "\n\n" + generate_section(evolution)

    with open(skill_md, 'w', encoding='utf-8') as f:
        f.write(content)

    return True


def generate_section(evolution):
    """Generate the best practices section"""
    lines = ["## User-Learned Best Practices & Constraints\n"]

    if evolution.get("preferences"):
        lines.append("### User Preferences")
        lines.append("")
        for pref in evolution["preferences"]:
            lines.append(f"- {pref}")
        lines.append("")

    if evolution.get("fixes"):
        lines.append("### Known Fixes")
        lines.append("")
        for fix in evolution["fixes"]:
            lines.append(f"- {fix}")
        lines.append("")

    if evolution.get("custom_prompts"):
        lines.append("### Custom Workflow Prompts")
        lines.append("")
        lines.append(f"{evolution['custom_prompts']}")
        lines.append("")

    return "\n".join(lines)


def main():
    if len(sys.argv) < 2:
        print("Usage: smart_stitch.py <skill_path>")
        sys.exit(1)

    skill_path = sys.argv[1]
    evolution = load_evolution(skill_path)

    if not evolution:
        print(f"ℹ️  No evolution.json found in {skill_path}")
        sys.exit(0)

    if stitch_to_skill_md(skill_path, evolution):
        print(f"✅ Stitched evolution data to {skill_path}")
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()
