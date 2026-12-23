# dreier.world Design Previews Implementation Plan

> **For agentic workers:** You are an Orca worker executing ONE task of this plan. Read the spec and this whole plan, then do only your task. Steps use checkbox (`- [ ]`) syntax for tracking. Task-specific questions (behaviour, design, trade-offs) you may ask Thorben directly, in German, short, with your recommendation, then continue on your own. Implementation details do not go through the orchestrator; only the finished result comes back via `worker_done`.

**Goal:** 10 clearly different, clickable design-system previews for Thorben's personal site, plus an overview page, a private artifact link and a Claude Design comparison canvas, so Thorben can pick one.

**Architecture:** Static HTML/CSS/vanilla JS under `previews/`. All previews read the same bilingual sample content from `previews/shared/content.js` (global object, no fetch) and render it into their own markup. Node-based check tools under `tools/previews/` (not part of the published previews) verify content and every preview with Playwright + axe.

**Tech Stack:** HTML, CSS, vanilla JS; Node ≥ 22, npm, `playwright` (Chromium), `@axe-core/playwright` as devDependencies for checks only.

**Spec:** `.claude/docs/specs/2026-12-23-design-previews-design.md` (approved 2026-12-23).

## Global Constraints

- No frameworks, no build step for previews, no external requests (no CDNs, no Google Fonts, no trackers, no remote images).
- Previews must work via `file://` (double-click), via `python3 -m http.server` in `previews/`, and inside a Claude artifact: relative paths only, no `fetch()`.
- Fonts: freely licensed (e.g. SIL OFL), self-hosted woff2 in `previews/NN-<slug>/fonts/` with the licence file next to them.
- Bilingual EN/DE with toggle; light/dark from one coherent token palette with toggle + `prefers-color-scheme`.
- Responsive at 375 / 768 / 1440 px; no horizontal scroll at 375 px.
- WCAG AA contrast, visible keyboard focus, semantic HTML, `prefers-reduced-motion` respected.
- Content: only "Thorben Dreier" and the subject areas (Bitcoin, Digital Assets, AI, Software Engineering, banking) are real. No employer names, real projects, CV data or contact data except placeholders. Visible "Sample content / Beispielinhalt" notice on every page.
- No stock photos or images of unclear licence; portrait and project images are designed placeholders.
- Anti-goals: crypto-hype look (neon, rockets, glitch, matrix green), bank-brochure look (stock seriousness, characterless corporate blue), recognisable template look, monospace body text, anything copied from steipete.me, ten variations of one design.
- Git: commit only on your own worker branch, Thorben's configured identity, no AI attribution lines (no `Co-Authored-By` for AI, no "Generated with"). No pushes.

## Shared contracts (all tasks rely on these)

**`previews/shared/content.js`** sets exactly one global:

```js
window.SITE_CONTENT = {
  en: { /* Locale */ },
  de: { /* Locale, same keys and same array lengths as en */ }
};
```

`Locale` keys (all strings unless noted): `sampleNotice`, `nav {home, projects, blog, about, contact}`, `hero {name, role, intro, ctas: [{label, href}] (3: projects, cv, contact)}`, `projects: [{id, title, summary, tags: string[], status, links: [{label, href}]}]` (exactly 3), `posts: [{id, title, date (ISO yyyy-mm-dd), readingMinutes (number), tags: string[], excerpt}]` (exactly 5), `article {title, date, readingMinutes, tags, blocks: [{type: "h2"|"p"|"ul"|"quote"|"code"|"image", text?, items?: string[], lang?, code?, alt?, caption?}]}` (600–900 words, at least one of each block type), `about {title, text}`, `now {title, items: string[]}`, `footer {imprint, privacy, rss, copyright}`.

**Preview folder contract** (`previews/NN-<slug>/`, NN = 01–10, slug = kebab-case direction name):

- Files: `index.html` (home), `article.html`, `projects.html`, `system.html` (design-system sheet), own CSS/JS, `fonts/` with woff2 + licence. May load `../shared/content.js`; nothing else outside its folder.
- `<html>` carries `lang="en"|"de"` and `data-theme="light"|"dark"`.
- Toggles: elements with `data-action="toggle-lang"` and `data-action="toggle-theme"` on every page.
- State: `localStorage` keys `preview-lang` and `preview-theme`; query params `?lang=de&theme=dark` override both (used for screenshots and the canvas). Default lang `en`, default theme from `prefers-color-scheme`.
- Every page shows `sampleNotice` and links to the other three pages and to `../index.html`.

**Check commands** (Task 2 delivers them):

- `npm run check:content` → prints `PASS content` or a list of failures, exit code 0/1.
- `npm run check:preview -- previews/NN-<slug>` → prints `PASS NN-<slug>` or failures, exit 0/1; writes screenshots to `tools/previews/out/NN-<slug>/{page}-{375|1440}-{light|dark}-{en|de}.png` (git-ignored).

## Review Focus

1. Opening a preview by double-click (`file://`): pages must render fully, toggles work → covered by `check:preview` running against `file://` URLs as well as http.
2. Switching language on one page then navigating: the other pages must open in the chosen language and theme → `check:preview` asserts persistence across navigation.
3. Dark mode contrast of secondary text, tags and code blocks → axe run in both themes on all 4 pages.
4. Long German words/titles at 375 px overflowing cards or nav → horizontal-scroll check at 375 px with `lang=de` on all pages.
5. A missing or mistyped key in the DE locale silently rendering `undefined` → `check:content` key/length parity plus `check:preview` asserting no visible text "undefined"/"null".

---

### Task 1: Directions and shared content (Design-Lead worker)

**Files:**
- Create: `previews/DIRECTIONS.md`, `previews/shared/content.js`, `previews/shared/README.md`

**Interfaces:**
- Produces: the 10 approved directions (each with NN, slug, name) and `window.SITE_CONTENT` per the shared contract.

- [ ] **Step 1:** Use `frontend-design:frontend-design` for direction-setting. Write `previews/DIRECTIONS.md` with 10 directions, each: NN + slug + name, guiding idea (one paragraph, how it creates "competent, curious, approachable, expert"), position on Bank↔Tech scale (1–10), typography (concrete free fonts for headline/body/code-meta, each available as OFL woff2), light and dark palette (hex values), layout principle, signature detail, risk (how it could tip into an anti-goal). End with a comparison table proving pairwise distinctness. Spread scale positions across the range.
- [ ] **Step 2:** Write `previews/shared/content.js` per the shared contract (EN and DE, generic sample content in Thorben's subjects: mix of expertise, journey and hobby posts) and document the structure in `previews/shared/README.md`.
- [ ] **Step 3 (approval gate):** Ask Thorben directly (German, short) to review the 10 directions (send him the path and a compact summary table). Replace struck directions with new proposals until 10 are approved, unless he explicitly accepts fewer. Record approval and date at the top of `DIRECTIONS.md`.
- [ ] **Step 4:** Once Task 2 is merged into your base (orchestrator tells you) or by running Task 2's checker if available on `design-previews`, run `npm run check:content`. Expected: `PASS content`. If the checker is not yet available, validate parity yourself with a short node one-liner and say so in the report.
- [ ] **Step 5:** Commit `previews/DIRECTIONS.md previews/shared/` with message `Add design directions and shared sample content`. Report the approved list (NN, slug, name, scale position) in `worker_done`.

### Task 2: Check tooling (Tooling worker, runs parallel to Task 1)

**Files:**
- Create: `package.json`, `package-lock.json`, `tools/previews/check-content.mjs`, `tools/previews/check-preview.mjs`, `tools/previews/fixtures/` (a minimal valid preview `99-fixture/` and a minimal `content.js` fixture), `tools/previews/README.md`
- Modify: `.gitignore` (add `node_modules/`, `tools/previews/out/`)

**Interfaces:**
- Consumes: the shared contracts above (not Task 1's files; use fixtures).
- Produces: `npm run check:content [-- <path-to-content.js>]` (default `previews/shared/content.js`) and `npm run check:preview -- <preview-dir>` with output/exit codes as specified above.

- [ ] **Step 1:** Create fixtures: a minimal valid `content.js` and a minimal valid preview that satisfies the folder contract, plus deliberately broken copies (missing DE key; external font URL; no `data-action="toggle-theme"`; element wider than 375 px).
- [ ] **Step 2:** Implement `check-content.mjs`: load the file in a `vm` context, assert `SITE_CONTENT.en`/`.de` exist, identical key trees, array lengths (3 projects, 5 posts), required block types present, article word count 600–900 per locale, no empty strings.
- [ ] **Step 3:** Implement `check-preview.mjs` with Playwright Chromium, for each of the 4 pages, over both `file://` and a temporary local static server: no console errors/page errors; every network request is same-origin/`file:` (fail on any external host); toggles flip `html[lang]` and `html[data-theme]`; choice persists after navigating to another page; `?lang=de&theme=dark` is honoured; no visible text `undefined`/`null`; `sampleNotice` text visible; no horizontal scroll at 375 px in `lang=de`; axe (`@axe-core/playwright`, tags `wcag2a, wcag2aa`) zero violations in light and dark; `fonts/` contains at least one `.woff2` and a licence file (`LICENSE*`/`OFL*`). Save screenshots per naming above.
- [ ] **Step 4:** Run against fixtures: valid ones print `PASS`, each broken copy fails with a message naming its defect. Paste the outputs into `tools/previews/README.md` usage section briefly.
- [ ] **Step 5:** Commit with message `Add preview check tooling`. Report commands and fixture results in `worker_done`.

### Tasks 3–7: Build previews (5 Builder workers, 2 directions each)

Task 3 → directions 01+02, Task 4 → 03+04, Task 5 → 05+06, Task 6 → 07+08, Task 7 → 09+10. Start after Task 1 (approved) and Task 2 are merged into `design-previews`. At most 4 run at once.

**Files (per direction):**
- Create: `previews/NN-<slug>/index.html`, `article.html`, `projects.html`, `system.html`, CSS/JS files, `fonts/*.woff2` + licence
- Read-only: `previews/shared/`, `previews/DIRECTIONS.md`, `tools/`

**Interfaces:**
- Consumes: `window.SITE_CONTENT`, the direction entry in `DIRECTIONS.md`, the folder contract, `npm run check:preview`.
- Produces: two preview folders passing the checker.

- [ ] **Step 1:** Read your two directions in `DIRECTIONS.md` and the spec sections 2, 3, 5. Use `frontend-design:frontend-design` for the build and `design:design-system` for `system.html`.
- [ ] **Step 2:** Run `npm run check:preview -- previews/NN-<slug>` before building. Expected: FAIL (folder missing).
- [ ] **Step 3:** Download the direction's fonts (OFL woff2, e.g. via Fontsource npm tarballs or the font's official repo) into `fonts/` with licence.
- [ ] **Step 4:** Build the 4 pages per spec section 5 (home: hero, selected projects, latest posts, contact CTA, header with nav and both toggles, footer; article: full sample article with date, reading time, tags, TOC, code, quote, image placeholder, prev/next; projects: all 3; system: colour tokens light/dark, type scale, spacing, buttons, links, tags, cards, quote, code, form field). The direction's signature detail must be visible on the home page.
- [ ] **Step 5:** Run `npm run check:preview -- previews/NN-<slug>`. Expected: `PASS NN-<slug>`. Look at the screenshots yourself against the anti-goals; fix what reads as template, hype or brochure.
- [ ] **Step 6:** Repeat Steps 2–5 for the second direction.
- [ ] **Step 7:** Commit only your two folders with message `Add previews NN and MM`. Report checker output and one sentence per direction on how it meets the intended impression in `worker_done`.

### Task 8: Review, overview page, publication (Review/Gallery worker)

Starts after all builder branches are merged into `design-previews`.

**Files:**
- Create: `previews/index.html` (+ its CSS, may use screenshots copied to `previews/assets/thumbs/`), `previews/REVIEW.md`

**Interfaces:**
- Consumes: all preview folders, `DIRECTIONS.md`, checker.
- Produces: overview page, review report, private artifact link, Claude Design canvas link.

- [ ] **Step 1:** Run `npm run check:preview` for every folder; all must print PASS.
- [ ] **Step 2:** Review each preview against spec sections 2 and 3 using `design:design-critique` and `design:accessibility-review`, including pairwise distinctness. Write findings per preview to `previews/REVIEW.md`. Send defects to the orchestrator in one message (subject `Review defects`) listing folder + defect; the orchestrator routes them to the builders. Wait for the fixes, then re-check.
- [ ] **Step 3:** Build `previews/index.html` per spec (cards with name, one-sentence idea, scale position, thumbnail, link; optional side-by-side comparison of the home view). It must itself pass: no external requests, works on `file://`, AA contrast.
- [ ] **Step 4:** Publish the whole `previews/` folder as one private artifact with `mcp__claude-artifacts__publish_files` (read `guide` topic `pages` first; `index.html` at root). Open the published link and check overview + two previews (one toggled to DE/dark) work there; fix path issues.
- [ ] **Step 5:** Create the comparison canvas in Claude Design: `guide` with `intent: "design"`, then `create_from_type` with the slug it returns, title `dreier.world – Design-Richtungen`, and follow the type's instructions to show the 10 home views (light, EN) side by side with name and one-sentence idea, linking to the previews.
- [ ] **Step 6:** Commit `previews/index.html previews/assets previews/REVIEW.md` with message `Add previews overview and review report`. Report both links, review summary and any unresolved points in `worker_done`.

### Orchestrator steps (not a worker task)

- After Task 1 and Task 2: merge both branches into `design-previews`, start Tasks 3–6, then Task 7 when one finishes.
- After each builder: merge its branch, verify its reported PASS, remove its worktree (`orca worktree rm --worktree path:<path> --delete-branch`).
- Route Task 8 defects to the responsible builders, then report both links to Thorben with checks run and open points.
