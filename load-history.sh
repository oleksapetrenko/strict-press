#!/usr/bin/env bash
# Load historical training sessions from Apple Journal export into Firestore.
#
# Usage:
#   ./load-history.sh --local  [--dry-run] [--username NAME] [--display-name "Full Name"]
#   ./load-history.sh --prod   [--dry-run] [--username NAME] [--display-name "Full Name"]
#
# --local  writes to the Firestore emulator (must be running on :8080 — run ./start.sh first)
# --prod   writes to the real Firestore project (training-log-dev-1e0a4)
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# ── Fixed values for this project ─────────────────────────────────────────────
PROJECT_ID="training-log-dev-1e0a4"
KEY_FILE="$SCRIPT_DIR/training-log-dev-1e0a4-firebase-adminsdk-fbsvc-f9f345da9a.json"
INPUT_DIR="$SCRIPT_DIR/AppleJournalEntries/AppleJournalEntries/Entries"
USER_UID="8MsvlVMKzUgtyLeeQIHQvt9FUE13"
DEFAULT_USERNAME="opetre"

# ── Parse flags ────────────────────────────────────────────────────────────────
TARGET=""
DRY_RUN=false
USERNAME="$DEFAULT_USERNAME"
DISPLAY_NAME=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --local)        TARGET="local";         shift ;;
    --prod)         TARGET="prod";          shift ;;
    --dry-run)      DRY_RUN=true;           shift ;;
    --username)     USERNAME="$2";          shift 2 ;;
    --display-name) DISPLAY_NAME="$2";      shift 2 ;;
    *) echo "Unknown flag: $1"; exit 1 ;;
  esac
done

if [ -z "$TARGET" ]; then
  echo "Error: specify --local or --prod"
  echo "Usage: $0 --local [--dry-run]"
  echo "       $0 --prod  [--dry-run]"
  exit 1
fi

# ── Validate prerequisites ─────────────────────────────────────────────────────
if [ ! -f "$KEY_FILE" ]; then
  echo "Error: service-account key not found at $KEY_FILE"
  exit 1
fi

if [ ! -d "$INPUT_DIR" ]; then
  echo "Error: input directory not found at $INPUT_DIR"
  echo "Extract AppleJournalEntries.zip first."
  exit 1
fi

ENTRY_COUNT=$(ls "$INPUT_DIR"/*.html 2>/dev/null | wc -l | tr -d ' ')
echo "Found $ENTRY_COUNT HTML files in $INPUT_DIR"

# ── Set up environment ─────────────────────────────────────────────────────────
if [ "$TARGET" = "local" ]; then
  if ! nc -z localhost 8080 2>/dev/null; then
    echo "Error: Firestore emulator is not running on :8080."
    echo "Run ./start.sh first, then retry."
    exit 1
  fi
  export FIRESTORE_EMULATOR_HOST="localhost:8080"
  echo "Target: LOCAL emulator (localhost:8080)"
else
  unset FIRESTORE_EMULATOR_HOST 2>/dev/null || true
  echo "Target: PRODUCTION Firestore ($PROJECT_ID)"
fi

# ── Build migrate args ─────────────────────────────────────────────────────────
MIGRATE_ARGS=(
  --project    "$PROJECT_ID"
  --key        "$KEY_FILE"
  --input-dir  "$INPUT_DIR"
  --uid        "$USER_UID"
  --username   "$USERNAME"
)
[ -n "$DISPLAY_NAME" ] && MIGRATE_ARGS+=(--display-name "$DISPLAY_NAME")
[ "$DRY_RUN" = true ]  && MIGRATE_ARGS+=(--dry-run)

# ── Run ────────────────────────────────────────────────────────────────────────
echo ""
if [ "$DRY_RUN" = true ]; then
  echo "DRY RUN — nothing will be written."
else
  echo "WARNING: this will write data to $TARGET Firestore."
  echo "Press Enter to continue, or Ctrl-C to abort."
  read -r
fi
echo ""

cd "$SCRIPT_DIR"
npx ts-node --project scripts/tsconfig.json scripts/src/migrate.ts "${MIGRATE_ARGS[@]}"
