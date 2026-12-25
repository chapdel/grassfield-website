# Grassfield website

The site of Grassfield, a desktop session for Omarchy, in French and English. Next.js 16 (App Router), React 19 and
TypeScript, exported as static files (`out/`): no server, any static host works.

**Private until the public launch.** Crawlers are refused (`robots.txt`, `noindex`, `X-Robots-Tag`) until then.

## The form

It follows the product's direction (grassfield `docs/cahier-des-charges.md`, ADR-0068): familiar in habits, distinct in
form. A page is a stack of plateaus. Each has a band with its name; the bands above and below stay on screen, so the
whole page is always visible and one click away. The last one is always Install.

- The colours are the product's, one palette with no light and dark version. No screenshot, no gradient text, no card.
- Titles in Fraunces, text in Inter. No Apple name or likeness, no performance figure, no planned feature shown as done.
- Below 900 px wide or 640 px high, one band shows at a time and a Menu button opens the stack.
- The desktops are drawn, and say so. On the home page they can be used: windows move, fold, snap and stack.

## Commands

| | |
|---|---|
| `npm ci` | install (Node 22, see `.nvmrc`) |
| `npm run dev` | local dev server |
| `npm run lint` · `npm run typecheck` | ESLint · `tsc` |
| `npm run build` | static export to `out/`, then a Content Security Policy in each page (`scripts/csp.mjs`) |
| `node scripts/serve.mjs` | serve `out/` on http://localhost:4321 |
| `npm test` | Playwright on the built site, desktop and phone. `site.spec.ts`: every page in both languages (errors, overflow, axe, headings, target sizes, language link), the scenes, the Menu, the Install page's facts, withdrawn claims, no third-party request, the CSP. `reach.spec.ts`: the keyboard on every page and on the drawn desktop, five small windows, a refused clipboard, Back, reduced motion, no JavaScript, print, forced colours, the 404 page |
| `npm run check` | all of the above, in order |
| `node scripts/og.mjs` | re-render `public/og.png` from the built home page |
| `node scripts/brand.mjs <grassfield-dir> [--check]` | bring the product's mark, app icons, favicon, palette and sky colours into the site; `--check` exits 1 if the site drifted from the product |
| `node scripts/sounds.mjs <grassfield-dir>` | encode the product's alert sounds and measure the reliefs they draw (needs ffmpeg) |

## Layout

- `src/app/[lang]/`: home, `desktop/`, `apps/`, `security/`, `os/`, `faq/`, `download/`, `legal/`. `/` picks the visitor's
  language in the browser. `src/app/global-not-found.tsx` is the page of a wrong address, in both languages.
- `src/i18n/fr.ts` is the source text; `en.ts` must match its shape (`Dict`). The claims about the product were
  read against its code, its script and its packages at 1.0.0-rc14, and those about Sanaga and Grassfield Notes against the
  commits that release installs. None was tried on a machine. Check them again at each release and when you change one.
- `src/components/Stack.tsx`: the frame of every page (bands, Menu, Install, footer). `Home.tsx` and one component per inner
  page give it their plateaus; `parts.tsx` holds what the inner pages share.
- `src/draw/`: the desktop's drawings as HTML strings, used by the server and by the scenes. `stills.ts` has the inner pages'.
- `src/scenes/`: what moves, plain TypeScript run by `StackScene` (every page) and `HomeScenes` (home). Every scene has a
  reduced-motion form and leaves the words readable without JavaScript. The drawn desktop works with the keyboard too: the
  arrows move a window from its capsule, which is this site's own way.
- `src/lib/release.ts`: the Install page's facts (commands, options, SHA-256, key, packages). The version and its date are in
  `published.ts`, which `.github/workflows/release-sync.yml` keeps up to date. The script's SHA-256 is copied by hand: a
  mismatch fails that workflow.

## Before the public launch

- [ ] Legal review done (owner), then set `robots` to allow, remove `noindex` in `src/app/[lang]/layout.tsx` and the
  `X-Robots-Tag` header in `public/_headers`.
- [ ] Fill `publisher` in `src/lib/site.ts` (name, status, address, e-mail, host): `/legal/` then shows them.
- [ ] Licence of this repository's code (owner).
- [ ] Try the site in Safari and Firefox, and with a screen reader: it has only been tested in Chromium.
- [ ] Confirm "No external audit" on the Security page (owner).
- [ ] Decide whether to add real captures. `scripts/shots.mjs` prepares a set (AVIF and WebP, see its header), but no page
  shows any today: the former ones showed the design before ADR-0068.

## Deployment

Cloudflare, static files only: the Workers project `website` serves `out/` as static assets, with no Worker code
(`wrangler.jsonc`). Its Git integration runs `npx wrangler deploy` on every push to `main`, which builds the site first:
**merging into `main` publishes**.

- `public/_headers`: HSTS, `frame-ancestors 'none'`, nosniff, referrer and permissions policies, COOP, `X-Robots-Tag`; a
  year's cache for `/_next/static/`. `public/_redirects`: the addresses of pages that are gone.
- The Content Security Policy is a `<meta>` that `scripts/csp.mjs` writes into each page: scripts from this origin plus the
  page's own inline scripts by hash. A new origin (fonts, analytics, a video host) needs a line in its `policy()`.
- The fork `chapdel/grassfield-website` is built by Vercel instead (`vercel.json`: the static export and the headers of
  `public/_headers`; change both together). Its `main` answers on `grassfield-website.vercel.app`.
- By hand: `npx wrangler deploy` from a checkout, with `CLOUDFLARE_ACCOUNT_ID` set and a logged-in wrangler.
- Setup, once (owner): Workers & Pages › `website` › Settings › Domains & Routes for `grassfield.site` and
  `www.grassfield.site`, and Builds for the repository `grassfieldhq/website`, branch `main`.

Assets and their licences: `NOTICE.md`.
