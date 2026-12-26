# Shared sample content

`content.js` is the one source of sample text for all ten previews, so every direction is compared with exactly the same words. It sets a single global and needs no `fetch()`, so it works over `file://`, a static server and inside a Claude artifact.

Read-only for builders. If you need a change, report it to the orchestrator instead of editing the file.

## Usage

```html
<script src="../shared/content.js"></script>
<script src="app.js"></script>
```

```js
const lang = "de"; // "en" | "de", from ?lang=, localStorage "preview-lang", default "en"
const t = window.SITE_CONTENT[lang];
document.querySelector("[data-notice]").textContent = t.sampleNotice;
```

## Structure

`window.SITE_CONTENT = { en: Locale, de: Locale }`. Both locales have the same keys and the same array lengths. All values are non-empty strings unless noted.

| Key | Type | Notes |
|---|---|---|
| `sampleNotice` | string | Must be visible on every page. |
| `nav` | `{home, projects, blog, about, contact}` | Labels only; link targets are up to the preview. |
| `hero` | `{name, role, intro, ctas}` | `ctas` has 3 entries in this order: projects, CV, contact. Each is `{label, href}`; hrefs are `projects.html`, `#cv`, `#contact`. |
| `projects` | array of 3 | `{id, title, summary, tags: string[], status, links: [{label, href}]}`. `links` length varies per project (same in both locales); hrefs are `#` placeholders. |
| `posts` | array of 5 | `{id, title, date, readingMinutes: number, tags: string[], excerpt}`. `date` is ISO `yyyy-mm-dd`; format it per locale yourself. Sorted newest first. `posts[0]` is the full article. |
| `article` | object | `{title, date, readingMinutes: number, tags: string[], blocks}`. |
| `article.blocks[]` | array | Each block has a `type` and type-specific fields, see below. |
| `about` | `{title, text}` | |
| `now` | `{title, items: string[]}` | 4 items. |
| `footer` | `{imprint, privacy, rss, copyright}` | Labels; imprint/privacy/RSS link to `#` placeholders. |

### Article blocks

| `type` | Fields | Render as |
|---|---|---|
| `h2` | `text` | Section heading; use these for the table of contents (derive ids yourself). |
| `p` | `text` | Paragraph. |
| `ul` | `items: string[]` | Bulleted list. |
| `quote` | `text` | Blockquote / pull quote. |
| `code` | `lang`, `code` | `<pre><code>`; keep whitespace, `\n` are line breaks. Code is identical in both locales. |
| `image` | `alt`, `caption` | Designed placeholder (no photo) with `alt` as accessible text and `caption` visible. |

Article length: about 730 words (EN) and 710 words (DE). Strings contain typographic quotes (“ ” „ “) and must be inserted with `textContent`, not `innerHTML`.

### Previous / next navigation

The article is `posts[0]`. For prev/next links use `posts[1]` as "older" and nothing (or the overview) as "newer"; the other posts have no full text, link them to `#`.

## Content rules

Only the name "Thorben Dreier" and the subject areas are real. Roles, projects, posts and dates are invented, and the sample notice says so. No employer names, real projects, CV data or contact data.
