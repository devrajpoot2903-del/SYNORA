"""
Secure GitHub Repository Workspace Manager for SYNORA CLI Chamber.
Enforces strict GitHub HTTPS URL validation, shallow non-interactive cloning,
and path-jail isolation under <repo_root>/workspaces/.
"""

import re
import subprocess
from pathlib import Path
from typing import Dict, Any, List

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
WORKSPACES_ROOT = (REPO_ROOT / "workspaces").resolve()

_GITHUB_URL_RE = re.compile(
    r"^https://github\.com/([A-Za-z0-9_.-]{1,100})/([A-Za-z0-9_.-]{1,100})(?:\.git)?/?$"
)


def validate_github_url(url: str) -> tuple[str, str, str]:
    """
    Validates a GitHub HTTPS repository URL and returns (canonical_url, owner, repo).
    Rejects non-GitHub URLs, SSH/file schemes, path traversal, and shell metacharacters.
    """
    cleaned = (url or "").strip()
    match = _GITHUB_URL_RE.match(cleaned)
    if not match:
        raise ValueError(
            "Invalid GitHub URL. Only public HTTPS URLs like https://github.com/owner/repo are allowed."
        )
    owner, repo = match.group(1), match.group(2)
    if repo.endswith(".git"):
        repo = repo[:-4]
    if ".." in owner or ".." in repo or owner in (".", "..") or repo in (".", ".."):
        raise ValueError("Invalid repository owner or name.")
    canonical_url = f"https://github.com/{owner}/{repo}.git"
    return canonical_url, owner, repo


def resolve_safe_workspace(workspace_name: str) -> Path:
    """Resolves a workspace path strictly inside WORKSPACES_ROOT."""
    WORKSPACES_ROOT.mkdir(parents=True, exist_ok=True)
    candidate = (WORKSPACES_ROOT / workspace_name).resolve()
    if not candidate.is_relative_to(WORKSPACES_ROOT) or candidate == WORKSPACES_ROOT:
        raise ValueError("Workspace path escapes isolated workspaces directory.")
    return candidate


def list_top_files(target_dir: Path, limit: int = 40) -> List[str]:
    """Lists non-hidden top-level and 1-level-deep entries safely."""
    items: List[str] = []
    if not target_dir.exists() or not target_dir.is_dir():
        return items
    for entry in sorted(target_dir.iterdir(), key=lambda p: (not p.is_dir(), p.name.lower())):
        if entry.name.startswith("."):
            continue
        label = f"{entry.name}/" if entry.is_dir() else entry.name
        items.append(label)
        if len(items) >= limit:
            break
    return items


def clone_github_repo(repo_url: str) -> Dict[str, Any]:
    """
    Clones a validated GitHub HTTPS repository into an isolated workspace directory.
    Uses shell=False, shallow clone (--depth 1), and GIT_TERMINAL_PROMPT=0.
    """
    canonical_url, owner, repo = validate_github_url(repo_url)
    safe_dir_name = f"{owner}__{repo}"
    target_dir = resolve_safe_workspace(safe_dir_name)

    env = {"PATH": "/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin", "GIT_TERMINAL_PROMPT": "0"}

    if target_dir.exists() and (target_dir / ".git").exists():
        # Safe fast-forward pull if already cloned
        res = subprocess.run(
            ["git", "-C", str(target_dir), "pull", "--ff-only"],
            capture_output=True,
            text=True,
            timeout=45,
            env=env,
        )
        action = "updated"
    else:
        if target_dir.exists():
            raise ValueError(f"Directory '{safe_dir_name}' already exists without a git repository.")
        res = subprocess.run(
            ["git", "clone", "--depth", "1", "--no-tags", "--single-branch", canonical_url, str(target_dir)],
            capture_output=True,
            text=True,
            timeout=60,
            env=env,
        )
        action = "cloned"

    if res.returncode != 0:
        err_msg = (res.stderr or res.stdout or "Git clone failed").strip()
        raise RuntimeError(f"Git operation failed: {err_msg[:300]}")

    branch_res = subprocess.run(
        ["git", "-C", str(target_dir), "rev-parse", "--abbrev-ref", "HEAD"],
        capture_output=True,
        text=True,
        timeout=10,
        env=env,
    )
    branch = branch_res.stdout.strip() if branch_res.returncode == 0 else "main"

    return {
        "success": True,
        "action": action,
        "repo_name": f"{owner}/{repo}",
        "workspace_name": safe_dir_name,
        "workspace_path": str(target_dir),
        "branch": branch,
        "files": list_top_files(target_dir),
    }


def list_cloned_workspaces() -> List[Dict[str, Any]]:
    """Lists all isolated GitHub workspaces under WORKSPACES_ROOT."""
    WORKSPACES_ROOT.mkdir(parents=True, exist_ok=True)
    workspaces: List[Dict[str, Any]] = []
    for entry in sorted(WORKSPACES_ROOT.iterdir(), key=lambda p: p.name.lower()):
        if entry.is_dir() and not entry.name.startswith("."):
            workspaces.append({
                "workspace_name": entry.name,
                "workspace_path": str(entry.resolve()),
                "files": list_top_files(entry, limit=15),
            })
    return workspaces
