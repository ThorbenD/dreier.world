#!/usr/bin/env bash
# Uploads the built site (dist/) to the webspace and deletes stale files
# in the target folder only.
#
# Env:
#   DEPLOY_METHOD  rsync (SSH, default) | sftp (lftp mirror, fallback without shell)
#   DEPLOY_HOST    SSH/SFTP host; "local" copies to a local path (tests only)
#   DEPLOY_USER    SSH/SFTP user
#   DEPLOY_PORT    default 22
#   DEPLOY_PATH    target folder of dreier.world on the webspace, e.g. /dreier-world
#   DEPLOY_PASSWORD  sftp only, if no SSH key is used
#   DRY_RUN        1 = show what would change, change nothing
#   DIST           default dist
set -euo pipefail

DIST="${DIST:-dist}"
METHOD="${DEPLOY_METHOD:-rsync}"
HOST="${DEPLOY_HOST:-}"
TARGET="${DEPLOY_PATH:-}"
PORT="${DEPLOY_PORT:-22}"
DRY="${DRY_RUN:-0}"

die() { echo "deploy: $*" >&2; exit 1; }

# Guards: --delete must never run against a webspace root, home or parent dir.
case "$TARGET" in
  ""|"/"|"."|"./"|"~"|"~/"|*"/.."|*"/../"*|".."*) die "refusing DEPLOY_PATH='$TARGET': must name a dedicated site folder" ;;
esac
[ -n "$HOST" ] || die "DEPLOY_HOST is not set"
[ -f "$DIST/index.html" ] || die "$DIST/index.html missing: build first"
[ -f "$DIST/.htaccess" ] || die "$DIST/.htaccess missing: build first"
TARGET="${TARGET%/}"

case "$METHOD" in
  rsync)
    args=(-rlvz --checksum --delete --delay-updates --filter='P .well-known/')
    [ "$DRY" = 1 ] && args+=(--dry-run)
    if [ "$HOST" = local ]; then
      dest="$TARGET/"
    else
      args+=(-e "ssh -p $PORT -o BatchMode=yes -o StrictHostKeyChecking=yes")
      dest="${DEPLOY_USER:?DEPLOY_USER is not set}@$HOST:$TARGET/"
    fi
    rsync "${args[@]}" "$DIST/" "$dest"
    ;;
  sftp)
    [ "$HOST" != local ] || die "sftp method needs a real host"
    mirror="mirror --reverse --delete --verbose --exclude-glob .well-known/"
    [ "$DRY" = 1 ] && mirror="$mirror --dry-run"
    # Password via env (not argv); host key must already be in known_hosts.
    LFTP_PASSWORD="${DEPLOY_PASSWORD:-}" lftp -e "set sftp:connect-program 'ssh -a -x -o StrictHostKeyChecking=yes'; set net:max-retries 2; \
open --env-password -u ${DEPLOY_USER:?DEPLOY_USER is not set} -p $PORT sftp://$HOST; $mirror $DIST/ $TARGET/; bye"
    ;;
  *) die "unknown DEPLOY_METHOD '$METHOD' (rsync|sftp)" ;;
esac
echo "deploy: done ($METHOD, dry run: $DRY)"
