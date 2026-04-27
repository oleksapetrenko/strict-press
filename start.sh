#!/usr/bin/env bash
set -euo pipefail

# Firebase emulator requires Java 11+; use Corretto 25 if available
CORRETTO25="/Library/Java/JavaVirtualMachines/amazon-corretto-25.jdk/Contents/Home"
if [ -d "$CORRETTO25" ]; then
  export JAVA_HOME="$CORRETTO25"
fi

PIDS_DIR=".pids"
mkdir -p "$PIDS_DIR"

PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "Starting strict-press local stack..."
echo ""

# ── 1. Firebase emulators (Firestore + UI) ──────────────────────────────────
echo "→ Firebase emulators  (Firestore :8080, UI :4000)"
firebase emulators:start --only firestore \
  >"$PIDS_DIR/emulators.log" 2>&1 &
EMULATORS_PID=$!
echo "$EMULATORS_PID" > "$PIDS_DIR/emulators.pid"

# Wait for the Firestore emulator port to be ready
echo -n "  waiting for Firestore emulator"
for i in $(seq 1 30); do
  if nc -z localhost 8080 2>/dev/null; then break; fi
  echo -n "."
  sleep 1
done
echo " ready"

# ── 2. MCP server ────────────────────────────────────────────────────────────
echo "→ MCP server           (http://localhost:3000)"
PORT=3000 \
FIRESTORE_EMULATOR_HOST=localhost:8080 \
FIREBASE_PROJECT_ID=training-log-dev-1e0a4 \
  npm run dev --workspace=@strict-press/mcp-server \
  >"$PIDS_DIR/mcp.log" 2>&1 &
MCP_PID=$!
echo "$MCP_PID" > "$PIDS_DIR/mcp.pid"

# ── 3. Web dev server ────────────────────────────────────────────────────────
echo "→ Web dev server       (http://localhost:5173)"
npm run dev --workspace=@strict-press/web \
  >"$PIDS_DIR/web.log" 2>&1 &
WEB_PID=$!
echo "$WEB_PID" > "$PIDS_DIR/web.pid"

echo ""
echo "Stack running. Logs in $PIDS_DIR/"
echo "  emulators : tail -f $PIDS_DIR/emulators.log"
echo "  mcp       : tail -f $PIDS_DIR/mcp.log"
echo "  web       : tail -f $PIDS_DIR/web.log"
echo ""
echo "Run ./stop.sh to shut everything down."
