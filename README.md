# dreier.world

Source of [dreier.world](https://dreier.world), Thorben Dreier's personal website: a terminal-style home page, a reading mode for posts, projects and CV (German and English), and the design previews that led to the current look.

## Stack

- [Astro](https://astro.build) (static output), TypeScript
- [Pagefind](https://pagefind.app) for search
- Vitest and Playwright for tests
- Static hosting on Apache (see `public/.htaccess`), deployed via GitHub Actions over SSH/rsync

## Run, test, build

Requires Node.js 22 or newer.

```sh
npm ci
npm run dev        # local dev server
npm run check      # astro check + tsc
npm test           # unit and build tests (vitest)
npm run build      # static site in dist/ (incl. search index)
npm run preview    # serve dist/ locally
npm run test:e2e   # Playwright against the built dist/
```

Favicons and the default share image (`public/favicon.*`, `apple-touch-icon.png`, `og.png`) come from `node tools/brand/make-images.mjs`; re-run it when the name or role changes.

More checks (e2e, `.htaccess`, deploy dry run) are listed in [`docs/deploy.md`](docs/deploy.md#local-checks).

## Deploy

CI runs on every branch push and pull request. A push to `main` builds, tests and deploys to the web host. Setup, secrets and rollback: [`docs/deploy.md`](docs/deploy.md).

## Licences

- **Code:** [MIT](LICENSE), © 2026 Thorben Dreier.
- **Content** (`src/content/**` and Thorben's own texts and images): [CC BY 4.0](LICENSE-CONTENT), © 2026 Thorben Dreier.
- **Fonts** and other third-party files keep their own licences, kept next to the files (for example [`public/fonts/LICENSES.md`](public/fonts/LICENSES.md), SIL Open Font License 1.1).

## Credits

- Fonts: Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono (Braille Institute of America, OFL 1.1), icon glyphs from Nerd Fonts, Powerline and GitHub Octicons (MIT: [`MIT-nerd-fonts.txt`](public/fonts/MIT-nerd-fonts.txt), [`MIT-powerline.txt`](public/fonts/MIT-powerline.txt), [`MIT-octicons.txt`](public/fonts/MIT-octicons.txt)). Details in [`public/fonts/LICENSES.md`](public/fonts/LICENSES.md).
- The structure and feature set were inspired by [steipete.me](https://steipete.me); no code or content was copied from it.
