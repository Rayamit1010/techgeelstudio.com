#!/usr/bin/env python3
"""Compare a filtered Hostinger audit snapshot with the checked-out repository."""

from __future__ import annotations

import hashlib
import json
import os
import posixpath
from datetime import datetime, timezone
from pathlib import Path


AUDIT_ROOT = Path(os.environ.get("AUDIT_OUTPUT", "audit-output"))
MANIFEST_PATH = AUDIT_ROOT / "hostinger-manifest.json"
SNAPSHOT_ROOT = AUDIT_ROOT / "source"
REPO_ROOT = Path(os.environ.get("GITHUB_WORKSPACE", ".")).resolve()

MAPPINGS = (
    ("public_html/api/", "backend/"),
    ("public_html/social-autopilot/", "social-autopilot/"),
)
SOURCE_EXTENSIONS = {
    ".php", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx",
    ".css", ".scss", ".sass", ".less", ".html", ".htm", ".xml",
    ".json", ".yml", ".yaml", ".md", ".txt", ".sh", ".py",
}
SOURCE_NAMES = {
    "artisan", "composer.json", "composer.lock", "package.json",
    "package-lock.json", "pnpm-lock.yaml", "yarn.lock", ".htaccess",
}
IGNORED_PARTS = {
    ".git", "node_modules", "vendor", "storage", ".next", "_next",
    "dist", "build", "coverage", "logs", "uploads", "backup", "backups",
}
BLOCKED_NAMES = {
    ".env", ".npmrc", ".pypirc", ".netrc", "auth.json", "wp-config.php",
}


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def normalise_text(data: bytes) -> str:
    return data.decode("utf-8", "replace").replace("\r\n", "\n").rstrip() + "\n"


def map_server_to_repo(server_path: str) -> str | None:
    for server_prefix, repo_prefix in MAPPINGS:
        if server_path.startswith(server_prefix):
            return repo_prefix + server_path[len(server_prefix):]
    return None


def map_repo_to_server(repo_path: str) -> str | None:
    for server_prefix, repo_prefix in MAPPINGS:
        if repo_path.startswith(repo_prefix):
            return server_prefix + repo_path[len(repo_prefix):]
    return None


def repo_source_candidate(relative_path: str) -> bool:
    parts = relative_path.split("/")
    if any(part.lower() in IGNORED_PARTS for part in parts):
        return False
    name = parts[-1]
    lowered = name.lower()
    if lowered in BLOCKED_NAMES or lowered.startswith(".env."):
        return False
    extension = posixpath.splitext(lowered)[1]
    return lowered in {item.lower() for item in SOURCE_NAMES} or extension in SOURCE_EXTENSIONS


def sorted_unique(values):
    return sorted(set(values), key=str.lower)


def render_section(title: str, values: list[str], limit: int = 250) -> list[str]:
    lines = [f"## {title}", ""]
    if not values:
        return lines + ["None.", ""]
    for value in values[:limit]:
        lines.append(f"- \`{value}\`")
    if len(values) > limit:
        lines.append(f"- …and {len(values) - limit} more")
    lines.append("")
    return lines


def main() -> int:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    manifest_records = {item["path"]: item for item in manifest["files"]}
    server_paths = set(manifest_records)

    exact = []
    format_only = []
    changed = []
    server_only = []
    unavailable_for_content_compare = []

    for server_path, record in manifest_records.items():
        repo_path = map_server_to_repo(server_path)
        if repo_path is None:
            continue
        if not record.get("snapshot"):
            if record.get("snapshot_reason") in {"total_size_cap", "download_error"}:
                unavailable_for_content_compare.append(server_path)
            continue

        snapshot_file = SNAPSHOT_ROOT.joinpath(*server_path.split("/"))
        repo_file = REPO_ROOT.joinpath(*repo_path.split("/"))

        if not repo_file.is_file():
            server_only.append(server_path)
            continue
        if not snapshot_file.is_file():
            unavailable_for_content_compare.append(server_path)
            continue

        server_data = snapshot_file.read_bytes()
        repo_data = repo_file.read_bytes()
        if sha256(server_data) == sha256(repo_data):
            exact.append(repo_path)
        elif normalise_text(server_data) == normalise_text(repo_data):
            format_only.append(repo_path)
        else:
            changed.append(repo_path)

    github_only = []
    for _, repo_prefix in MAPPINGS:
        local_root = REPO_ROOT / repo_prefix.rstrip("/")
        if not local_root.is_dir():
            continue
        for path in local_root.rglob("*"):
            if not path.is_file():
                continue
            repo_path = path.relative_to(REPO_ROOT).as_posix()
            if not repo_source_candidate(repo_path):
                continue
            server_path = map_repo_to_server(repo_path)
            if server_path and server_path not in server_paths:
                github_only.append(repo_path)

    root_server_php = sorted_unique(
        path for path in server_paths
        if posixpath.dirname(path) == "public_html" and path.lower().endswith(".php")
    )

    email_route_prefix = "public_html/dashboard/email/"
    email_server_files = sorted_unique(
        path for path in server_paths if path.startswith(email_route_prefix)
    )
    email_repo_source = "frontend/app/dashboard/email/page.tsx"
    email_status = {
        "server_route_exists": bool(email_server_files),
        "server_route_file_count": len(email_server_files),
        "github_source_exists": (REPO_ROOT / email_repo_source).is_file(),
        "github_source_path": email_repo_source,
        "note": (
            "The server contains compiled Next.js output. Feature-level parity "
            "requires comparing the page source to the referenced client chunks."
        ),
    }

    result = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "repository_commit": os.environ.get("GITHUB_SHA", ""),
        "server_manifest_summary": manifest["summary"],
        "comparison": {
            "exact_matches": sorted_unique(exact),
            "format_only_differences": sorted_unique(format_only),
            "substantive_changes": sorted_unique(changed),
            "server_only_mapped_source": sorted_unique(server_only),
            "github_only_mapped_source": sorted_unique(github_only),
            "unavailable_for_content_compare": sorted_unique(unavailable_for_content_compare),
            "unmapped_root_php": root_server_php,
        },
        "email_dashboard": email_status,
    }

    comparison_path = AUDIT_ROOT / "comparison.json"
    comparison_path.write_text(json.dumps(result, indent=2), encoding="utf-8")

    counts = {key: len(value) for key, value in result["comparison"].items()}
    lines = [
        "# Hostinger vs GitHub Comparison",
        "",
        f"- Repository commit: \`{result['repository_commit']}\`",
        f"- Server files inventoried: **{manifest['summary']['files_inventoried']}**",
        f"- Exact source matches: **{counts['exact_matches']}**",
        f"- Formatting-only differences: **{counts['format_only_differences']}**",
        f"- Substantive source changes: **{counts['substantive_changes']}**",
        f"- Server-only mapped source files: **{counts['server_only_mapped_source']}**",
        f"- GitHub-only mapped source files: **{counts['github_only_mapped_source']}**",
        f"- Unmapped root PHP files: **{counts['unmapped_root_php']}**",
        "",
        "The comparison maps \`public_html/api/\` to \`backend/\` and "
        "\`public_html/social-autopilot/\` to \`social-autopilot/\`.",
        "Compiled Next.js deployment output is inventoried separately from source.",
        "",
    ]
    lines += render_section("Substantive source changes", result["comparison"]["substantive_changes"])
    lines += render_section("Server-only mapped source", result["comparison"]["server_only_mapped_source"])
    lines += render_section("GitHub-only mapped source", result["comparison"]["github_only_mapped_source"])
    lines += render_section("Unmapped root PHP files", result["comparison"]["unmapped_root_php"])
    lines += [
        "## Email dashboard",
        "",
        f"- Server route exists: **{email_status['server_route_exists']}**",
        f"- Server route files: **{email_status['server_route_file_count']}**",
        f"- GitHub source exists: **{email_status['github_source_exists']}**",
        f"- GitHub source: \`{email_status['github_source_path']}\`",
        f"- Note: {email_status['note']}",
        "",
    ]

    report_path = AUDIT_ROOT / "comparison.md"
    report_path.write_text("\n".join(lines), encoding="utf-8")
    print(json.dumps(counts, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
