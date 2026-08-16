#!/bin/zsh
set -e

cd "$(dirname "$0")"

LOCAL_NODE_BIN="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin"
if [[ -d "$LOCAL_NODE_BIN" ]]; then
  export PATH="$LOCAL_NODE_BIN:$PATH"
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js was not found. Install it from https://nodejs.org and run this script again."
  exit 1
fi

export HOME="${CAREBRIDGE_EXPO_HOME:-/private/tmp/carebridge-expo-home}"
export EXPO_NO_TELEMETRY=1
mkdir -p "$HOME"

ulimit -n 65536 2>/dev/null || true

PORT="${EXPO_PORT:-8082}"

echo "Starting CareBridge for Expo Go..."
echo "Keep this terminal open, then scan the QR code or enter the exp:// LAN URL in Expo Go."
echo "Using Expo port $PORT."

if ! command -v watchman >/dev/null 2>&1; then
  echo ""
  echo "Note: Watchman is not installed. If Metro exits with 'EMFILE: too many open files, watch', run:"
  echo "  ./fix-metro-watchman.sh"
  echo "Then run ./start-iphone.sh again."
  echo ""
fi

if [[ ! -x "./node_modules/.bin/expo" ]]; then
  echo "Installing dependencies first..."
  CI=1 PNPM_CONFIG_CONFIRM_MODULES_PURGE=false npx --yes pnpm install --no-frozen-lockfile
fi

./node_modules/.bin/expo start --host lan --port "$PORT" --clear
