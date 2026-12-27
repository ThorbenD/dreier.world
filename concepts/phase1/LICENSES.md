# Licences for the phase-1 look concepts

Everything in `concepts/phase1/` is served locally. There are no CDNs and no external requests.

## Fonts (all SIL Open Font License 1.1, full texts in `fonts/OFL-*.txt`)

| File | Font | Source |
|---|---|---|
| `geistmono-nf-*.woff2` | GeistMono Nerd Font (Geist Mono 1.702, © 2023 Vercel with basement.studio) | Nerd Fonts v3.5.1 release `GeistMono.tar.xz` |
| `atkynsonmono-nf-*.woff2` | AtkynsonMono Nerd Font (Atkinson Hyperlegible Mono, © 2020 Braille Institute of America; RFN "Atkinson", "Hyperlegible") | Nerd Fonts v3.5.1 `AtkinsonHyperlegibleMono.tar.xz` |
| `monaspice-*-nf-*.woff2` | Monaspice Ne/Rn Nerd Font (Monaspace Neon/Radon, © 2023 GitHub; RFN "Monaspace") | Nerd Fonts v3.5.1 `Monaspace.tar.xz` |
| `geist-latin-*.woff2` | Geist | `@fontsource/geist` 6.0.1 |
| `atkinson-hyperlegible-next-latin-*.woff2` | Atkinson Hyperlegible Next | `@fontsource/atkinson-hyperlegible-next` 6.0.0 |
| `instrument-sans-latin-*.woff2` | Instrument Sans | `@fontsource/instrument-sans` 6.0.0 |
| `instrument-serif-latin-*.woff2` | Instrument Serif | `@fontsource/instrument-serif` 6.0.0 |

The Nerd Font files were subset with fontTools `pyftsubset` to woff2 (modified versions under the OFL; the reserved font names are not used as the web font family names). The subset is Basic Latin, Latin-1, common punctuation, arrows, box drawing, block elements, geometric shapes, braille, `U+2665`, `U+26A1`, `U+276F`, and these icon ranges only:

- `U+E0A0–E0A3`, `U+E0B0–E0D7`: Powerline and Powerline Extra symbols (Nerd Fonts, MIT)
- `U+F400–F533`: Octicons 18.3.0 (GitHub, MIT)

No other Nerd Font icon sets are included: no Font Awesome, Material Design, Codicons or Font Logos and no brand logos.

## Code and content

- `shared/*.js`, `shared/*.css`, `a|b|c/*`: own code for these concepts.
- `shared/content.js`: copy of `previews/shared/content.js` (sample content). `shared/extra.js`: invented sample CV, journey and contact data.
- `thumbs/*.jpg`: screenshots of these concepts.
