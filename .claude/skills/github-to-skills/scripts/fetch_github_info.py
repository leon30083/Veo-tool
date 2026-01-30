#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Fetch GitHub repository information for skill creation.

Usage:
    python fetch_github_info.py <github_url>

Output:
    JSON with: name, description, readme, hash, tags
"""

import sys
import io
import json
import re
import subprocess
from datetime import datetime
from urllib.parse import urlparse
from pathlib import Path

# UTF-8 output for Windows
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')


def normalize_github_url(url):
    """Normalize GitHub URL to https://github.com/owner/repo format"""
    url = url.strip()

    # Remove .git suffix
    url = re.sub(r'\.git$', '', url)

    # Convert SSH to HTTPS
    url = re.sub(r'git@github\.com:', 'https://github.com/', url)
    url = re.sub(r'ssh://git@github\.com/', 'https://github.com/', url)

    # Remove git+https:// prefix if present
    url = re.sub(r'^git\+', '', url)

    return url


def get_repo_name(url):
    """Extract owner/repo from GitHub URL"""
    path = urlparse(url).path
    return path.strip('/')


def fetch_latest_hash(github_url):
    """Get latest commit hash from GitHub repo"""
    try:
        result = subprocess.run(
            ['git', 'ls-remote', github_url, 'HEAD'],
            capture_output=True,
            text=True,
            timeout=10
        )
        if result.returncode == 0 and result.stdout.strip():
            return result.stdout.split()[0]
    except Exception as e:
        pass
    return None


def fetch_readme(github_url):
    """Fetch README from GitHub repo"""
    owner_repo = get_repo_name(github_url)

    # Try using GitHub CLI
    try:
        result = subprocess.run(
            ['gh', 'repo', 'view', owner_repo, '--json', 'readme', '-q', '.readme'],
            capture_output=True,
            text=True,
            timeout=10
        )
        if result.returncode == 0 and result.stdout.strip():
            return result.stdout
    except Exception:
        pass

    # Fallback to raw URL
    try:
        import urllib.request
        raw_url = f"https://raw.githubusercontent.com/{owner_repo}/main/README.md"
        with urllib.request.urlopen(raw_url, timeout=10) as response:
            return response.read().decode('utf-8')
    except Exception:
        return ""


def main():
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Usage: fetch_github_info.py <github_url>"}))
        sys.exit(1)

    github_url = sys.argv[1]
    github_url = normalize_github_url(github_url)

    # Validate GitHub URL
    if 'github.com' not in github_url:
        print(json.dumps({"error": "Invalid GitHub URL"}))
        sys.exit(1)

    repo_name = get_repo_name(github_url)
    latest_hash = fetch_latest_hash(github_url)
    readme = fetch_readme(github_url)

    # Extract name from repo
    name = repo_name.split('/')[-1].replace('_', '-')

    result = {
        "name": name,
        "github_url": github_url,
        "github_hash": latest_hash,
        "version": "0.1.0",
        "created_at": datetime.now().strftime("%Y-%m-%d"),
        "readme": readme[:5000] if readme else ""  # Truncate long READMEs
    }

    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
