# Rodrigo Gameiro — personal website

Source code of [rodrigogameiro.com](https://rodrigogameiro.com), the personal academic website of **Rodrigo Gameiro, MD, MPH**, a physician and Harvard Medical School researcher who builds clinical AI and studies how it is tested, cleared and used.

## Highlights

- **Static and fast.** [Astro](https://astro.build) 7, with no client-side framework. The only JavaScript is a small inline script, for the light/dark switch and to close the language menu when the visitor leaves the page. Lighthouse scores 100 for performance, accessibility, best practices and SEO on desktop and on throttled mobile.
- **Liquid Glass, quietly.** A translucent floating navigation bar with real backdrop blur, and glass-like link buttons, in plain CSS. The content itself sits on plain tiles. Light and dark themes follow the system setting through `light-dark()`, and a switch in the navigation bar (in its language menu on phones) overrides it (the choice is remembered, and applied before the first paint, so it never flashes). Visitors who ask for reduced transparency, more contrast or forced colors get solid, high-contrast surfaces.
- **Three languages.** English at the root, Portuguese and Spanish under `/pt/` and `/es/`, all from the same templates. The language menu is a native popover that works without JavaScript and leads to the same page in each language, and `hreflang` links tell search engines about the other versions. When a text changes in one language but not in the others, the build stops and names it.
- **Search-engine identity.** One JSON-LD graph (`WebSite` + `ProfilePage` + `Person`) ties the site to every public profile through `sameAs`, alongside `rel="me"` links, canonical URLs, a sitemap, and portrait images for link previews generated at build time. The publications page marks up each published work (`ScholarlyArticle`, with its DOI and PubMed identifiers) with the same `Person` among its authors, and ends with a Media section of talks and press, each linked page marked up as one that `mentions` that `Person`.
- **Typed content.** Publications and media entries are JSON files validated against Zod schemas at build time; profile, project and interface texts are typed TypeScript modules. Each text sits next to its translations.
- **Security.** A hashed Content Security Policy, strict response headers, GitHub Actions pinned to commit SHAs, and Dependabot. Email addresses are written as HTML entities to deter simple harvesters. The site sets no cookies and has no analytics.

## Getting started

Requires Node.js 26 LTS (see [`.nvmrc`](.nvmrc); Astro 7 needs ≥ 22.23.4).

```bash
nvm use
npm ci
npm run dev
```

The site runs at <http://localhost:4321>.

## Scripts

| Command                      | What it does                                                                |
| ---------------------------- | --------------------------------------------------------------------------- |
| `npm run dev`                | Development server with hot reload                                          |
| `npm run build`              | Check that no translation is behind, then build to `dist/`                  |
| `npm run preview`            | Serve the built site locally                                                |
| `npm run preview:cloudflare` | Serve the built site through Cloudflare's runtime (headers, redirects, 404) |
| `npm run check`              | Type-check Astro and TypeScript files, and the Worker                       |
| `npm run lint`               | ESLint (TypeScript, Astro and accessibility rules)                          |
| `npm run format`             | Format with Prettier (`format:check` verifies only)                         |
| `npm test`                   | Test the translation check                                                  |
| `npm run translations`       | Record the texts after updating them in every language                      |
| `npm run validate:html`      | Validate the built HTML                                                     |
| `npm run validate:links`     | Check internal links and `#anchors` in the built site                       |
| `npm run lighthouse`         | Lighthouse CI with score assertions                                         |
| `npm run verify`             | Everything above except Lighthouse, in order                                |
| `npm run icons`              | Regenerate the favicons from the "RG" monogram                              |

## Editing content

| Content                               | File                                                       |
| ------------------------------------- | ---------------------------------------------------------- |
| Name, bio, emails and profile links   | [`src/data/profile.ts`](src/data/profile.ts)               |
| Current work, grouped by theme        | [`src/data/projects.ts`](src/data/projects.ts)             |
| Publications                          | [`src/data/publications.json`](src/data/publications.json) |
| Talks and press (the Media section)   | [`src/data/media.json`](src/data/media.json)               |
| Headings, buttons and labels          | [`src/i18n/ui.ts`](src/i18n/ui.ts)                         |
| Portrait                              | [`src/assets/headshot.jpg`](src/assets/headshot.jpg)       |
| Site settings (dates, repository URL) | [`src/site.config.ts`](src/site.config.ts)                 |

The publications and media schemas live in [`src/content.config.ts`](src/content.config.ts); a malformed entry fails the build. After a content change, update `dateModified` in `src/site.config.ts`.

### Languages

Every text is an object with one key per language: `{ en, pt, es }`. Titles, authors, journals and institutions stay as published.

[`src/i18n/translations.lock.json`](src/i18n/translations.lock.json) has a fingerprint of each text, saved when its languages last matched. The build stops when a text has since changed in some languages but not in all, and names it:

- After updating the others, run `npm run translations` and commit the lock file with the texts.
- When the others need no change (a typo in one of them, say), run `npm run translations -- --confirm <name>`.

### New pages

A page is a template in `src/views/`, its address in each language in [`src/i18n/locales.ts`](src/i18n/locales.ts), one small file per language in `src/pages/`, and one line per language in [`public/_redirects`](public/_redirects).

## Project structure

```text
.
├── .github/              CI, weekly external-link check, Dependabot
├── public/               favicons, response headers and redirects
├── scripts/              translation check, favicon generator
├── src/
│   ├── assets/           portrait (optimized at build time)
│   ├── components/       Header, Footer, PublicationItem, WorkTheme, …
│   ├── data/             all site content, in each language
│   ├── i18n/             languages, page addresses, headings and labels
│   ├── layouts/          BaseLayout: <head>, SEO and structured data
│   ├── lib/              data access, typography, JSON-LD builders, image generation
│   ├── pages/            the addresses of the site: pages, robots.txt, images
│   ├── scripts/          theme switch, inlined in the page head
│   ├── styles/           design tokens, base styles and the glass material
│   └── views/            page templates, shared by every language
└── worker/               Cloudflare Worker: unlisted files and the 404 page
```

## Deployment

The site is served by **Cloudflare Workers static assets** ([`wrangler.jsonc`](wrangler.jsonc)) at its one canonical origin, `https://rodrigogameiro.com`. [`public/_headers`](public/_headers) sets the response headers, and [`public/_redirects`](public/_redirects) the permanent redirects within the site.

Requests that match no file go to a small Worker, [`worker/index.ts`](worker/index.ts). It serves unlisted files, which are shared by link and stored in Workers KV rather than in this repository, and returns the 404 page, in the language of the address, for everything else.

## License

The **source code** is released under the [MIT License](LICENSE).
The **content** (text, publication data and the "RG" monogram) is © Rodrigo Gameiro, all rights reserved. Photographs are © their respective owners. None of the content is covered by the MIT License.
