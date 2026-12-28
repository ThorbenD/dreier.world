# Preview check tooling

Checks for the design previews under `previews/`. The tooling is not part of the published previews.
Contracts: `.claude/docs/plans/2026-12-23-design-previews.md`, section "Shared contracts".

## Setup

```sh
npm install
npx playwright install chromium
```

Node ≥ 22. Screenshots and other output go to `tools/previews/out/` (git-ignored).

## Commands

```sh
npm run check:content                       # checks previews/shared/content.js
npm run check:content -- path/to/content.js # checks another file
npm run check:preview -- previews/NN-<slug> # checks one preview folder
```

Both print `PASS …` and exit 0, or `FAIL …` with one line per defect and exit 1.

### check:content

Loads the file in a `vm` sandbox (which stands in for `window`) and checks:

- only the global `SITE_CONTENT` is set, with exactly the locales `en` and `de`;
- every contract key is present with the right type (strings, `readingMinutes` as a number, dates as `yyyy-mm-dd`);
- `en` and `de` have identical key trees and array lengths (3 hero CTAs, 3 projects, 5 posts, same tags and blocks);
- the article has at least one block of each type `h2`, `p`, `ul`, `quote`, `code`, `image`, and no unknown types;
- the article has 600–900 words per locale, counted over `h2`, `p` and `quote` text plus `ul` items (code, alt texts and captions do not count);
- no empty strings and no `null`/`undefined` values.

### check:preview

Folder checks without a browser: name `NN-<kebab-slug>`, the pages `index.html`, `article.html`, `projects.html`, `system.html`, and `fonts/` with at least one `.woff2` and a licence file (`LICENSE*` or `OFL*`).

Then, with Playwright Chromium, for each of the 4 pages, both over `file://` and over a temporary local static server (serving the folder that contains the preview, so `../shared/content.js` and `../index.html` resolve):

- no console errors and no page errors;
- every request stays local: same origin (or `file:`), and inside the preview folder except `../shared/content.js`; external requests are blocked and reported;
- default language `en`, default theme follows `prefers-color-scheme` (checked for light and dark);
- links to the other three pages and to `../index.html`;
- the first visible `data-action="toggle-lang"` and `data-action="toggle-theme"` flip `html[lang]` and `html[data-theme]`; after navigating to the next page the choice is kept and stored in `localStorage` (`preview-lang`, `preview-theme`);
- `?lang=en&theme=light` overrides stored state and `?lang=de&theme=dark` is honoured;
- in each language and theme: no visible text `undefined`, `null`, `NaN` or `[object Object]` (text inside `pre`/`code` is skipped, so code samples may contain `null`), and the locale's `sampleNotice` is visible;
- no horizontal scroll at 375 px with `lang=de`, in both themes; the report names the overflowing elements;
- axe (`wcag2a`, `wcag2aa`) reports no violations in light and dark (at 1440 px, `en`). axe runs with `preload: false`, because its stylesheet preload uses XHR, which Chromium blocks on `file://`.

Screenshots (only from the server run, full page): `tools/previews/out/NN-<slug>/{page}-{375|1440}-{light|dark}-{en|de}.png`, 32 per preview. The folder is emptied at the start of each run.

Not covered automatically: visible keyboard focus, `prefers-reduced-motion`, the 768 px width, and the anti-goals. Those stay with the review.

## Fixtures

`tools/previews/fixtures/` mirrors the layout of `previews/`:

| Fixture | Purpose | Expected |
|---|---|---|
| `shared/content.js` | minimal valid content (article paragraphs are repeated filler) | `PASS content` |
| `content-missing-de-key.js` | DE locale lacks `about.text` | FAIL naming `de.about.text` |
| `99-fixture/` | minimal valid preview (Source Sans 3, OFL) | `PASS 99-fixture` |
| `97-broken-external-font/` | `@font-face` loads from `fonts.gstatic.com` | FAIL: external request |
| `96-broken-no-theme-toggle/` | no `data-action="toggle-theme"` | FAIL: no toggle-theme |
| `95-broken-wide-element/` | 600 px wide element on `index.html` | FAIL: horizontal scroll at 375 px |
| `index.html` | stand-in for the overview page, target of `../index.html` | – |

Output of the fixture runs (2026-12-26):

```text
$ npm run check:content -- tools/previews/fixtures/shared/content.js
PASS content

$ npm run check:content -- tools/previews/fixtures/content-missing-de-key.js
FAIL content (tools/previews/fixtures/content-missing-de-key.js)
  - de.about.text: expected string, got missing
  - en/de.about.text: missing in de

$ npm run check:preview -- tools/previews/fixtures/99-fixture
PASS 99-fixture

$ npm run check:preview -- tools/previews/fixtures/97-broken-external-font
FAIL 97-broken-external-font
  - [file] index.html: external request: https://fonts.gstatic.com/s/sourcesans3/v15/fixture.woff2
  - [file] index.html: console error: Failed to load resource: net::ERR_BLOCKED_BY_CLIENT.Inspector
  … (same two lines for every page, over file and http)

$ npm run check:preview -- tools/previews/fixtures/96-broken-no-theme-toggle
FAIL 96-broken-no-theme-toggle
  - [file] index.html: no visible element with data-action="toggle-theme"
  … (same line for every page, over file and http)

$ npm run check:preview -- tools/previews/fixtures/95-broken-wide-element
FAIL 95-broken-wide-element
  - [file] index.html de/light: horizontal scroll at 375px (scrollWidth 600px > 375px); overflowing: div.wide (right edge 600px)
  - [file] index.html de/dark: horizontal scroll at 375px (scrollWidth 600px > 375px); overflowing: div.wide (right edge 600px)
  - [http] index.html de/light: horizontal scroll at 375px (scrollWidth 600px > 375px); overflowing: div.wide (right edge 600px)
  - [http] index.html de/dark: horizontal scroll at 375px (scrollWidth 600px > 375px); overflowing: div.wide (right edge 600px)
```

A run takes about 6 seconds per preview.
