#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

cleanup() {
  echo ""
  echo "Stopping server and client..."
  kill 0 2>/dev/null || true
}
trap cleanup EXIT INT TERM

if ! lsof -i:27017 >/dev/null 2>&1; then
  echo "Starting MongoDB (/Users/mc/mongodb/bin/mongod)..."
  mkdir -p /Users/mc/mongodb/data
  /Users/mc/mongodb/bin/mongod --dbpath /Users/mc/mongodb/data >/dev/null 2>&1 &
  sleep 2
fi

echo "Starting StockFlow backend (http://localhost:3001)..."
(cd "$ROOT_DIR/server" && npm run dev) &

echo "Starting StockFlow frontend (http://localhost:5173)..."
(cd "$ROOT_DIR/client" && npm run dev) &

wait
