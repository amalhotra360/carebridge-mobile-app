#!/bin/zsh
set -e

echo "Preparing Metro watcher support for CareBridge..."

if command -v watchman >/dev/null 2>&1; then
  echo "Watchman is already installed."
  watchman watch-del-all >/dev/null 2>&1 || true
  echo "Done. You can run ./start-iphone.sh now."
  exit 0
fi

if ! command -v brew >/dev/null 2>&1; then
  echo "Homebrew is required to install Watchman."
  echo "Install Homebrew first: https://brew.sh"
  exit 1
fi

echo "Watchman is not installed. Homebrew may ask for your Mac password."
sudo mkdir -p "$HOME/Library/Caches/Homebrew"
sudo chown -R "$USER" /usr/local/Homebrew "$HOME/Library/Caches/Homebrew" /usr/local/var/homebrew 2>/dev/null || true

brew install watchman
watchman watch-del-all >/dev/null 2>&1 || true

echo "Watchman installed. You can run ./start-iphone.sh now."
