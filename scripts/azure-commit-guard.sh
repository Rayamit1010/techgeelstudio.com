#!/usr/bin/env bash
# Run only in an isolated Azure validation checkout.
set -euo pipefail
expected="${EXPECTED_COMMIT:-}"
reported="${BUILD_SOURCEVERSION:-}"
if [[ ! "$expected" =~ ^[0-9a-f]{40}$ ]]; then
  echo "Expected a full lowercase Git commit SHA." >&2
  exit 2
fi
if [[ "$reported" != "$expected" ]]; then
  echo "Azure build source version does not match requested revision." >&2
  exit 3
fi
actual="$(git rev-parse --verify HEAD)"
if [[ "$actual" != "$expected" ]]; then
  echo "Checkout does not match requested revision." >&2
  exit 4
fi
printf 'Verified exact validation commit: %s\n' "$actual"
