#!/usr/bin/env bash
set -euo pipefail
for file in index records dashboard contributions layout patch-notes; do
    node --check "worker/$file.js"
    install -D -m 0644 "worker/$file.js" "dist/server/$file.js"
done
install -D -m 0644 .openai/hosting.json dist/.openai/hosting.json
