# Fonts

Both fonts are licensed under the SIL Open Font License 1.1. The full texts are in this folder.

| File | Font | Source |
|---|---|---|
| `atkynsonmono-nf-400.woff2`, `atkynsonmono-nf-700.woff2` | AtkynsonMono Nerd Font (Atkinson Hyperlegible Mono, © 2020 Braille Institute of America, Reserved Font Names "Atkinson" and "Hyperlegible"). Licence: `OFL-AtkinsonHyperlegibleMono.txt` | Nerd Fonts v3.5.1, `AtkinsonHyperlegibleMono.tar.xz` |
| `atkinson-hyperlegible-next-latin-*.woff2` | Atkinson Hyperlegible Next. Licence: `OFL-atkinson-hyperlegible-next.txt` | `@fontsource/atkinson-hyperlegible-next` 6.0.0 |

The Nerd Font files were subset with fontTools `pyftsubset` and converted to woff2. The subset covers Basic Latin, Latin-1, common punctuation, arrows, box drawing, block elements, geometric shapes, braille, `U+2665`, `U+26A1` and `U+276F`. It keeps only these icon ranges:

- `U+E0A0–E0A3`, `U+E0B0–E0D7`: Powerline and Powerline Extra symbols (Nerd Fonts, MIT)
- `U+F400–F533`: Octicons 18.3.0 (GitHub, MIT)

No other icon sets or brand logos are included. The modified font is served under the family name "Atkynson Mono NF", so it does not use the reserved names.
