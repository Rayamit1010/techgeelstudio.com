#!/usr/bin/env bash
# Require an explicitly reviewed full source SHA before any fallback CI work.
set -euo pipefail
expected="${1:-}"
[[ "$expected" =~ ^[0-9a-f]{40}$ ]] || { echo "A full reviewed commit SHA is required" >&2; exit 64; }
actual="$(git rev-parse --verify HEAD)"
[[ "$actual" == "$expected" ]] || { echo "Checked-out source differs from reviewed commit" >&2; exit 65; }
git diff --quiet HEAD -- || { echo "Tracked source has local changes" >&2; exit 66; }
[[ -z "$(git status --porcelain --untracked-files=all)" ]] || { echo "Checkout is not clean" >&2; exit 66; }
printf 'CI_SOURCE_VERIFIED %s\n' "$actual"
