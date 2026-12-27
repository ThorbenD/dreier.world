#!/usr/bin/env bash
# Serves dist/ (with public/.htaccess) through a local Apache httpd on HTTP and
# HTTPS (self-signed) and asserts the redirect, 404, caching and header rules.
# Usage: npm run build && bash tests/htaccess/run.sh
# Env: HTTPD (default: httpd), MODDIR (default: /usr/libexec/apache2).
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
DIST="$ROOT/dist"
HTTPD="${HTTPD:-httpd}"
MODDIR="${MODDIR:-/usr/libexec/apache2}"
HTTP_PORT="${HTTP_PORT:-18080}"
HTTPS_PORT="${HTTPS_PORT:-18443}"
WORK="$(mktemp -d)"
trap 'kill "$(cat "$WORK/httpd.pid" 2>/dev/null)" 2>/dev/null; rm -rf "$WORK"' EXIT

[ -f "$DIST/index.html" ] || { echo "dist/ missing: run npm run build first"; exit 2; }
SLUG="$(ls "$DIST/read/blog" | grep -v index.html | head -1)"

openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj '/CN=dreier.world' \
  -keyout "$WORK/key.pem" -out "$WORK/cert.pem" >/dev/null 2>&1

cat >"$WORK/httpd.conf" <<EOF
ServerRoot "$WORK"
PidFile "$WORK/httpd.pid"
ErrorLog "$WORK/error.log"
Mutex file:$WORK default
DefaultRuntimeDir "$WORK"
ServerName dreier.world
Listen 127.0.0.1:$HTTP_PORT
Listen 127.0.0.1:$HTTPS_PORT
LoadModule mpm_prefork_module $MODDIR/mod_mpm_prefork.so
LoadModule authz_core_module $MODDIR/mod_authz_core.so
LoadModule unixd_module $MODDIR/mod_unixd.so
LoadModule mime_module $MODDIR/mod_mime.so
LoadModule dir_module $MODDIR/mod_dir.so
LoadModule alias_module $MODDIR/mod_alias.so
LoadModule rewrite_module $MODDIR/mod_rewrite.so
LoadModule headers_module $MODDIR/mod_headers.so
LoadModule expires_module $MODDIR/mod_expires.so
LoadModule setenvif_module $MODDIR/mod_setenvif.so
LoadModule deflate_module $MODDIR/mod_deflate.so
LoadModule filter_module $MODDIR/mod_filter.so
LoadModule ssl_module $MODDIR/mod_ssl.so
TypesConfig /dev/null
DocumentRoot "$DIST"
<Directory "$DIST">
  AllowOverride All
  Require all granted
</Directory>
<VirtualHost *:$HTTPS_PORT>
  SSLEngine on
  SSLCertificateFile "$WORK/cert.pem"
  SSLCertificateKeyFile "$WORK/key.pem"
</VirtualHost>
EOF

cp "$ROOT/public/.htaccess" "$DIST/.htaccess"
node "$ROOT/tools/deploy/csp-hashes.mjs" "$DIST" || { echo "FAIL csp-hashes.mjs"; exit 1; }
"$HTTPD" -f "$WORK/httpd.conf" -k start || { cat "$WORK/error.log"; exit 2; }
sleep 1

fails=0
req() { # req <http|https> <host> <path>  -> prints headers
  local scheme=$1 host=$2 path=$3 port=$HTTP_PORT
  [ "$scheme" = https ] && port=$HTTPS_PORT
  curl -sk -o /dev/null -D - --resolve "$host:$port:127.0.0.1" "$scheme://$host:$port$path"
}
expect() { # expect <name> <headers> <regex>
  if grep -qiE "$3" <<<"$2"; then echo "PASS $1"; else echo "FAIL $1 (wanted /$3/)"; fails=$((fails+1)); fi
}

expect "post with slash -> 200"        "$(req https dreier.world /read/blog/$SLUG/)" '^HTTP/[0-9.]+ 200'
r="$(req https dreier.world /read/blog/$SLUG)"
expect "post without slash -> 301"     "$r" '^HTTP/[0-9.]+ 301'
expect "  ...to canonical https slash" "$r" "^location: https://dreier\.world/read/blog/$SLUG/"
expect "/de/ -> 200"                   "$(req https dreier.world /de/)" '^HTTP/[0-9.]+ 200'
r="$(req https dreier.world /no/such/page)"
expect "unknown path -> 404"           "$r" '^HTTP/[0-9.]+ 404'
r="$(req http dreier.world /read/cv/)"
expect "http -> 301"                   "$r" '^HTTP/[0-9.]+ 301'
expect "  ...to https apex"            "$r" '^location: https://dreier\.world/read/cv/'
r="$(req https www.dreier.world /read/cv/)"
expect "www -> 301"                    "$r" '^HTTP/[0-9.]+ 301'
expect "  ...to apex"                  "$r" '^location: https://dreier\.world/read/cv/'
r="$(req http www.dreier.world /read/blog/$SLUG)"
expect "http+www+no slash: one hop"    "$r" "^location: https://dreier\.world/read/blog/$SLUG/"
ASSET="$(ls "$DIST/_astro" | head -1)"
expect "/_astro immutable" "$(req https dreier.world /_astro/$ASSET)" '^cache-control: public, max-age=31536000, immutable'
r="$(req https dreier.world /)"
expect "CSP present"                   "$r" '^content-security-policy: .*default-src .self.'
expect "CSP no external origins"       "$(grep -i '^content-security-policy' <<<"$r" | grep -viE 'https?:|\*' || echo none)" '^content-security-policy'
# Every inline executable script on the search page must be allowed by hash.
r="$(req https dreier.world /read/search/)"
csp="$(grep -i '^content-security-policy' <<<"$r")"
for h in $(node -e '
const html=require("fs").readFileSync(process.argv[1],"utf8");
for (const m of html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g))
  console.log(require("crypto").createHash("sha256").update(m[1]).digest("base64"));' "$DIST/read/search/index.html"); do
  expect "inline script sha256-${h:0:8}... allowed" "$csp" "'sha256-${h//+/\\+}'"
done
expect "nosniff"                       "$r" '^x-content-type-options: nosniff'

rm -f "$DIST/.htaccess"
echo "failures: $fails"
[ "$fails" -eq 0 ]
