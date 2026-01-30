#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Helper script to backup skill before update.

Usage:
    python update_helper.py <skill_path>

Creates a backup of the skill directory.
"""

import sys
import io
import shutil
from datetime import datetime
from pathlib import Path

# UTF-8 output for Windows
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')


def backup_skill(skill_path):
    """Create backup of skill directory"""
    skill_path = Path(skill_path).expanduser()
    skill_name = skill_path.name

    if not skill_path.exists():
        print(f"❌ Skill not found: {skill_path}")
        return False

    # Create backup directory
    backup_dir = Path.home() / ".claude" / "backups" / skill_name
    backup_dir.mkdir(parents=True, exist_ok=True)

    # Create timestamped backup
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_path = backup_dir / f"{skill_name}_{timestamp}"

    shutil.copytree(skill_path, backup_path)

    print(f"✅ Backup created: {backup_path}")
    print(f"   Skill: {skill_name}")
    return True


def main():
    if len(sys.argv) < 2:
        print("Usage: update_helper.py <skill_path>")
        sys.exit(1)

    success = backup_skill(sys.argv[1])
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
