#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Merge new evolution data into existing evolution.json.

Usage:
    python merge_evolution.py <skill_path> <json_data>

Integrates new user feedback into the evolution tracking system.
"""

import sys
import io
import json
from pathlib import Path
from datetime import datetime

# UTF-8 output for Windows
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')


def load_evolution(skill_path):
    """Load existing evolution.json"""
    evolution_path = Path(skill_path).expanduser() / "evolution.json"

    if evolution_path.exists():
        with open(evolution_path, 'r', encoding='utf-8') as f:
            return json.load(f)

    # Return default structure
    return {
        "preferences": [],
        "fixes": [],
        "custom_prompts": ""
    }


def merge_evolution(skill_path, new_data):
    """Merge new evolution data"""
    evolution = load_evolution(skill_path)

    # Merge preferences
    if "preferences" in new_data:
        existing_prefs = set(evolution.get("preferences", []))
        new_prefs = set(new_data["preferences"])
        evolution["preferences"] = list(existing_prefs | new_prefs)

    # Merge fixes
    if "fixes" in new_data:
        existing_fixes = set(evolution.get("fixes", []))
        new_fixes = set(new_data["fixes"])
        evolution["fixes"] = list(existing_fixes | new_fixes)

    # Append custom prompts
    if "custom_prompts" in new_data:
        existing_prompts = evolution.get("custom_prompts", "")
        new_prompts = new_data["custom_prompts"]
        if existing_prompts:
            evolution["custom_prompts"] = f"{existing_prompts}\n{new_prompts}"
        else:
            evolution["custom_prompts"] = new_prompts

    # Add timestamp
    evolution["updated_at"] = datetime.now().strftime("%Y-%m-%d")

    # Save
    evolution_path = Path(skill_path).expanduser() / "evolution.json"
    with open(evolution_path, 'w', encoding='utf-8') as f:
        json.dump(evolution, f, indent=2, ensure_ascii=False)

    return True


def main():
    if len(sys.argv) < 3:
        print("Usage: merge_evolution.py <skill_path> <json_string>")
        print("Example: merge_evolution.py ~/.claude/skills/my-skill '{\"preferences\":[\"quiet\"]}'")
        sys.exit(1)

    skill_path = sys.argv[1]
    json_string = sys.argv[2]

    try:
        new_data = json.loads(json_string)
    except json.JSONDecodeError as e:
        print(f"❌ Invalid JSON: {e}")
        sys.exit(1)

    if merge_evolution(skill_path, new_data):
        print(f"✅ Evolution data merged into {skill_path}")
    else:
        sys.exit(1)


if __name__ == "__main__":
    main()
