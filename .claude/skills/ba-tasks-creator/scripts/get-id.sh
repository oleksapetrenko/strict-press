#!/usr/bin/env bash
# get-id.sh
# Usage: bash get-id.sh [breakdown_root]
# breakdown_root defaults to .sdlc-cgen/breakdown

BREAKDOWN_DIR="${1:-.sdlc-cgen/breakdown}"

if [ ! -d "$BREAKDOWN_DIR" ]; then
  echo "F-001"
  exit 0
fi

LAST=$(find "$BREAKDOWN_DIR" -maxdepth 1 -mindepth 1 -type d -name 'F-[0-9][0-9][0-9]*' \
  | grep -oE 'F-[0-9]+' \
  | grep -oE '[0-9]+' \
  | sort -n \
  | tail -1)

if [ -z "$LAST" ]; then
  echo "F-001"
else
  NEXT=$(printf "%03d" $((10#$LAST + 1)))
  echo "F-$NEXT"
fi