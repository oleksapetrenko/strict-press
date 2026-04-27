#!/usr/bin/env bash
# Step 3 of AI re-normalization workflow:
# Load sessions-normalized.json (produced by Claude) into Firestore.
#
# Usage:
#   ./load-dump.sh --local  [--dry-run] [--input sessions-normalized.json]
#   ./load-dump.sh --prod   [--dry-run] [--input sessions-normalized.json]
#
# --local  writes to the Firestore emulator (must be running on :8080)
# --prod   writes to the real Firestore project
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Firebase emulator requires Java 11+; use Corretto 25 if available
CORRETTO25="/Library/Java/JavaVirtualMachines/amazon-corretto-25.jdk/Contents/Home"
if [ -d "$CORRETTO25" ]; then
  export JAVA_HOME="$CORRETTO25"
fi

# ── Fixed values ───────────────────────────────────────────────────────────────
PROJECT_ID="training-log-dev-1e0a4"
KEY_FILE="$SCRIPT_DIR/training-log-dev-1e0a4-firebase-adminsdk-fbsvc-f9f345da9a.json"
USER_UID="8MsvlVMKzUgtyLeeQIHQvt9FUE13"
DEFAULT_USERNAME="opetre"
DEFAULT_INPUT="$SCRIPT_DIR/sessions-normalized.json"

# ── Parse flags ────────────────────────────────────────────────────────────────
TARGET=""
DRY_RUN=false
USERNAME="$DEFAULT_USERNAME"
DISPLAY_NAME=""
INPUT_FILE="$DEFAULT_INPUT"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --local)        TARGET="local";          shift ;;
    --prod)         TARGET="prod";           shift ;;
    --dry-run)      DRY_RUN=true;            shift ;;
    --username)     USERNAME="$2";           shift 2 ;;
    --display-name) DISPLAY_NAME="$2";       shift 2 ;;
    --input)        INPUT_FILE="$2";         shift 2 ;;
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

if [ ! -f "$INPUT_FILE" ]; then
  echo "Error: input file not found at $INPUT_FILE"
  echo "Run ./export-sessions.sh and have Claude produce sessions-normalized.json first."
  exit 1
fi

SESSION_COUNT=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$INPUT_FILE','utf8')).length)" 2>/dev/null || echo "?")
echo "Found $SESSION_COUNT sessions in $INPUT_FILE"

# ── Set up environment ─────────────────────────────────────────────────────────
EMULATOR_STARTED=false

if [ "$TARGET" = "local" ] && [ "$DRY_RUN" = false ]; then
  export FIRESTORE_EMULATOR_HOST="localhost:8080"
  if nc -z localhost 8080 2>/dev/null; then
    echo "Target: LOCAL emulator (localhost:8080) — already running"
  else
    echo "Target: LOCAL emulator (localhost:8080) — starting..."
    mkdir -p "$SCRIPT_DIR/.pids"
    firebase emulators:start --only firestore \
      --project "$PROJECT_ID" \
      >"$SCRIPT_DIR/.pids/emulators-dump.log" 2>&1 &
    EMULATOR_PID=$!
    echo "$EMULATOR_PID" > "$SCRIPT_DIR/.pids/emulators-dump.pid"
    EMULATOR_STARTED=true

    echo -n "  waiting for Firestore emulator"
    for i in $(seq 1 30); do
      if nc -z localhost 8080 2>/dev/null; then break; fi
      echo -n "."
      sleep 1
    done
    if ! nc -z localhost 8080 2>/dev/null; then
      echo ""
      echo "Error: Firestore emulator did not start within 30s."
      echo "Check $SCRIPT_DIR/.pids/emulators-dump.log for details."
      exit 1
    fi
    echo " ready"
  fi
elif [ "$DRY_RUN" = true ]; then
  echo "Target: DRY RUN — no Firestore connection needed"
else
  unset FIRESTORE_EMULATOR_HOST 2>/dev/null || true
  echo "Target: PRODUCTION Firestore ($PROJECT_ID)"
fi

# ── Build args ─────────────────────────────────────────────────────────────────
LOAD_ARGS=(
  --project  "$PROJECT_ID"
  --key      "$KEY_FILE"
  --input    "$INPUT_FILE"
  --uid      "$USER_UID"
  --username "$USERNAME"
)
[ -n "$DISPLAY_NAME" ] && LOAD_ARGS+=(--display-name "$DISPLAY_NAME")
[ "$DRY_RUN" = true ]  && LOAD_ARGS+=(--dry-run)

# ── Run ────────────────────────────────────────────────────────────────────────
echo ""
if [ "$DRY_RUN" = true ]; then
  echo "DRY RUN — nothing will be written."
else
  echo "WARNING: this will overwrite ALL session and lift data in $TARGET Firestore."
  echo "Press Enter to continue, or Ctrl-C to abort."
  read -r
fi
echo ""

cd "$SCRIPT_DIR"
npx ts-node --project scripts/tsconfig.json scripts/src/load-dump.ts "${LOAD_ARGS[@]}"

# Stop the emulator if this script started it
if [ "$EMULATOR_STARTED" = true ]; then
  echo ""
  echo "Stopping emulator (started by this script)..."
  kill "$EMULATOR_PID" 2>/dev/null || true
  rm -f "$SCRIPT_DIR/.pids/emulators-dump.pid"
fi
