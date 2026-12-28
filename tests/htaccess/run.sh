#!/usr/bin/env bash
# Serves a copy of dist/ (with public/.htaccess) through a local Apache httpd on HTTP and
# HTTPS (self-signed) and asserts the redirect, 404, caching and header rules.
# Usage: npm run build && bash tests/htaccess/run.sh
# Env: HTTPD (default: httpd), MODDIR (default: /usr/libexec/apache2).
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SRC="$ROOT/dist"
HTTPD="${HTTPD:-httpd}"
MODDIR="${MODDIR:-/usr/libexec/apache2}"
HTTP_PORT="${HTTP_PORT:-18080}"
HTTPS_PORT="${HTTPS_PORT:-18443}"
WORK="$(mktemp -d)"
trap 'kill "$(cat "$WORK/httpd.pid" 2>/dev/null)" 2>/dev/null; rm -rf "$WORK"' EXIT

[ -f "$SRC/index.html" ] || { echo "dist/ missing: run npm run build first"; exit 2; }
# Work on a copy so dist/ (and its hashed .htaccess) stays as CI uploads it.
DIST="$WORK/site"
cp -R "$SRC" "$DIST"
SLUG="$(ls "$DIST/read/blog" | grep -v index.html | head -1)"

openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj '/CN=dreier.world' \
  -keyout "$WORK/key.pem" -out "$WORK/cert.pem" >/dev/null 2>&1

# Load each module from MODDIR; skip modules compiled into httpd (e.g. unixd on
# Debian/Ubuntu apache2), which have no .so file and must not be loaded.
MODULES=""
for m in mpm_prefork_module:mod_mpm_prefork.so authz_core_module:mod_authz_core.so unixd_module:mod_unixd.so mime_module:mod_mime.so dir_module:mod_dir.so alias_module:mod_alias.so rewrite_module:mod_rewrite.so headers_module:mod_headers.so expires_module:mod_expires.so setenvif_module:mod_setenvif.so deflate_module:mod_deflate.so filter_module:mod_filter.so ssl_module:mod_ssl.so; do
  name="${m%%:*}"; file="${m#*:}"
  if [ -f "$MODDIR/$file" ]; then
    MODULES+="LoadModule $name $MODDIR/$file"$'\n'
  elif ! "$HTTPD" -l 2>/dev/null | grep -q "${file%.so}.c"; then
    echo "module $file not found in $MODDIR and not built in"; exit 2
  fi
done

cat >"$WORK/httpd.conf" <<EOF
ServerRoot "$WORK"
PidFile "$WORK/httpd.pid"
ErrorLog "$WORK/error.log"
Mutex file:$WORK default
DefaultRuntimeDir "$WORK"
ServerName dreier.world
Listen 127.0.0.1:$HTTP_PORT
Listen 127.0.0.1:$HTTPS_PORT
$MODULES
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
r="$(req https dreier.world /read/journey/)"
expect "removed journey -> 301"        "$r" '^HTTP/[0-9.]+ 301'
expect "  ...to about"                 "$r" '^location: https://dreier\.world/read/about/'
r="$(req https dreier.world /de/read/journey)"
expect "removed DE journey -> 301"     "$r" '^location: https://dreier\.world/de/read/about/'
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

echo "failures: $fails"
[ "$fails" -eq 0 ]
