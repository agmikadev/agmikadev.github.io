# Star System Portfolio

A 3D solar-system portfolio for **Mikael Angelo**, full-stack developer. Planets
are real work areas; the AI belt is where agentic skills live. The metaphor is
navigation, not lore — the projects are the content.

- **Live:** https://agmikadev.github.io/
- **Repository:** https://github.com/agmikadev/agmikadev.github.io
- **API (Cloudflare Worker):** https://star-system-portfolio-api.agmikadesign.workers.dev
- **Português:** [README.pt-BR.md](README.pt-BR.md)

## What it is

- **ORBIT (default):** explore the system, open a planet, read its case cards and
  the AI belt at the visitor's pace.
- **LEAP (SALTO in the UI):** one button inside the ORBIT screen swaps the console
  to a dense project index with search, area filters and a canonical technology
  sidebar with counts. It is a screen inside `.console__screen`, not a modal; the
  console chrome stays visible.
- Both screens share one project renderer (`src/components/Projects`): cards,
  rows or a full-area case, with a shared CARDS | LIST view that persists in
  `localStorage`.
- Multi-area projects carry **per-planet perspectives**: the same project changes
  role, summary, highlights, challenge/impact and stack by area.
- **Printable CV:** `BAIXAR CV` builds an A4 preview in a light theme from
  `cvProfile` plus the live mission list, then uses the browser's print dialog
  ("Save as PDF"). There is no static `resume.pdf`.
- **Bilingual:** the console, project content, planet text and CV switch between
  Portuguese and English from the sidebar footer. English content is a static
  overlay over the same ids, so D1 keeps serving Portuguese and missing fields
  fall through.

## Architecture

```mermaid
flowchart LR
  TS["TypeScript archive<br/>MissionData / perspectives"] -->|npm run d1:seed:generate| SEED["worker/seed.sql"]
  SEED -->|wrangler d1 execute| D1[(Cloudflare D1)]
  D1 --> W[Cloudflare Worker API]
  W -->|"fetch, 3.5 s timeout"| APP[React SPA on GitHub Pages]
  TS -->|"bundled fallback"| APP
```

The static TypeScript archive is the source of truth **and** the fallback: the
app renders instantly from it, then swaps in D1 content when the Worker answers.
D1 lets content change without a frontend deploy; `DATA_VERSION` in
`src/lib/portfolio-api.ts` cache-busts the browser and edge cache. Remote payloads
are normalized by hand-written guards (`src/lib/mission-guards.ts`), so a
malformed row cannot white-screen the index, the HUD or the CV.

## Engineering decisions

- **Design tokens enforced by a linter.** `npm run check:tokens`
  (`scripts/check-tokens.mjs`) fails when a layout dimension or a raw colour
  bypasses `src/styles/tokens.css`.
- **Bilingual by construction.** `src/i18n` holds a typed PT/EN dictionary and a
  locale provider; English project content is a static overlay keyed by id, so
  the same D1 payload can serve both languages.
- **Layout and keyboard tests, not just screenshots.** Playwright
  (`tests/visual/`) checks overflow and column counts at 1440/1280/1024/768,
  the keyboard contract (Tab/Enter/Escape, focus restoration), onboarding,
  reduced motion, the CV and the two OS-sensitive SALTO pixel snapshots.
- **Reduced motion is a feature.**
  `src/lib/use-prefers-reduced-motion.ts` stops the orbit loop and 3D animation
  while keeping every screen usable.
- **One Escape layer stack.** `src/lib/use-escape-layer.ts` closes exactly one
  overlay per Escape, top-most first.
- **The orbit loop writes to refs, not React state.** The belt network is updated
  imperatively, so an open HUD no longer re-renders 60 times per second.
- **Three.js and the CV load on demand.** `Planet3D` and `CvPreview` are lazy
  chunks behind a small `ErrorBoundary`; the entry bundle stays under 500 kB.
- **Edge content with a hard fallback.** `src/lib/portfolio-api.ts` keeps the last
  good payload, retries after a failure and falls back to the static archive.
- **Unit tests for the logic visitors see.** `npm test` (Vitest) covers CV project
  selection, technology canonicalization, perspectives, seed SQL and the Worker
  helpers.
- **CI on every pull request.** `.github/workflows/ci.yml` runs the cheap checks
  first, then Playwright against the production build, and uploads traces on
  failure. `deploy.yml` calls it before publishing to GitHub Pages.

## Stack

- React 19 + TypeScript + Rolldown-Vite
- Three.js + React Three Fiber + drei (lazy chunk)
- Tailwind CSS 4 + CSS design tokens
- Cloudflare Worker + D1 (content API and anonymous visit counter)
- GitHub Pages (static SPA)

## Getting started

Requirements: Node 22+ (see `.nvmrc`) and npm.

```bash
npm install
npx playwright install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

Local Playwright runs use the installed Microsoft Edge; CI installs Chromium.

## Quality gates and testing

| Script                     | What it runs                                      | In CI |
| -------------------------- | ------------------------------------------------- | ----- |
| `npm run lint`             | ESLint                                            | yes   |
| `npm run format:check`     | Prettier                                          | yes   |
| `npm run lint:css`         | Stylelint                                         | yes   |
| `npm run check:tokens`     | layout and colour token guard                     | yes   |
| `npm run check:techs`      | every canonical technology has a category         | yes   |
| `npm run check:en`         | every mission, planet and tool has English text   | yes   |
| `npm run typecheck`        | `tsc -b` for app, scripts and tests               | yes   |
| `npm run worker:typecheck` | Worker TypeScript                                 | yes   |
| `npm run d1:seed:check`    | committed `worker/seed.sql` matches its sources   | yes   |
| `npm test`                 | Vitest unit tests                                 | yes   |
| `npm run test:visual`      | full Playwright suite (local, incl. `@pixel`)     | no    |
| `npm run test:e2e:ci`      | Playwright minus `@pixel`, against `vite preview` | yes   |

SALTO pixel baselines are `win32` files generated locally:

```bash
npm run test:visual:update
```

## Content

Static data lives in `src/components/Planetary/data/`:

- `MissionData.ts` — projects and their areas
- `perspectives.ts` — per-planet reading of multi-area projects
- `BeltData.ts` — AI belt tools and proficiency
- `PlanetaryData.ts` — areas, stack and proficiency
- `technologies.ts` — canonical technology names, aliases and categories
- `content.en.ts` — English overlay for missions, perspectives, planets and tools

After editing content, regenerate and check the D1 seed, then bump `DATA_VERSION`:

```bash
npm run d1:seed:generate
npm run d1:seed:check
cd worker && npm run db:seed:remote
```

The Worker and migrations live in `worker/` — see
[`worker/README.md`](worker/README.md) for endpoints and the free-tier limits.

## Project structure

```
src/
├── components/
│   ├── ConsoleShell.tsx       # Shell: header, stage, sidebar, footer
│   ├── ConsoleHeader/         # CLI command line only
│   ├── Projects/              # Card, row, case, collection, view toggle
│   ├── Cv/                    # Printable CV: profile, selection, preview
│   ├── Salto/                 # LEAP index screen + technology navigation
│   ├── Planetary/
│   │   ├── data/              # Archive, D1 hooks, technologies, perspectives
│   │   ├── PlanetarySystem/   # Orbit animation + planet HUD + 3D planet
│   │   └── UI/                # Tabs, Card primitives, symbols
│   ├── SideStrip/             # Console sidebar: profile, stack, CV, visits
│   ├── Onboarding/            # First-visit card
│   ├── ErrorBoundary.tsx      # Guards the lazy 3D and CV subtrees
│   └── styles/                # ConsoleShell.css, Console.css
├── curriculo/                 # Reference CV PDF (not bundled)
├── i18n/                      # Locale detection, provider and typed strings
├── lib/
│   ├── portfolio-api.ts       # Worker client with timeout + static fallback
│   ├── mission-guards.ts      # Remote payload normalizers
│   ├── use-escape-layer.ts    # Ordered Escape stack
│   └── color-tokens.ts        # Token reader for SVG/Three.js colours
├── styles/
│   ├── tokens.css             # Source of truth for design tokens
│   └── globals.css            # Base + Tailwind @theme bridge
├── App.tsx                    # Root wrapper
└── main.tsx                   # Entry point

worker/                        # Cloudflare Worker + D1 migrations/seed
scripts/                       # Seed generator, token/tech guards
tests/visual/                  # Playwright layout, a11y, CV, navigation, SALTO
```

## Deploy

Pushes to `main` run the reusable CI workflow and then deploy the built `dist/`
to GitHub Pages. The build uses the default Worker defined in
`src/lib/portfolio-api.ts`; override it with the `VITE_PORTFOLIO_API_URL` env var
locally or the `PORTFOLIO_API_URL` repository variable in Actions.

## Project links

- [SmartKitchen](https://smartkitchen-ui.vercel.app)
- [Hellz](https://hellzguild.vercel.app)
- [FootScout](https://footscout.vercel.app)
- [UIMaga](https://ui-maga.vercel.app)
