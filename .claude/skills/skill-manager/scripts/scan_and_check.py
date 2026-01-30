#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Scan all skills and check for updates from GitHub.

Usage:
    python scan_and_check.py [skills_dir]

Output:
    JSON report of update status for all skills
"""

import sys
import io
import json
import re
import subprocess
import yaml
from pathlib import Path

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


def get_remote_hash(github_url):
    """Get latest commit hash from GitHub"""
    try:
        result = subprocess.run(
            ['git', 'ls-remote', github_url, 'HEAD'],
            capture_output=True,
            text=True,
            timeout=10
        )
        if result.returncode == 0 and result.stdout.strip():
            return result.stdout.split()[0]
    except Exception:
        pass
    return None


def scan_and_check(skills_dir):
    """Scan all skills and check update status"""
    skills_path = Path(skills_dir).expanduser()
    results = []

    for skill_dir in skills_path.iterdir():
        if not skill_dir.is_dir():
            continue

        skill_md = skill_dir / "SKILL.md"
        if not skill_md.exists():
            continue

        metadata = parse_frontmatter(skill_md)
        name = metadata.get("name", skill_dir.name)
        github_url = metadata.get("github_url")
        local_hash = metadata.get("github_hash")

        if not github_url:
            status = "local"
        elif not local_hash:
            status = "no_tracking"
        else:
            remote_hash = get_remote_hash(github_url)
            if not remote_hash:
                status = "error"
            elif local_hash == remote_hash:
                status = "current"
            else:
                status = "stale"
                local_hash = local_hash[:12]
                remote_hash = remote_hash[:12]

        results.append({
            "name": name,
            "status": status,
            "github_url": github_url or "",
            "local_hash": local_hash or "",
            "remote_hash": remote_hash or "" if status == "stale" else ""
        })

    return {
        "total": len(results),
        "current": sum(1 for r in results if r["status"] == "current"),
        "stale": sum(1 for r in results if r["status"] == "stale"),
        "local": sum(1 for r in results if r["status"] == "local"),
        "skills": results
    }


def main():
    skills_dir = sys.argv[1] if len(sys.argv) > 1 else "~/.claude/skills"

    report = scan_and_check(skills_dir)
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
