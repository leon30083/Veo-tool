#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
List all installed skills with metadata.

Usage:
    python list_skills.py [skills_dir]
"""

import sys
import io
import json
import re
import yaml
from pathlib import Path
from datetime import datetime

# UTF-8 output for Windows
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')


def parse_frontmatter(file_path):
    """Parse YAML frontmatter from markdown file"""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    match = re.match(r'^---\n(.+?)\n---', content, re.DOTALL)
    if match:
        try:
            return yaml.safe_load(match.group(1))
        except yaml.YAMLError:
            pass
    return {}


def list_skills(skills_dir):
    """Scan and list all skills"""
    skills_path = Path(skills_dir).expanduser()
    skills = []

    for skill_dir in skills_path.iterdir():
        if not skill_dir.is_dir():
            continue

        skill_md = skill_dir / "SKILL.md"
        if not skill_md.exists():
            continue

        metadata = parse_frontmatter(skill_md)
        skills.append({
            "name": metadata.get("name", skill_dir.name),
            "path": str(skill_dir),
            "description": metadata.get("description", ""),
            "version": metadata.get("version", "unknown"),
            "github_url": metadata.get("github_url", ""),
            "github_hash": metadata.get("github_hash", "")
        })

    return sorted(skills, key=lambda x: x["name"])


def main():
    skills_dir = sys.argv[1] if len(sys.argv) > 1 else "~/.claude/skills"

    skills = list_skills(skills_dir)

    output = {
        "total": len(skills),
        "skills": skills
    }

    print(json.dumps(output, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
