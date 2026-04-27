#!/usr/bin/env bash
set -euo pipefail

PIDS_DIR=".pids"

if [ ! -d "$PIDS_DIR" ]; then
  echo "Nothing to stop ($PIDS_DIR not found)."
  exit 0
fi

stop_pid() {
  local name="$1"
  local pidfile="$PIDS_DIR/$name.pid"
  if [ ! -f "$pidfile" ]; then return; fi

  local pid
  pid=$(cat "$pidfile")
  if kill -0 "$pid" 2>/dev/null; then
    echo "→ Stopping $name (PID $pid)"
    # Kill the process group so child processes are cleaned up too
    local pgid
    pgid=$(ps -o pgid= -p "$pid" 2>/dev/null | tr -d ' ') || true
    if [ -n "$pgid" ] && [ "$pgid" != "0" ]; then
      kill -- "-$pgid" 2>/dev/null || true
    fi
    kill "$pid" 2>/dev/null || true
  else
    echo "→ $name already stopped"
  fi
  rm -f "$pidfile"
}

stop_pid web
stop_pid mcp
stop_pid emulators

echo ""
echo "All services stopped."
