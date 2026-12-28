# Review Phase 1 (Task 5)

Date: 2026-12-27 · Reviewed: `site-phase1` @ `03a4b61` (foundation, terminal, deploy pipeline, look B with Fjord/Salbei/Tresor) · Re-check: `site-phase1` @ `d25133e` (all 14 fixes merged)

Basis: spec `.claude/docs/specs/2026-12-27-dreier-world-site-design.md`, plan `.claude/docs/plans/2026-12-27-site-phase1.md` (Global Constraints, Review Focus), `concepts/phase1/CHOICE.md`. Placeholder wording was not reviewed (content worker in parallel); only structure, behaviour, design, accessibility, performance and licences.

## How it was checked

| Check | Tool / setup | Result |
|---|---|---|
| Types and build | `npm run check`, `npm run build` | 0 errors, 0 warnings; 39 HTML pages, Pagefind 2 languages |
| Unit and build tests | `npm test` (Vitest) | 294/294; re-check 412/412 |
| E2E | Playwright, desktop + 375 px touch | 16/16 against the real build (`astro preview`), default fixture target failed 1 (S1); re-check `npm run test:e2e` against the built site: 43 passed, 19 skipped by design (phone-only or desktop-only tests) |
| Apache `.htaccess` | `tests/htaccess/run.sh` (local httpd 2.4) | 16/16; re-check 16/16 and `dist/.htaccess` (with hashes) still present afterwards |
| Deploy script | `tests/deploy/dry-run.sh` | 4/4 |
| Accessibility | axe-core (WCAG 2.0/2.1 A+AA) on all 38 pages, light + dark, 375 px; terminal after 9 commands EN/DE; reflow at 320 px; target sizes; landmarks; keyboard focus | see below |
| External requests | Playwright request log on every page, both schemes, 2 viewports | 0 |
| CSP | static server sending the headers from `dist/.htaccess`, browser console on every page | 1 violation (S2); re-check 0 |
| Lighthouse | 13.9.1, mobile, simulated throttling, gzip server with production headers | see below |
| Licences | `license-checker-rseidelsohn` (all and production), font and icon files | see below |
| Touch journey | Playwright `Pixel 7` profile, tap only | CV, projects, contact, reading mode reached; theme carried both ways |

## Review Focus verdicts

| # | Focus | Verdict | Evidence |
|---|---|---|---|
| 1 | No JS / crawler on `/` sees real content and links | **Pass** | `/de/` with JS off: name, role, bio, links to `/de/read/`, CV, projects, blog, journey, about, contact, 3 projects, 3 posts, RSS, imprint, privacy; canonical, hreflang en/de/x-default, OG tags present. Build test `tests/build/site.test.ts` green. |
| 2 | Phone visitor reaches CV, projects, contact, reading mode by tapping | **Pass** | Chips `cv · projects · blog · contact` 44 px high; output links open the reading pages; reading-mode button top right. At `03a4b61` the e2e on the stale fixture page failed (S1, fixed). |
| 3 | Unknown command, typo, empty, long, multi-line input | **Pass** | `hlep` → "command not found … Did you mean help?" with a clickable suggestion; empty line only repeats the prompt; `tests/terminal/robustness.test.ts` (10 000 chars, paste) green. |
| 4 | Post in one language only | **Pass** | `/de/read/blog/sourdough-and-debugging/`: "Dieser Artikel ist nur auf Englisch verfügbar." + link, `noindex`, canonical to the EN page; terminal `read` in DE prints notice + link (unit test). |
| 5 | Deep links, reloads, 404, HTTPS, www→apex on Apache | **Pass** | Apache test 16/16 (slash 200, no slash one 301, unknown 404, http→https, www→apex in one hop, immutable `/_astro`, CSP). At `03a4b61` the CI order removed `.htaccess` from the deploy artifact (B1, fixed). |

## Global Constraints

| Constraint | Verdict |
|---|---|
| URL scheme, `/read/imprint` + `/read/privacy` German, hreflang + canonical | Pass |
| `/`, `/de/` server-rendered with meta/OG | Pass; `og:image` added (S6) |
| No external requests, fonts self-hosted, no tracking | Pass (0 requests off-host) |
| Fonts free, woff2, Nerd Font icons from OFL build | Pass; MIT notices added (S7) |
| Reading mode WCAG 2.1 AA, proportional body font | Pass (axe 0); phone layout issues S4, S5 fixed |
| Terminal keyboard-operable, clickable alternatives, reduced motion | Pass (e2e keyboard + reduced-motion tests, every help line clickable) |
| Performance: interactive < 2 s, JS for `/` ≤ 120 KB gzip | Pass: TTI 1.38 s (was 1.96 s); JS 13.3 KB gzip |
| Placeholders clearly marked | Pass ("Sample content" banner, "(placeholder)", "(sample)") |
| No Star Wars / Doom / OS-vendor assets | Pass (`desktop`, `play` say "coming soon") |
| Theme switch persists between terminal and reading mode | Pass: `theme tresor` + `theme dark` in the terminal → `/read/cv/` Tresor dark → `/de/` and reload unchanged; switcher Salbei + Dark in the reading mode → terminal Salbei dark. |

## Lighthouse (mobile, simulated throttling)

Served from `dist/` with gzip and the response headers of `dist/.htaccess`, Lighthouse 13.9.1, headless Chromium.

Re-check at `d25133e` (final):

| Page | Perf | A11y | Best practices | SEO | FCP | LCP | TBT | CLS | TTI | Transfer | JS (gzip) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 0.90 s | 0.90 s | 12 ms | 0.000 | 1.38 s | 163 KB | 13.3 KB |
| `/de/` | 100 | 100 | 100 | 100 | 0.90 s | 1.80 s | 0 ms | 0.000 | 1.80 s | 163 KB | 13.3 KB |
| `/read/cv/` | 100 | 100 | 100 | 100 | 0.75 s | 0.75 s | 0 ms | 0.000 | 0.75 s | 91 KB | 2.7 KB |
| `/read/blog/keys-policies-patience/` | 100 | 100 | 100 | 100 | 0.75 s | 0.75 s | 0 ms | 0.000 | 0.75 s | 108 KB | 2.7 KB |

First run at `03a4b61`, for comparison:

| Page | Perf | A11y | Best practices | SEO | LCP | TBT | CLS | TTI |
|---|---|---|---|---|---|---|---|---|
| `/` | 97 | 100 | 96 | 100 | 1.96 s | 170 ms | 0.001 | 1.96 s |
| `/de/` | 99 | 100 | 96 | 100 | 1.95 s | 10 ms | 0.001 | 1.95 s |
| `/read/cv/` | 100 | 100 | 96 | 100 | 0.75 s | 0 ms | 0.047 | 0.75 s |
| `/read/blog/keys-policies-patience/` | 100 | 100 | 96 | 100 | 0.75 s | 0 ms | 0.047 | 0.75 s |

Budget (interactive < 2 s, JS for `/` <= 120 KB gzip) met with margin after the font preload (N6). Best practices is now 100 because the favicon exists (S3) and the console stays clean (S2).

## Accessibility audit (WCAG 2.1 AA)

Summary: **0 automated violations**, 0 critical, 0 major; minor findings below.

- Perceivable: all text tokens pass 4.5:1 (CHOICE.md, confirmed by axe on all six theme/mode combinations in `tests/build/a11y.test.ts` and on every page light + dark here). No images without alt. No horizontal scroll at 320 px.
- Operable: skip link first in tab order on reading pages; visible 3 px focus ring on every focusable element; terminal input, chips and output links reachable by keyboard; chips 44 px. "More writing" links 22 px high on phone (N1). Focus ring colour does not use `--focus` (N4).
- Understandable: `lang` set on every page, `lang="de"` on imprint/privacy and German links; unknown commands explain themselves.
- Robust: one `main`, one `h1` per page, terminal output `role="log"` with `aria-live="polite"`, theme switcher a labelled group with `aria-pressed`.

## Design critique

Overall: look B is applied faithfully and reads calm and precise; the terminal feels like a real zsh/p10k (two-line prompt, git segment, status ✓ and clock right) without being retro. The biggest opportunity is the phone reading mode, where chrome pushes the content down.

| Finding | Severity | Recommendation |
|---|---|---|
| Reading-mode header on phone takes ~300 px (nav, 6 switcher buttons, language, back button) | Moderate | Compact switcher on small screens (S4) |
| Post TOC above the title on phone | Moderate | Title first, TOC after meta (S5) |
| Card titles are links without a link cue | Minor | Stretched link or hover underline (N3) |
| Icon touches label in the pill buttons | Minor | Small gap (N2) |

What works: the "What brings you here?" intent rows on desktop lead recruiters straight to CV/projects/contact; the chips and the "Reading mode" button make the terminal safe for non-technical visitors; one type system (Atkinson mono + Next) across both modes; the three palettes keep one hierarchy.

## Licence audit

| Item | Licence | Verdict |
|---|---|---|
| Runtime npm deps (astro, @astrojs/rss, @astrojs/sitemap and their tree) | MIT, ISC, BSD-2/3, Apache-2.0, BlueOak-1.0.0, MPL-2.0 (lightningcss), CC0 | OK, all permissive |
| `@img/sharp-libvips` | LGPL-3.0-or-later | OK: build-time image tool, not shipped in `dist/` |
| Dev deps (Vitest, Playwright, axe-core MPL-2.0, Pagefind, TypeScript …) | permissive | OK |
| Pagefind runtime in `dist/pagefind/` | MIT | OK |
| Atkinson Hyperlegible Next (Fontsource 6.0.0) | OFL 1.1, text shipped | OK |
| Atkynson Mono NF (Nerd Fonts 3.5.1, subset) | OFL 1.1, renamed to avoid RFN "Atkinson"/"Hyperlegible", text shipped | OK |
| Powerline glyphs (Nerd Fonts) and Octicons in that font | MIT | OK after S7: MIT texts shipped |
| Icons in the UI | glyphs from the font above, no separate icon sets | OK |
| Own code / content | MIT / CC BY 4.0 (`LICENSE`, `LICENSE-CONTENT`) | OK; `package.json` has `license: MIT` after N5 |
| Brands | no Star Wars, Doom, Apple or Microsoft assets or names in `dist/` | OK |

## Defects (sent to the orchestrator as "Review defects")

All fixed by the fix worker and merged into `site-phase1` (`091d645`..`d25133e`). The "Re-check" column shows how I verified each one at `d25133e`.

| ID | Severity | Area | Defect | Re-check |
|---|---|---|---|---|
| B1 | Blocker | `tests/htaccess/run.sh`, CI | Test deleted `dist/.htaccess` before the artifact upload, so the deploy aborted on every push to `main` | Fixed: test serves a copy; `dist/.htaccess` with sha256 hashes survives; CI asserts it before `upload-artifact` |
| S1 | Should fix | CI, e2e | CI called a missing `test:e2e`; default e2e target was a stale fixture where the touch test failed | Fixed: `npm run test:e2e` runs against the built site, CI runs it; 43 passed |
| S2 | Should fix | `src/views/Search.astro` | Inline `onsubmit` blocked by the CSP | Fixed: 0 CSP violations on all 37 pages; search finds 3 hits, Enter no longer reloads |
| S3 | Should fix | layout | No favicon, 404 on every page | Fixed: `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` (own design: prompt chevron); Lighthouse console clean |
| S4 | Should fix | reading-mode header | ~300 px of chrome on phone | Fixed: colour switcher folded behind one "Colours" button at narrow widths; persistence still works (tested both directions) |
| S5 | Should fix | post page | Table of contents above the title on phone | Fixed: title, date, tags, then table of contents |
| S6 | Should fix | meta | No `og:image` | Fixed: own 1200x630 `og.png` (look B, Fjord), `summary_large_image`, alt text |
| S7 | Should fix | `public/fonts/` | MIT notices for Nerd Fonts/Powerline/Octicons missing | Fixed: `MIT-nerd-fonts.txt`, `MIT-powerline.txt`, `MIT-octicons.txt` shipped and referenced |
| N1 | Nice to have | post page | "More writing" links 22 px high | Fixed: no longer flagged by the target-size check |
| N2 | Nice to have | buttons | Icon touched the label | Fixed (screenshots at 375 px) |
| N3 | Nice to have | reading home | Card links without a link cue | Fixed: project cards clickable as a whole (e2e) |
| N4 | Nice to have | `read.css` | Focus ring did not use `--focus` | Fixed: e2e checks the ring colour for all 3 palettes x 2 modes |
| N5 | Nice to have | `package.json` | No `license` field | Fixed: `"license": "MIT"` (licence-checker still lists the root as UNLICENSED because it treats every `private: true` package that way) |
| N6 | Nice to have | fonts | Home LCP/TTI 1.96 s, close to the budget | Fixed: regular mono face preloaded, bold loaded after boot; TTI 1.38 s |

New observation at the re-check, accepted without a fix: at 375 px the "CV" item in the main nav is 22 px wide (32 px high). It still meets WCAG 2.2 SC 2.5.8 through the spacing exception (14 px gap on each side), and WCAG 2.1 AA has no requirement here.

## Re-check

`site-phase1` @ `d25133e` merged into this branch (fast-forward), then everything above was re-run: `npm run check` 0 errors; `npm test` 412/412; `npm run test:e2e` 43 passed (19 skipped by design); Apache test 16/16; deploy dry run 4/4; axe 0 violations on all 38 pages light + dark at 375 px and in the terminal after commands (EN/DE); 0 external requests; 0 CSP violations; theme persistence terminal <-> reading mode both ways and across reload; phone touch journey (CV, projects, contact, reading mode, colour switch, back to the terminal, search) without errors; Lighthouse table above.

Open for go-live (not part of this review): real content, photo and imprint/privacy data (content worker), Thorben's acceptance on the preview, GitHub secrets/variables for the deploy, and a green CI run on GitHub for `d25133e` (still running when this was written).

## Preview

Private artifact (visible only to Thorben, not shared): https://claude.ai/artifact/4WccDQoFTbxy1TFCvYLvtF

Built from `dist/` at `d25133e` with placeholder content. Because the artifact is served under a subpath, it is a preview-only copy, adjusted outside the repo: relative links with a `<base>` per page, `_astro/` renamed to `assets/` (the `_` prefix is reserved there), directory links completed to `index.html`, no `.htaccess`. That copy was tested in Chromium under a subpath: terminal, chips, CV link, `lang de`, reading-mode button, back to the terminal, and search with hits all work, with no 4xx and no script errors. The 101 served files match the tested copy by sha256. I could not open the page inside claude.ai myself. Search there depends on whether the artifact CSP allows WebAssembly; if it doesn't, search fails in the preview only, not on the real site.
