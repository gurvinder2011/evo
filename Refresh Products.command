#!/bin/zsh
ROOT="${0:A:h}"
cd "$ROOT"
NODE_BIN="$(command -v node)"
if [[ -z "$NODE_BIN" && -x /opt/homebrew/bin/node ]]; then NODE_BIN="/opt/homebrew/bin/node"; fi
if [[ -z "$NODE_BIN" && -x /usr/local/bin/node ]]; then NODE_BIN="/usr/local/bin/node"; fi
if [[ -z "$NODE_BIN" ]]; then
  print "Node.js is needed to refresh the product catalog."
  print "Install it from https://nodejs.org/ and run this file again."
else
  "$NODE_BIN" "$ROOT/scripts/refresh-catalog.mjs"
fi
print ""
read -r "?Press Return to close this window. "
