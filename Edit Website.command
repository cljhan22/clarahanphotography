#!/bin/zsh
# Double-click to open the website editor. Close this window when you're done.
cd "$(dirname "$0")" || exit 1
export PATH="$HOME/.local/node/bin:$HOME/.local/bin:$PATH"
clear
echo "Opening your website editor. Keep this window open while you edit."
echo "When you're finished, just close it."
echo
[ -d node_modules ] || npm install
npm run --silent edit
