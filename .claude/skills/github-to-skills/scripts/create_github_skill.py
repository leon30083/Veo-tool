#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Create a skill from a GitHub repository.

Usage:
    python create_github_skill.py <github_url> [output_dir]

This script orchestrates the skill creation process.
"""

import sys
import io
import json
import os
import re
import subprocess
from pathlib import Path

# UTF-8 output for Windows
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')


def create_skill_structure(name, output_dir):
    """Create basic skill directory structure"""
    skill_dir = Path(output_dir) / name
    skill_dir.mkdir(parents=True, exist_ok=True)

    # Create scripts directory
    (skill_dir / "scripts").mkdir(exist_ok=True)

    return skill_dir


def generate_skill_md(metadata, readme):
    """Generate SKILL.md from metadata and README"""
    name = metadata["name"]
    description = metadata.get("description", f"AI skill wrapper for {name}")
    github_url = metadata["github_url"]
    github_hash = metadata["github_hash"]
    created_at = metadata.get("created_at", "2026-01-23")

    # Extract description from README
    readme_desc = readme[:200] if readme else ""

    return f"""---
name: {name}
description: {description}
github_url: {github_url}
github_hash: {github_hash}
version: 0.1.0
created_at: {created_at}
entry_point: scripts/wrapper.py
---

# {name.replace('-', ' ').title()} Skill

AI skill wrapper for the {name} tool.

## Quick Start

This skill provides an interface to {name}. For full documentation, see the [original repository]({github_url}).

## Usage

Trigger this skill when you need to use {name} capabilities.

## Installation

Dependencies are managed automatically. See {github_url} for details.

## Examples

Basic usage examples will be added here based on the original tool's documentation.

## Resources

- Original Repository: {github_url}
- Documentation: See upstream README
"""

    """


def write_skill_files(skill_dir, metadata, readme):
    """Write all skill files"""
    # Write SKILL.md
    skill_md = generate_skill_md(metadata, readme)
    (skill_dir / "SKILL.md").write_text(skill_md, encoding='utf-8')

    print(f"✅ Created skill at: {skill_dir}")
    print(f"   SKILL.md: {skill_dir / 'SKILL.md'}")
    return True


def main():
    if len(sys.argv) < 2:
        print("Usage: create_github_skill.py <github_url> [output_dir]")
        sys.exit(1)

    github_url = sys.argv[1]
    output_dir = sys.argv[2] if len(sys.argv) > 2 else "./skills"

    # Fetch info using fetch_github_info.py
    script_dir = Path(__file__).parent
    fetch_script = script_dir / "fetch_github_info.py"

    result = subprocess.run(
        [sys.executable, str(fetch_script), github_url],
        capture_output=True,
        text=True
    )

    if result.returncode != 0:
        print(f"❌ Error fetching GitHub info: {result.stderr}")
        sys.exit(1)

    try:
        metadata = json.loads(result.stdout)
    except json.JSONDecodeError:
        print("❌ Error parsing GitHub info")
        sys.exit(1)

    # Create skill structure
    skill_dir = create_skill_structure(metadata["name"], output_dir)

    # Write files
    write_skill_files(skill_dir, metadata, metadata.get("readme", ""))

    print(f"\n✅ Skill created successfully!")
    print(f"   Name: {metadata['name']}")
    print(f"   Hash: {metadata.get('github_hash', 'unknown')[:12]}...")


if __name__ == "__main__":
    main()
