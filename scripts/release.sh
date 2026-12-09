#!/usr/bin/env bash
# Build & deploy this site to Cloudflare Pages.
# Single source of truth: GitHub Actions only calls this script; the same
# script can be run locally.
#
#   ./scripts/release.sh               build + deploy (branch = current git branch)
#   ./scripts/release.sh --build-only  build only (no Cloudflare access)
#
# Auth: CLOUDFLARE_API_TOKEN (CI), or a local `wrangler login` session.
# Deploys to the `main` branch are production deployments; any other branch
# becomes a preview deployment (<branch>.<project>.pages.dev).
set -euo pipefail

# ---- per-project settings -------------------------------------------------
PROJECT_NAME="my-esthe"
OUTPUT_DIR="build"
# Facetherapie Cloudflare account. Deploys to any other account are refused.
EXPECTED_ACCOUNT_ID="4c341c70833123891d3c50ceaa0afb10"
WRANGLER="npx --yes wrangler@4.172.1"
install_deps() { npx --yes yarn@1.22.22 install --frozen-lockfile; }
run_build()    { npx --yes yarn@1.22.22 build; }
# ---------------------------------------------------------------------------

cd "$(dirname "$0")/.."

build_only=false
for arg in "$@"; do
  case "$arg" in
    --build-only) build_only=true ;;
    *) echo "unknown option: $arg" >&2; exit 2 ;;
  esac
done

install_deps
run_build
test -f "$OUTPUT_DIR/index.html" || { echo "build output missing: $OUTPUT_DIR/index.html" >&2; exit 1; }
rm -f "$OUTPUT_DIR/CNAME"   # GitHub Pages only
echo "build ok: $OUTPUT_DIR ($(find "$OUTPUT_DIR" -type f | wc -l | tr -d ' ') files)"
$build_only && exit 0

if [[ -n "${CLOUDFLARE_ACCOUNT_ID:-}" && "$CLOUDFLARE_ACCOUNT_ID" != "$EXPECTED_ACCOUNT_ID" ]]; then
  echo "CLOUDFLARE_ACCOUNT_ID does not match the Facetherapie account; refusing to deploy." >&2
  exit 1
fi
export CLOUDFLARE_ACCOUNT_ID="$EXPECTED_ACCOUNT_ID"

if [[ "${CI:-}" == "true" && -z "${CLOUDFLARE_API_TOKEN:-}" ]]; then
  echo "CLOUDFLARE_API_TOKEN secret is not set for this repository." >&2
  exit 1
fi

branch="${DEPLOY_BRANCH:-${GITHUB_HEAD_REF:-${GITHUB_REF_NAME:-$(git rev-parse --abbrev-ref HEAD)}}}"
commit="${GITHUB_SHA:-$(git rev-parse HEAD)}"
if [[ "${CI:-}" != "true" && "$branch" == "main" && -n "$(git status --porcelain)" ]]; then
  echo "working tree is dirty; commit before deploying to production." >&2
  exit 1
fi

$WRANGLER pages deploy "$OUTPUT_DIR" \
  --project-name "$PROJECT_NAME" \
  --branch "$branch" \
  --commit-hash "$commit" \
  --commit-message "$(git log -1 --format=%s "$commit" 2>/dev/null || echo release)"
