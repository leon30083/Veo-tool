#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Delete a skill permanently.

Usage:
    python delete_skill.py <skill_name> [skills_dir]
"""

import sys
import io
import shutil
from pathlib import Path

# UTF-8 output for Windows
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')


def delete_skill(skill_name, skills_dir):
    """Delete skill directory"""
    skills_path = Path(skills_dir).expanduser()
    skill_path = skills_path / skill_name

    if not skill_path.exists():
        print(f"❌ Skill not found: {skill_name}")
        return False

    # Confirm deletion
    response = input(f"Delete skill '{skill_name}'? (y/N): ")
    if response.lower() != 'y':
        print("Cancelled")
        return False

    shutil.rmtree(skill_path)
    print(f"✅ Deleted: {skill_name}")
    return True


def main():
    if len(sys.argv) < 2:
        print("Usage: delete_skill.py <skill_name> [skills_dir]")
        sys.exit(1)

    skill_name = sys.argv[1]
    skills_dir = sys.argv[2] if len(sys.argv) > 2 else "~/.claude/skills"

    success = delete_skill(skill_name, skills_dir)
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
