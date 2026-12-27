# Reading mode: navigation and overhaul

Stand: 2026-12-27 · Status: Variante A gewählt und umgesetzt, Abnahme durch Thorben offen
Basis: `2026-12-27-dreier-world-site-design.md` (2.4, 2.5), `concepts/phase1/CHOICE.md` (Look B, Fjord/Salbei/Tresor), `docs/review-phase1.md`.

Thorben (verbatim): „Mir fehlt in der Reading-Modus allerdings eine anständige Navigation, generell sollten wir den Reading-Modus nochmal verbessern."

## 1. Audit (site-phase1 @ ba93dea)

Checked: all reading pages, 375 / 768 / 1440 / 1920 px, EN and DE, all six theme × mode combinations (screenshots in `.claude/sdd/reading-audit/`, not versioned).

| # | Weakness | Where | Effect |
|---|---|---|---|
| W1 | No "Contact" in the navigation; contact hides behind About#contact and the footer | header | Recruiters' most important action needs a search |
| W2 | Header crowded on desktop: 3 swatches + 3 mode pills + language + a large terminal button outweigh the six nav links, which look like grey secondary text | header ≥ 1000 px | Navigation does not read as navigation |
| W3 | Phone: no menu; nav wraps onto two lines ("Search" alone on line 2), the terminal button takes its own row, header ≈ 185 px before any content | header 375 px | First screen is mostly chrome; looks unfinished |
| W4 | No breadcrumbs or "back to list" on posts and projects | post, project | Visitors from a shared link do not see where they are |
| W5 | No previous/next between posts; "More writing" always shows the latest three | post | Reading flow ends after one article |
| W6 | Tags are plain text, no tag pages, no filter on the writing index | blog index, post | Topics (Bitcoin, AI, Banking) cannot be browsed |
| W7 | Home opens with a 72 px name hero that repeats the brand next to it; no "now", no closing CTA | `/read/` | Feels like a template, not like the terminal; weak path to CV/contact |
| W8 | Project pages are thin: no breadcrumb, no way to the next project, no related writing | project | Dead ends |
| W9 | Footer: no source link (GitHub), no repeated site map, legal note on its own line | all pages | Missing "source on GitHub", which suits a developer site |
| W10 | Current page state only as bold text; home has none | header | Weak orientation, `aria-current` missing on home |
| W11 | Language switch on a one-language post silently drops to the reading home | header | Surprising |

What works and stays: look B tokens and fonts, the 70ch reading column, side TOC and "more" rail at ≥ 1200 px, card stretch links, skip link, focus ring, theme persistence with the terminal, sample notice.

## 2. Shared scope (both variants)

- Global navigation on every reading page: Writing, Projects, Journey, CV, About, Contact (= About#contact), plus search, language, colours, back to the terminal. `aria-current="page"` on the current section (`"page"` on exact match, `"true"` for a section ancestor such as a post under Writing).
- Phone (< 900 px): a menu button opens a modal panel (native `<dialog>`, focus trapped, `Esc` and the close button close it, focus returns to the button). Without JS the nav is a plain wrapped list.
- Breadcrumbs on posts, projects and tag pages (`nav aria-label="Breadcrumb"`, `ol`, last item `aria-current="page"`).
- Previous/next between posts (chronological, same language list) and between projects.
- Reading home without the big hero: who/what in a few lines, featured projects, latest posts, CTA to CV and contact.
- Writing index with a tag filter: tag links go to real tag pages `/read/blog/tags/<tag>/` (works without JS); with JS the filter applies in place.
- Footer: site map, contact, RSS, imprint, privacy, source on GitHub.

## 3. Variants

See the preview artifact. **A "Prompt"**: header as a p10k-like prompt line, breadcrumb as the path segment, lowercase mono nav, home as `whoami`. **B "Ruhig"**: calm editorial header with pill current state, breadcrumb row under the header, side drawer on phone, home as a two-column intro.

## 4. Decision

Thorben (verbatim, 2026-12-27, relayed by the orchestrator): „A nehmen". No further complaints named.

Implemented: variant A "Prompt". Variant B and the preview switch were removed. Change after the choice: on phones the breadcrumb trail stops at the parent section, because the title follows directly.

Checks at implementation: `npm run check` 0 errors; `npm test` 889 passed; `npm run test:e2e` 96 passed, 38 skipped by design (phone-only/desktop-only); `tests/htaccess/run.sh` 0 failures, `dist/.htaccess` present; Lighthouse 13.9.1 mobile (gzip, production CSP) on `/read/`, `/read/blog/keys-policies-patience/`, `/read/cv/`: performance 100, accessibility 100, best practices 100, SEO 100.
