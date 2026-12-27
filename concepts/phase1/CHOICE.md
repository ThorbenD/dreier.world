# Phase 1 look: Thorben's choice

Artifact (private): https://claude.ai/artifact/7GK9UQMWuSvSQmbzjSD8wV

## Round 1: concept (2026-12-27)

Thorben (verbatim, relayed by the orchestrator):

> „Ich finde B gut gelungen, vielleicht nochmal in anderen Farben, aber das Layout finde ich super!“

> „C mag ich gar nicht, A ist ok“

Decision: **Concept B ("Morgen") for the terminal and the reading mode.** Layout, fonts (Atkynson Mono NF, Atkinson Hyperlegible Next) and interactions are fixed. Only the colours are open. C is out (no saturated cobalt, lemon, poster feel or handwriting). A is acceptable, so its navy/brass/ultramarine became one of the B colour schemes ("Tresor").

## Round 2: colour scheme

Four schemes for B, each light and dark, in `shared/b-palettes.css`: Salbei (original), Tresor (from A), Fjord, Flieder. axe (WCAG 2.1 AA) shows 0 violations for every scheme × theme × page (terminal, home, post, CV) at 1280 px and 375 px.

Final decision (2026-12-27, relayed by the orchestrator): **look B with three themes, Fjord (default), Salbei and Tresor, each light and dark.** Flieder is dropped.

- Light/dark default follows `prefers-color-scheme`.
- Switching: terminal commands `theme fjord|salbei|tresor` and `theme light|dark`, plus a small switcher in the reading mode. The choice persists across terminal and reading mode (localStorage).
- Later (Phase 1b, not now): hidden fun themes revealed via `help --all`, and a high-contrast theme.

## Tokens per theme and mode

Source: `shared/b-palettes.css` (apply-part maps these to `src/styles/tokens.css`). All text tokens meet WCAG AA (4.5:1) on `--bg` and `--surface`; `--ghost` and `--frame` are decorative. On the primary button, text uses `--bg` on `--accent`.

### Fjord (default)

| Token | Role | Light | Dark |
|---|---|---|---|
| `--bg` | page background | `#edf1f4` | `#131b22` |
| `--surface` | panels, intent rows | `#f9fbfc` | `#1a242d` |
| `--line` | borders, dotted leader | `#c9d3dc` | `#2e3c48` |
| `--code-bg` | code blocks | `#e1e8ee` | `#1a242d` |
| `--fg` | text | `#16212b` | `#e3eaf0` |
| `--muted` | secondary text | `#4f5e6c` | `#9eadba` |
| `--primary` | path segment, dates, role line | `#0f5280` | `#7cc0f0` |
| `--accent` | git segment, prompt chevron, primary button | `#a8401f` | `#ff9c7a` |
| `--link` | links, clickable output | `#0f5280` | `#8ccaf5` |
| `--ok` | status ok | `#2b6e3f` | `#86d49a` |
| `--err` | errors | `#b3261e` | `#ffa198` |
| `--ghost` | autosuggestion (decorative) | `#8796a3` | `#64737f` |
| `--frame` | prompt frame (decorative) | `#9aa8b4` | `#4a5a68` |
| `--caret` | input caret | `#a8401f` | `#ff9c7a` |
| `--focus` | focus ring | `#a8401f` | `#ff9c7a` |
| `--intent-bg` | intent row background | `#ffffff` | `#1a242d` |
| `--intent-hover` | hover background | `#e0e8ef` | `#23303b` |

### Salbei

| Token | Role | Light | Dark |
|---|---|---|---|
| `--bg` | page background | `#eef2ee` | `#161d1a` |
| `--surface` | panels, intent rows | `#f8faf7` | `#1d2622` |
| `--line` | borders, dotted leader | `#cfd8d1` | `#33413a` |
| `--code-bg` | code blocks | `#e3eae5` | `#1d2622` |
| `--fg` | text | `#1a2420` | `#e4ece7` |
| `--muted` | secondary text | `#55625b` | `#a1b1a8` |
| `--primary` | path segment, dates, role line | `#0a6b64` | `#67d3c6` |
| `--accent` | git segment, prompt chevron, primary button | `#8c2a66` | `#f2a2d0` |
| `--link` | links, clickable output | `#0a5c78` | `#8fd3f0` |
| `--ok` | status ok | `#2b7339` | `#84d68f` |
| `--err` | errors | `#a8322a` | `#ffa198` |
| `--ghost` | autosuggestion (decorative) | `#8d9991` | `#67766d` |
| `--frame` | prompt frame (decorative) | `#9aa79f` | `#52625a` |
| `--caret` | input caret | `#8c2a66` | `#f2a2d0` |
| `--focus` | focus ring | `#8c2a66` | `#f2a2d0` |
| `--intent-bg` | intent row background | `#ffffff` | `#1d2622` |
| `--intent-hover` | hover background | `#e2ece6` | `#26322d` |

### Tresor

| Token | Role | Light | Dark |
|---|---|---|---|
| `--bg` | page background | `#f1f3f7` | `#0f1724` |
| `--surface` | panels, intent rows | `#fbfcfd` | `#172235` |
| `--line` | borders, dotted leader | `#ccd4df` | `#2a3850` |
| `--code-bg` | code blocks | `#e6eaf1` | `#172235` |
| `--fg` | text | `#142033` | `#dfe6ee` |
| `--muted` | secondary text | `#4b5a70` | `#9eabbd` |
| `--primary` | path segment, dates, role line | `#2448b8` | `#8fb4ff` |
| `--accent` | git segment, prompt chevron, primary button | `#75581b` | `#e3b660` |
| `--link` | links, clickable output | `#1f4fc2` | `#9cc2ff` |
| `--ok` | status ok | `#1f6f54` | `#6fd6a6` |
| `--err` | errors | `#b3261e` | `#ff9b93` |
| `--ghost` | autosuggestion (decorative) | `#8a96a8` | `#637189` |
| `--frame` | prompt frame (decorative) | `#9aa6b8` | `#435272` |
| `--caret` | input caret | `#75581b` | `#e3b660` |
| `--focus` | focus ring | `#2448b8` | `#e3b660` |
| `--intent-bg` | intent row background | `#ffffff` | `#172235` |
| `--intent-hover` | hover background | `#e4e9f1` | `#1f2d45` |

Fonts (unchanged from B): terminal `Atkynson Mono NF` (AtkinsonHyperlegibleMono Nerd Font, subset with Powerline + Octicons), reading text `Atkinson Hyperlegible Next`. Licences: `LICENSES.md`.
