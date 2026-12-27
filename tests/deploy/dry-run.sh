#!/usr/bin/env bash
# Exercises .github/scripts/deploy.sh against local temp dirs (no network):
# path guards refuse dangerous targets; rsync --delete stays inside the target.
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
DEPLOY="$ROOT/.github/scripts/deploy.sh"
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
fails=0
ok()   { echo "PASS $1"; }
bad()  { echo "FAIL $1"; fails=$((fails+1)); }

# Fake build output and a webspace with a sibling folder and a stale file.
mkdir -p "$WORK/dist/read" "$WORK/space/site/old" "$WORK/space/other"
echo home >"$WORK/dist/index.html"; echo rules >"$WORK/dist/.htaccess"; echo r >"$WORK/dist/read/index.html"
echo stale >"$WORK/space/site/old/stale.html"; echo keep >"$WORK/space/other/keep.html"
mkdir -p "$WORK/space/site/.well-known"; echo acme >"$WORK/space/site/.well-known/token"

run() { DIST="$WORK/dist" DEPLOY_HOST=local DEPLOY_METHOD=rsync "$@" bash "$DEPLOY" >"$WORK/out" 2>&1; }

for p in "" "/" "." "~" "./" "/a/../b" "$WORK/space/site/.."; do
  if run env DEPLOY_PATH="$p" DRY_RUN=1; then bad "refuses DEPLOY_PATH='$p'"; else ok "refuses DEPLOY_PATH='$p'"; fi
done
mv "$WORK/dist/.htaccess" "$WORK/htaccess.bak"
if run env DEPLOY_PATH="$WORK/space/site" DRY_RUN=1; then bad "refuses dist without .htaccess"; else ok "refuses dist without .htaccess"; fi
mv "$WORK/htaccess.bak" "$WORK/dist/.htaccess"

if run env DEPLOY_PATH="$WORK/space/site" DRY_RUN=1 && grep -q 'deleting old/stale.html' "$WORK/out" && [ -f "$WORK/space/site/old/stale.html" ]; then
  ok "dry run lists the stale delete and changes nothing"; else bad "dry run"; cat "$WORK/out"; fi

if run env DEPLOY_PATH="$WORK/space/site" DRY_RUN=0 && [ -f "$WORK/space/site/index.html" ] && [ ! -e "$WORK/space/site/old" ]; then
  ok "real run mirrors dist and removes stale files"; else bad "real run"; cat "$WORK/out"; fi
[ -f "$WORK/space/other/keep.html" ] && ok "sibling folder untouched" || bad "sibling folder untouched"
[ -f "$WORK/space/site/.well-known/token" ] && ok ".well-known protected" || bad ".well-known protected"

echo "failures: $fails"; [ "$fails" -eq 0 ]
