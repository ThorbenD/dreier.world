# dreier.world – 10 design directions

Status: **approved by Thorben on 2026-12-26, all 10 directions unchanged** (proposed 2026-12-26)

Ten directions for the preview phase (spec: `.claude/docs/specs/2026-12-23-design-previews-design.md`). Each takes a different point on the scale **Bank (trust, precision) = 1 ↔ Tech (depth, experimentation) = 10**, and each borrows its look from a real object of Thorben's world (ledgers, letters, technical drawings, banknotes, papers, whiteboards, commit graphs, hashes, networks) instead of from a template.

## Rules for all builders

- Every font listed is SIL OFL 1.1 and available as woff2 via Fontsource (`@fontsource/<name>`, checked 2026-12-26). Download only the weights you use; put the licence next to them.
- Every hex value listed for text, muted text and text accents passes WCAG AA (≥ 4.5:1) against its own background in its mode (checked 2026-12-26). Values marked *fill only* are for areas, lines and tiles, never for small text.
- Light and dark are the same identity: same fonts, same layout, same signature, palette shifted.
- Body text is never monospace. The code font is for code blocks and inline code; meta data (dates, reading time, tags) uses the body or headline font, with tabular figures where the font has them.
- Avoid generated-page tells unless a direction names them: all-caps eyebrow labels over every heading, `A · B · C` meta strings, a single highlighted word in a headline, `→` appended to every link, decorative `01/02/03` numbering on content that is not a sequence, identical rounded cards with the same soft shadow, gradient washes.
- The signature detail must be visible on the home page and must not block reading, keyboard use or reduced motion.
- Portrait and project images are designed placeholders in the direction's own vocabulary, recognisable as placeholders.

---

## 01 · `ledger` · Ledger

**Guiding idea.** The site is laid out like a well-kept account book: every post, project and milestone is an entry with a date, a description and a value, ruled into tidy rows. Precision and accountability are the first impression, which is exactly what a bank reader looks for; the curiosity shows in the entries themselves and in the red-ink notes in the margin, where Thorben comments on his own work like a careful bookkeeper who also enjoys the story behind each line.

**Scale:** 1 (most bank-like)

**Typography**
- Headline: Libre Caslon Display (400)
- Body: Source Serif 4 (400, 600, italic), tabular lining figures for dates and minutes
- Code: IBM Plex Mono (400)

**Palette**

| Token | Light | Dark |
|---|---|---|
| bg (ledger paper) | `#F6F8F5` | `#141B18` |
| surface | `#FFFFFF` | `#1C2521` |
| text (ink) | `#1C2622` | `#E4ECE7` |
| muted | `#4E5C55` | `#A3B2AA` |
| rule (ledger green, fill only) | `#C5D6CB` | `#33443C` |
| accent (red ink) | `#A1262B` | `#F08A84` |

**Layout principle.** Two fixed columns like a ledger page: a narrow left column for dates and figures, a wide right column for the entry. Rows are separated by pale green rules on a steady baseline; generous outer margins, medium density. Lists (posts, projects) are true tables, not cards.

**Signature.** The accounting double rule: a short double underline in red ink closes each section, like the line under a balanced total. Hero ends with "Balance" summarising posts, projects and years as figures.

**Risk.** Can tip into a dry bank brochure or a broadsheet with hairlines. Counter with the warm red-ink margin notes and the first-person voice; avoid any corporate blue.

---

## 02 · `correspondence` · Correspondence

**Guiding idea.** Every page reads like a personal letter on good letterhead: a monogram, a reference line, a single column of text and a sign-off. It speaks to the private-banking side of trust, discreet and personal, while the letter form makes Thorben approachable: he is writing to the reader, not presenting at them.

**Scale:** 2

**Typography**
- Headline and monogram: Bodoni Moda (500, italic for the sign-off)
- Body: Newsreader (400, 500, italic), optical size text
- Code: Fragment Mono (400)

**Palette**

| Token | Light | Dark |
|---|---|---|
| bg (white letter paper) | `#FDFDFC` | `#1C1917` |
| surface (envelope) | `#F3F1EE` | `#26221F` |
| text (sepia-black ink) | `#2A2420` | `#EEE9E4` |
| muted | `#5F5650` | `#B5ACA4` |
| rule / emboss (fill only) | `#E2DDD7` | `#3A3430` |
| accent (seal green) | `#1E5B4B` | `#7FC9AE` |

**Layout principle.** One narrow column (about 34em) on a wide sheet, left-aligned, with a slim margin column for "Re:" reference lines, dates and footnotes. Lots of white space, low density; sections are paragraphs of a letter, projects are enclosures listed at the end.

**Signature.** A blind-embossed TD monogram in the letterhead (CSS inset shadow on the paper colour, no image) and an italic Bodoni sign-off "Thorben" above the contact call to action.

**Risk.** Can feel old-fashioned or like a law firm. Keep the copy modern and short, use the seal green sparingly, and keep the code blocks crisp and contemporary.

---

## 03 · `drawing-sheet` · Drawing Sheet

**Guiding idea.** The site is a technical drawing: a framed sheet with grid references along the edges and a title block in the corner that holds name, revision, date and sheet number, and doubles as navigation. It shows an engineer who documents what he builds to standard, which reads as reliable to banks and as competent to engineers, while the dark mode as a blueprint adds a quiet sense of craft.

**Scale:** 3

**Typography**
- Headline: Barlow Condensed (600)
- Body: Barlow (400, 500)
- Code: JetBrains Mono (400)

**Palette**

| Token | Light (drafting film) | Dark (blueprint) |
|---|---|---|
| bg | `#F4F5F6` | `#0E2238` |
| surface | `#FFFFFF` | `#143052` |
| text | `#1F2428` | `#E6EEF5` |
| muted | `#555C63` | `#A9BCD0` |
| grid / frame (fill only) | `#C9D0D6` | `#2E5279` |
| accent (revision red / marker yellow) | `#B3141F` | `#FFD23F` |
| highlight fill (dark text on it) | `#FFD23F` | `#FFD23F` |

**Layout principle.** A strict 12-column grid inside a visible sheet frame with A–F / 1–8 edge references. Content blocks align to grid cells; dimension lines mark section widths. Medium-high density, flush-left everything.

**Signature.** The title block (Schriftfeld): a ruled box with Name, Subject, Revision, Date, Sheet 1/4 that holds the page navigation and both toggles. Revision clouds (scalloped outline) mark the newest post.

**Risk.** Can become a gimmick or feel cold and bureaucratic. Keep the frame light, the body text in comfortable Barlow at full size, and use the yellow marker only for real highlights.

---

## 04 · `intaglio` · Intaglio

**Guiding idea.** Borrowed from banknote and security printing: fine guilloché line patterns, engraved-looking headlines and microtext borders. Money is Thorben's subject in both its old and new forms, so the aesthetic of trusted money, rendered in precise, generative SVG line work, connects banking craft with the mathematics behind Bitcoin.

**Scale:** 4

**Typography**
- Headline: Gloock (400)
- Body: Spectral (400, 500, italic)
- Code: Red Hat Mono (400)

**Palette**

| Token | Light | Dark |
|---|---|---|
| bg (lilac security paper) | `#F4F1F7` | `#1A1424` |
| surface | `#FBFAFD` | `#241C31` |
| text (intaglio plum) | `#2F2140` | `#EDE7F4` |
| muted | `#5E5070` | `#B7ABC8` |
| rule (fill only) | `#CFC6DA` | `#3D3150` |
| guilloché line | `#4F7383` | `#6FA3B5` |
| accent (old gold) | `#7A5C0A` | `#E2C164` |

**Layout principle.** Centred, symmetrical compositions for hero and section openers, framed like a note; reading content switches to a calm left-aligned single column. Medium density, ornament only at openings and edges.

**Signature.** A guilloché rosette generated in SVG behind the hero (deterministic, slowly drawn once on load, static with reduced motion), plus a microtext border that repeats "Thorben Dreier" in tiny type.

**Risk.** Can tip into ornate luxury kitsch or into a "crypto coin" look. Keep the line work thin and single-coloured, no gold gradients, no coin imagery.

---

## 05 · `collection` · Collection

**Guiding idea.** The site as a small museum of Thorben's work: each project and post is an object on a quiet gallery wall with a museum label next to it (title, date, material = stack, a short wall text). It signals curation and expertise, while the wall texts in a personal voice make visitors feel guided by the curator himself.

**Scale:** 5

**Typography**
- Headline: Familjen Grotesk (500, 700)
- Body: Petrona (400, italic)
- Code: Azeret Mono (400)

**Palette**

| Token | Light | Dark |
|---|---|---|
| bg (gallery wall) | `#E9EAEC` | `#1E2023` |
| surface (label card) | `#FFFFFF` | `#2A2D31` |
| text | `#222428` | `#ECEDEF` |
| muted | `#50545B` | `#B0B4BA` |
| rule (fill only) | `#C4C7CC` | `#3E4248` |
| accent (ultramarine) | `#2338C8` | `#9AA8FF` |

**Layout principle.** Asymmetric hanging: large "objects" (designed placeholders) hang at different heights across a wide wall, each with a small label card offset to its lower right. Lots of air between pieces, low density, horizontal rhythm on desktop that becomes a single vertical walk on mobile.

**Signature.** The museum label: a small white card with title, year, "Material" (tags) and a two-line wall text, plus an inventory number that is the item's real position in the collection (e.g. "Inv. 2026.03").

**Risk.** Can feel precious or distant, like an art portfolio. Keep labels factual, the wall texts warm and short, and the ultramarine reserved for links.

---

## 06 · `working-paper` · Working Paper

**Guiding idea.** The site reads like a research preprint: an abstract on top, numbered figures, footnotes as sidenotes in the margin and a reference list. It shows the deep, careful thinker who reads whitepapers slowly and explains them clearly, and the sidenotes are where his curiosity and humour live.

**Scale:** 6

**Typography**
- Headline and body: STIX Two Text (400, 600, italic)
- Sidenotes and UI: Source Sans 3 (400, 600)
- Code: Inconsolata (400)

**Palette**

| Token | Light | Dark |
|---|---|---|
| bg | `#FFFFFF` | `#191A1C` |
| surface | `#F5F5F2` | `#222326` |
| text | `#1E1E1E` | `#E8E6E3` |
| muted | `#5B5B5B` | `#A8A6A2` |
| rule (fill only) | `#DADAD5` | `#37383B` |
| accent (annotation teal) | `#0B6E69` | `#5FC7BF` |
| marker highlight (fill, text on it in text colour) | `#FFF1A8` | `#4A4320` |

**Layout principle.** Text column of about 36em with a wide right margin for sidenotes, figures and captions (Tufte-style); on mobile sidenotes become tap-to-expand inline notes. Justified-free, left-aligned, medium density, real numbering only for figures and notes.

**Signature.** Sidenotes: small numbered margin notes next to the text, with a teal reference mark, plus a marker-pen highlight on one sentence per page that Thorben "underlined".

**Risk.** Can feel academic and dry or look like a LaTeX template. Keep the abstract conversational, the sidenotes personal, and avoid Computer Modern look-alikes.

---

## 07 · `whiteboard` · Whiteboard

**Guiding idea.** Thorben explaining something at a whiteboard after a meeting: clean typeset content, with hand-drawn arrows, circles and short handwritten annotations from three marker colours. It makes him approachable and shows how he thinks in systems, boxes and arrows, the way an engineer explains architecture to a bank's business side.

**Scale:** 7

**Typography**
- Headline and body: Figtree (400, 600, 800)
- Annotations only: Caveat (500), never for body or navigation
- Code: Victor Mono (400)

**Palette**

| Token | Light (whiteboard) | Dark (slate board) |
|---|---|---|
| bg | `#F7F9FB` | `#22272B` |
| surface | `#FFFFFF` | `#2B3136` |
| text (black marker) | `#22262A` | `#EEF0EC` |
| muted | `#545B63` | `#B2B8BC` |
| dot grid (fill only) | `#D9DEE4` | `#3C444A` |
| blue marker | `#1D5FD1` | `#8DB4FF` |
| red marker | `#C62F28` | `#FF8F87` |
| green marker | `#1D7A44` | `#7FD69D` |

**Layout principle.** A faint dot grid, content blocks placed like sticky sections on a board with uneven gaps; one main reading column on article pages. Medium density; marker colours carry meaning (blue = links, red = caution, green = done/status).

**Signature.** Hand-drawn SVG annotations (an arrow from the hero to "projects", a circle around the current focus, a check mark on shipped projects), drawn once on load as strokes, static with reduced motion.

**Risk.** Can look childish or like a startup explainer template. Limit annotations to three or four per page, keep everything else strictly typeset, no emoji, no mascots.

---

## 08 · `commit-graph` · Commit Graph

**Guiding idea.** Thorben's work and journey as version history: a commit graph runs down the left edge, where posts and projects are commits on branches that merge back into main. It speaks directly to engineers, and for recruiters it turns a career story into a clear, readable timeline with a literate serif body that keeps it warm.

**Scale:** 8

**Typography**
- Headline: Bricolage Grotesque (600, 800, varied width/optical size)
- Body: Literata (400, italic)
- Code: Martian Mono (400)

**Palette**

| Token | Light | Dark |
|---|---|---|
| bg | `#F7F7FB` | `#15131F` |
| surface | `#FFFFFF` | `#1E1B2B` |
| text | `#1D1B2E` | `#ECEAF7` |
| muted | `#575470` | `#ABA6C4` |
| rule (fill only) | `#DCDAE8` | `#34304A` |
| branch main (violet) | `#5B3FD1` | `#A897FF` |
| branch feature (green) | `#0B7A60` | `#4FD1A8` |
| branch hotfix (orange) | `#B8460B` | `#FF9A62` |

**Layout principle.** A vertical timeline rail with coloured branch lanes on the left, content entries to the right aligned to their commit nodes. Medium density, left-aligned; projects are branches, posts are commits, the article is a "diff" with a calm reading column.

**Signature.** The commit graph rail in SVG: coloured lanes, nodes and merge curves; each node shows a short hash-like id derived from the item id, and the current focus is a node at the top labelled "HEAD".

**Risk.** Can drift into a GitHub clone or a hacker-terminal look. No dark-only default, no monospace body text, no GitHub colours or iconography.

---

## 09 · `hash-patterns` · Hash Patterns

**Guiding idea.** Every item gets its own deterministic pattern, computed from its id the way a hash turns data into a fingerprint. The pages become a colourful, modular mosaic that shows playful curiosity and a feel for the mathematics behind Bitcoin and AI, while one consistent type family and a quiet reading view keep it competent.

**Scale:** 9

**Typography**
- One family: Recursive (variable). Headlines with Casual axis around 0.5 and weight 800; body Sans Linear 400; code Mono Linear 400.

**Palette**

| Token | Light | Dark |
|---|---|---|
| bg | `#FFFFFF` | `#15161A` |
| surface | `#F2F3F5` | `#1F2026` |
| text | `#17181C` | `#EDEEF1` |
| muted | `#4F525A` | `#A9ACB5` |
| cobalt | `#2948B8` | `#8EA2FF` |
| persimmon (fill only in light) | `#D2501F` | `#FF8A5C` |
| mustard (fill only in light) | `#E5B12E` | `#F2C94C` |
| pine | `#1F6B52` | `#5CC49A` |

**Layout principle.** A modular tile grid (square units) where each project and post is a tile with its generated pattern; the hero is one large tile. Medium-high density on overview pages, a calm single column for the article.

**Signature.** Generated identicon-style patterns (SVG, built in JS from a simple string hash of each id): same id, same pattern, on every page and in both modes. Hovering or focusing a tile shows the "seed" that produced it.

**Risk.** Can look like an NFT gallery or crypto hype. Patterns stay flat and geometric in four calm colours, no gradients, no "mint", no price-like numbers.

---

## 10 · `node-map` · Node Map

**Guiding idea.** The home page is a map of connected ideas: Bitcoin, Digital Assets, AI, Software Engineering and Banking as hubs, with projects and posts as nodes linked to every topic they touch. It invites exploration, the most curious and tech-forward direction, while a plain list view of the same nodes keeps everything accessible and shows a clear mind behind the network.

**Scale:** 10 (most tech-like)

**Typography**
- Headline and body: Geologica (300, 400, 600; sharpness axis higher for headlines)
- Code: Spline Sans Mono (400)

**Palette**

| Token | Light | Dark |
|---|---|---|
| bg | `#EEF0F2` | `#121820` |
| surface | `#FFFFFF` | `#1A222C` |
| text | `#1B2330` | `#E6EBF1` |
| muted | `#4F5968` | `#A6B1BF` |
| edge (fill only) | `#B9C2CE` | `#34404F` |
| topic Bitcoin (amber) | `#9A5B00` | `#F2A93B` |
| topic AI (violet) | `#7A3FB8` | `#C39BF0` |
| topic Software Engineering (teal) | `#0E6F7C` | `#5CC8D6` |
| topic Banking (slate blue) | `#3D5A80` | `#9DB6D8` |

**Layout principle.** Spatial: the hero is a static SVG graph (pre-computed layout, no physics library) with topic hubs and item nodes; every other view is a clean list with topic colour dots. Nodes are real links in a logical tab order; a "List view" toggle shows the same content as a list. Low density on the map, medium elsewhere.

**Signature.** The topic graph: selecting a topic highlights its edges and nodes and dims the rest; the same topic colours mark tags on every page.

**Risk.** Can feel like a data-viz demo or a dark "cyber" network with glowing lines. No glow, no neon, light mode by default from the system, thin grey edges, and the list view always one click away.

---

## Comparison: pairwise distinctness

| NN | Name | Scale | Headline type | Body type | Base hue (light bg / accent) | Layout principle | Density | Signature | Motion |
|---|---|---|---|---|---|---|---|---|---|
| 01 | Ledger | 1 | Caslon display serif | Source Serif 4 | green-grey paper / red ink | two-column ruled rows, tables | medium | red double rule under sections | none |
| 02 | Correspondence | 2 | Bodoni high-contrast serif | Newsreader | white / seal green | one narrow letter column + reference margin | low | embossed monogram, sign-off | none |
| 03 | Drawing Sheet | 3 | Barlow Condensed (DIN-like) | Barlow | drafting grey, blueprint dark / revision red, marker yellow | framed 12-col grid with edge references | medium-high | title block as navigation | none |
| 04 | Intaglio | 4 | Gloock engraved serif | Spectral | lilac paper / old gold, steel teal lines | centred symmetric openers, ornament at edges | medium | guilloché rosette, microtext border | one line-draw on load |
| 05 | Collection | 5 | Familjen Grotesk | Petrona | cool gallery grey / ultramarine | asymmetric wall hanging, wide air | low | museum label with inventory number | none |
| 06 | Working Paper | 6 | STIX Two Text | STIX Two Text + Source Sans 3 notes | white / annotation teal, marker yellow | text column + wide sidenote margin | medium | sidenotes and one highlighted sentence | none |
| 07 | Whiteboard | 7 | Figtree heavy | Figtree + Caveat notes | whiteboard white, slate dark / three markers | loose board sections on dot grid | medium | hand-drawn SVG annotations | stroke draw on load |
| 08 | Commit Graph | 8 | Bricolage Grotesque | Literata | lavender white / violet, green, orange lanes | vertical timeline rail with branch lanes | medium | commit graph with HEAD node | none |
| 09 | Hash Patterns | 9 | Recursive Casual | Recursive Linear | white / cobalt, persimmon, mustard, pine | square tile mosaic | medium-high | generated patterns per id | pattern reveal on focus |
| 10 | Node Map | 10 | Geologica sharp | Geologica | cool light grey / four topic colours | spatial graph + list view | low on map | interactive topic graph | highlight on select |

Every pair differs in at least three of: type genre, base hue, layout principle, signature. Closest pairs and what separates them:

- **01 Ledger vs 02 Correspondence** (both serif, both bank-side): tables and dense rows vs one airy letter column; Caslon vs Bodoni; green-grey paper with red vs white with green.
- **01 Ledger vs 03 Drawing Sheet** (both ruled, both precise): serif and account rows vs condensed sans and framed grid; red ink vs marker yellow; blueprint dark mode.
- **06 Working Paper vs 02 Correspondence** (both text-first): margin sidenotes and figures vs reference line and sign-off; STIX vs Bodoni/Newsreader; teal vs seal green on different hue bases.
- **08 Commit Graph vs 10 Node Map** (both graphs): linear time on one axis vs spatial topics; serif body vs single sans family; branch colours by type vs colours by topic.
- **09 Hash Patterns vs 04 Intaglio** (both generative SVG): flat colourful tiles vs fine single-colour line work; one variable sans vs engraved serif; mosaic vs symmetric framing.
