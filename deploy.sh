#!/usr/bin/env bash
# deploy.sh — deploy training-log components to Firebase + Cloud Run
#
# Usage:
#   ./deploy.sh                          # deploy everything
#   ./deploy.sh --only rules             # Firestore rules + indexes
#   ./deploy.sh --only web               # SvelteKit → Firebase Hosting
#   ./deploy.sh --only mcp               # MCP server → Cloud Run
#   ./deploy.sh --only rules,web         # comma-separated combination
#   ./deploy.sh --dry-run                # print commands, don't execute
#   ./deploy.sh --region us-central1     # override Cloud Run region (default: europe-west1)

set -euo pipefail

# ── Config ────────────────────────────────────────────────────────────────────

PROJECT="training-log-dev-1e0a4"
REGION="${REGION:-europe-west1}"
MCP_SERVICE="strict-press-mcp"
MCP_IMAGE="gcr.io/${PROJECT}/${MCP_SERVICE}"

# ── Argument parsing ──────────────────────────────────────────────────────────

DEPLOY_RULES=true
DEPLOY_WEB=true
DEPLOY_MCP=true
DRY_RUN=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    --only)
      DEPLOY_RULES=false; DEPLOY_WEB=false; DEPLOY_MCP=false
      IFS=',' read -ra targets <<< "$2"
      for t in "${targets[@]}"; do
        case "$t" in
          rules) DEPLOY_RULES=true ;;
          web)   DEPLOY_WEB=true ;;
          mcp)   DEPLOY_MCP=true ;;
          *) echo "Unknown target: $t  (valid: rules, web, mcp)" >&2; exit 1 ;;
        esac
      done
      shift 2 ;;
    --dry-run) DRY_RUN=true; shift ;;
    --region)  REGION="$2"; shift 2 ;;
    *) echo "Unknown flag: $1" >&2; exit 1 ;;
  esac
done

# ── Helpers ───────────────────────────────────────────────────────────────────

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

info()  { echo "▸ $*"; }
ok()    { echo "✓ $*"; }
warn()  { echo "⚠ $*" >&2; }

run() {
  if [[ "$DRY_RUN" == true ]]; then
    echo "  [dry-run] $*"
  else
    "$@"
  fi
}

require_cmd() {
  if ! command -v "$1" &>/dev/null; then
    echo "Error: '$1' not found. Install it and try again." >&2
    exit 1
  fi
}

# ── Prerequisites ─────────────────────────────────────────────────────────────

require_cmd node
require_cmd npm

if [[ "$DEPLOY_RULES" == true || "$DEPLOY_WEB" == true ]]; then
  require_cmd firebase
fi

if [[ "$DEPLOY_MCP" == true ]]; then
  require_cmd gcloud
fi

# ── 1. Firestore rules + indexes ──────────────────────────────────────────────

deploy_rules() {
  info "Deploying Firestore rules and indexes…"
  run firebase deploy \
    --only firestore:rules,firestore:indexes \
    --project "$PROJECT"
  ok "Firestore rules deployed"
}

# ── 2. SvelteKit web app → Firebase Hosting ───────────────────────────────────

deploy_web() {
  info "Building web app…"

  local env_file="packages/web/.env"
  if [[ ! -f "$env_file" ]]; then
    echo "Error: $env_file not found." >&2
    echo "  Copy packages/web/.env.example → packages/web/.env and fill in VITE_FIREBASE_API_KEY + VITE_FIREBASE_APP_ID." >&2
    exit 1
  fi

  run npm run build --workspace=@strict-press/web

  info "Deploying to Firebase Hosting…"
  run firebase deploy \
    --only hosting \
    --project "$PROJECT"
  ok "Web app deployed to https://${PROJECT}.web.app"
}

# ── 3. MCP server → Cloud Run ─────────────────────────────────────────────────

deploy_mcp() {
  info "Building and pushing MCP server image…"

  # cloudbuild.yaml passes the image tag as a substitution so the Dockerfile
  # can be in packages/mcp-server/ while the build context is the repo root
  if ! run gcloud builds submit . \
    --project "$PROJECT" \
    --config cloudbuild.yaml \
    --substitutions "_IMAGE=${MCP_IMAGE}"; then
    echo "Error: Cloud Build failed — aborting deploy." >&2
    exit 1
  fi

  info "Deploying MCP server to Cloud Run (${REGION})…"
  run gcloud run deploy "$MCP_SERVICE" \
    --project "$PROJECT" \
    --region "$REGION" \
    --image "$MCP_IMAGE" \
    --platform managed \
    --allow-unauthenticated \
    --set-env-vars "GOOGLE_CLOUD_PROJECT=${PROJECT}" \
    --min-instances 0 \
    --max-instances 3 \
    --memory 512Mi \
    --cpu 1 \
    --timeout 60s \
    --concurrency 80

  if [[ "$DRY_RUN" == false ]]; then
    local url
    url=$(gcloud run services describe "$MCP_SERVICE" \
      --project "$PROJECT" \
      --region "$REGION" \
      --format "value(status.url)" 2>/dev/null || true)
    ok "MCP server deployed → ${url}/u/<your-token>"
  else
    ok "MCP server deploy (dry-run)"
  fi
}

# ── Main ──────────────────────────────────────────────────────────────────────

echo ""
echo "═══════════════════════════════════════════"
echo " Training Log — deploy"
echo " Project : $PROJECT"
echo " Region  : $REGION"
[[ "$DRY_RUN" == true ]] && echo " Mode    : DRY RUN"
echo "═══════════════════════════════════════════"
echo ""

[[ "$DEPLOY_RULES" == true ]] && deploy_rules && echo ""
[[ "$DEPLOY_WEB"   == true ]] && deploy_web   && echo ""
[[ "$DEPLOY_MCP"   == true ]] && deploy_mcp   && echo ""

echo "Done."
