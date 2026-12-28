# Deploy: dreier.world

## How it works

- `.github/workflows/ci.yml` runs on every PR and every push except `main`: `npm ci`, `npm run check`, `npm run build`, CSP hashes (`tools/deploy/csp-hashes.mjs`), `npm test`, e2e against the built site (`npm run test:e2e`), Apache `.htaccess` tests (`tests/htaccess/run.sh`), deploy script tests (`tests/deploy/dry-run.sh`), then checks that `dist/.htaccess` still carries the CSP hashes. It uploads the tested `dist/` as artifact `site`.
- `.github/workflows/deploy.yml` runs on every push to `main` (and manually): the same CI jobs, then it uploads exactly that tested `dist/` with `.github/scripts/deploy.sh`, then runs a smoke test against https://dreier.world/.
  - **A push or merge to `main` deploys to production automatically.**
  - Manual run (Actions → Deploy → Run workflow): `dry_run` is ticked by default and only lists the changes.
- Upload: `rsync` over SSH (default). Fallback without an SSH shell: `DEPLOY_METHOD=sftp` (lftp `mirror --reverse`). Both use `--delete` **inside `DEPLOY_PATH` only**. The script refuses an empty path, `/`, `.`, `~` and paths containing `..`, and it refuses a `dist/` without `index.html` or `.htaccess`. `.well-known/` in the target folder is never deleted.

## Release gate (legal pages)

`deploy.yml` runs `node tools/content/release-gate.mjs dist` before the upload (locally: `npm run check:release`). It fails while the imprint or privacy page contains a placeholder (`[… FEHLT …]`, `Platzhalter`, `placeholder`, `TODO`) or the imprint has no contact e-mail.

**Open item:** the imprint is live for now without a postal address (Thorben's decision, risk accepted). The serviceable address (c/o or imprint-service address) still has to be added to `src/content/pages/de/imprint.md`. Once it is there, make the gate demand it again by setting `REQUIRE_IMPRINT_ADDRESS=1` for that step (it then requires a line with a German postal code and town).

## One-time setup (Thorben)

1. **Web host:** in the hosting control panel, point dreier.world (and www.dreier.world) at a dedicated folder, e.g. `/dreier-world`. Do not use the webspace root. Enable the SSL certificate for both names.
2. **SSH key:** run `ssh-keygen -t ed25519 -f deploy_key -N ''` locally. Add `deploy_key.pub` to the webspace's SSH keys if the host supports keys. Otherwise use the password (secret below).
3. **Known host:** run `ssh-keyscan -p 22 <ssh-host>` and check the fingerprint against the one the host shows.
4. **GitHub repository → Settings → Environments → `production`** (optionally restricted to `main`, optionally with you as a required reviewer):
   - Variables: `DEPLOY_HOST` (the SSH/SFTP host, e.g. `ssh.example.net`), `DEPLOY_USER`, `DEPLOY_PATH` (e.g. `/dreier-world`), optional `DEPLOY_PORT` (22), optional `DEPLOY_METHOD` (`rsync` | `sftp`).
   - Secrets: `DEPLOY_KNOWN_HOSTS` (the output from step 3), `DEPLOY_SSH_KEY` (the contents of `deploy_key`) and/or `DEPLOY_SFTP_PASSWORD` (sftp method only).
5. Run the workflow manually with `dry_run` first and read the list of changes.

## Local checks

```sh
npm run build && node tools/deploy/csp-hashes.mjs dist
npm run test:e2e                  # Playwright against dist/ (astro preview); needs `npx playwright install chromium`
bash tests/htaccess/run.sh        # works on a copy of dist/; macOS Apache; Linux: HTTPD=/usr/sbin/apache2 MODDIR=/usr/lib/apache2/modules
bash tests/deploy/dry-run.sh
DEPLOY_HOST=<host> DEPLOY_USER=<user> DEPLOY_PATH=/dreier-world DRY_RUN=1 bash .github/scripts/deploy.sh
```

## `.htaccess` (public/.htaccess)

- One 301 to `https://dreier.world/…/` for HTTP, `www.` and missing trailing slashes (Astro emits `/path/index.html`). `DirectorySlash Off` prevents a second redirect.
- `ErrorDocument 404 /404.html`; no directory listings.
- Caching: `/_astro/*` 1 year `immutable`; HTML/JSON/XML `no-cache`; everything else 1 hour.
- Headers: CSP without external origins (`script-src 'self' 'wasm-unsafe-eval'` plus the hashes of the inline scripts, added after the build; without them inline scripts are blocked, never allowed), `nosniff`, `X-Frame-Options DENY`, Referrer-Policy, Permissions-Policy, COOP, HSTS (1 year, no `includeSubDomains`/`preload`).
- Check after the first deploy: if the host terminates TLS in front of Apache and neither sets `HTTPS=on` nor `X-Forwarded-Proto: https`, the HTTPS rule would loop. Then remove the HTTPS rule and use the host's own HTTPS redirect.

## Rollback

- Revert the faulty commit on `main` (`git revert <sha>` + push): this builds and deploys the previous state.
- Quick fix without git: Actions → Deploy → re-run the jobs of an earlier successful run. Its `site` artifact is kept for 7 days.
- Emergency: upload a known-good `dist/` locally with `.github/scripts/deploy.sh`.
