# Star System Portfolio — Agent Instructions

## Project Context

**Project:** Star System Portfolio
**Type:** 3D interactive space-themed developer portfolio
**Stack:** React 19 + TypeScript + Rolldown-Vite + Three.js/R3F + drei + Tailwind 4 + shadcn primitives
**Deployment:** GitHub Pages (static SPA)

**What This Is:** A 3D space portfolio where planets represent real development areas (Design → Front-end → Back-end → Dados & Algoritmos → Infra & Deploy). An AI "sonda network" belt connects all planets, representing agentic skills. The theme is navigation, not lore.

**Two navigation flows, one console:**

- **ÓRBITA (default, compassado):** explore the solar system, planets, case cards and AI belt at the visitor's pace.
- **SALTO (expresso):** a single `SALTO` button inside the ÓRBITA screen swaps the console screen to a dense project index with search, area filters and a canonical technology sidebar with counts. It is a screen inside `.console__screen`, not a modal; the console sidebar and footer stay visible. The header renders only the CLI command line; navigation controls (`SALTO`, `← ÓRBITA`, `← SISTEMA`) live inside the panel via the shared `screen-action` block.

Both screens use the same project renderer (`src/components/Projects`): `ProjectCollection` renders `ProjectCard`, `ProjectRow` or the full-area `ProjectCase`, and a shared `view-toggle` (CARDS | LISTA) lets the visitor switch. **Cards are the default on both screens**, the choice is shared and persisted in `localStorage` under `projectsView:v1`. Card and case layouts cap at **two columns** on desktop; mobile portrait stays at one column and mobile landscape may use two. "VER CASE COMPLETO" opens the case in the entire results pane instead of stretching one card.

**CV printable:** `BAIXAR CV` opens a print-ready A4 CV (`src/components/Cv`) in a light theme with the photo. The profile (contact, summary, experience, education, languages, curated skills) lives in `cvProfile`; projects are selected at click time from `loadMissions({ force: true })` (D1, static fallback) by full-stack breadth + recency, with a reserved niche slot and a compact "outros projetos" list. The preview is a portal outside the console, uses `window.print()` (browser "Salvar como PDF") and print CSS hides the app; there is no static `public/resume.pdf`.

**Bilingual:** the console, project content, planet text and CV switch between Portuguese and English. The `PT | EN` control lives in the sidebar footer; the choice persists in `localStorage["locale:v1"]` and updates `document.documentElement.lang`. Portuguese is the default for `pt*` browsers; English content is a static overlay over the same ids, so D1 can keep serving Portuguese.

Technology tags are canonical (see `src/components/Planetary/data/technologies.ts`); aliases like "React 19"/"React.js" fold into "React". Clicking a tech tag opens the Salto index filtered by that technology.

**Per-planet perspectives:** multi-area projects carry a `perspectives` map keyed by planet id (see `src/components/Planetary/data/perspectives.ts`). The same project changes role, summary, highlights, challenge/impact and stack depending on the selected planet. In SALTO, an active area filter uses that area's perspective.

**Class hierarchy (BEM):** `console__*` is the shell; `orbit__*` is the planetary screen; `planet-hud__*` is the planet dashboard; `planet-core__*` is the stack index anchored in the HUD's left column; `salto__*` is the index screen; `project-collection__*` is the shared project collection; `project-card__*`, `project-row__*` and `project-case__*` are its layouts; `cv-*` is the printable CV outside the console; `screen-action__*` is the in-panel navigation control. State uses `data-screen="orbit|salto"`, `data-variant="planet|belt"`, `data-perspective="..."`, `data-view="cards|list|case"` and `aria-pressed` on filters instead of modifier classes. Keep the console chrome visible in both screens; the header is only the CLI line.

**Core Value:** Visually demonstrate full-stack development proficiency — including cutting-edge agentic/AI skills — in a way that impresses both technical peers and hiring managers.

## GSD Workflow Enforcement

This project uses the Get Shit Done (GSD) workflow. All work must follow these rules:

1. **Never skip phases** — Each phase must go through: discuss → plan → execute → verify
2. **Read artifacts first** — Always read ROADMAP.md, STATE.md, and REQUIREMENTS.md before starting work
3. **Follow the roadmap** — Work on the current phase only. Don't jump ahead.
4. **Commit atomically** — Each plan gets its own commit.
5. **Verify before marking complete** — Check success criteria before marking a phase done.

## Current State

**Active Phase:** Phase 6 complete (Projects-First Content & D1); Phase 5 (production readiness) open; improvement plans in `plans/`
**Next:** Phase 5 remaining production readiness work (SEO) — see `plans/` for the current improvement backlog

**Key Files:**

- `.planning/ROADMAP.md` — Phase structure and success criteria
- `.planning/STATE.md` — Current project state
- `.planning/REQUIREMENTS.md` — v1 requirements with traceability
- `.planning/PROJECT.md` — Full project context
- `.planning/phases/04-polish-accessibility/` — Phase 4 plans and summary
- `.planning/phases/06-projects-first-d1/` — Phase 6 plan and summary
- `.planning/config.json` — Workflow preferences (YOLO, fine granularity, parallel, genius models)

## Technical Constraints

- **Deployment:** GitHub Pages — must work as static SPA
- **Performance:** 60fps target on mid-range hardware, DPR capped at 2
- **Data:** Static TypeScript archive is the source of truth and fallback; Cloudflare D1 serves the same content at runtime
- **D1:** Public read-only content API + anonymous session counter; no public writes to project data
- **Three.js:** Pinned to 0.182.0 (do not upgrade without checking R3F/drei compatibility)
- **React 19:** Required for @react-three/fiber v9
- **Design tokens:** `src/styles/tokens.css` is the source of truth; `npm run check:tokens` blocks raw layout dimensions
- **Quality gates:** `.github/workflows/ci.yml` runs `lint`, `format:check`, `lint:css`, `check:tokens`, `check:techs`, `check:en`, `typecheck`, the Worker typecheck, `d1:seed:check` and the Vitest suite, then the Playwright e2e suite (minus the OS-sensitive `@pixel` snapshots) against the production build; `npm run test:visual` covers layout (1440/1280/1024/768), keyboard/focus, reduced motion, i18n and SALTO pixel snapshots locally
- **Keyboard contract:** belt and planets are buttons; keyboard-opened HUD focuses `← SISTEMA`; closing restores focus after the orbit remounts; Escape closes HUD and SALTO
- **External links:** any link that opens another site uses `ExternalLinkIcon` and an `aria-label` ending in “(abre em nova aba)”; mailto links do not get the arrow
- **Reduced motion:** `usePrefersReducedMotion` stops the orbit loop and 3D animation; CSS transitions are disabled
- **i18n:** PT/EN via `src/i18n` (typed dictionary, `?lang=` → `locale:v1` → browser language). English project content is a static overlay (`src/components/Planetary/data/content.en.ts`); D1 keeps serving Portuguese and missing overlay fields fall through.
- **shadcn scope:** primitives only (`Input`, `ToggleGroup`); HUD/3D styling stays in tokenized CSS

## Codebase Structure

```
src/
├── components/
│   ├── ConsoleShell.tsx       # Console shell: header, stage, sidebar, footer
│   ├── ConsoleHeader/         # CLI command line only
│   ├── Projects/              # ProjectCard, ProjectRow, ProjectCase, collection, view toggle
│   ├── Cv/                    # Printable CV: profile, project selection, preview, print CSS
│   ├── Salto/                 # SALTO screen + technology navigation
│   ├── Planetary/             # ÓRBITA screen
│   │   ├── data/              # Archive, D1 hooks, technologies, perspectives
│   │   ├── PlanetarySystem/   # Orbital animation + planet rendering
│   │   └── UI/                # Tabs, Card primitives, symbols
│   ├── SideStrip/             # Console sidebar: profile, stack, CV trigger, visits
│   ├── Onboarding/            # First-visit card
│   └── styles/                # ConsoleShell.css, Console.css
├── curriculo/                 # Reference: latest CV PDF (not bundled)
├── i18n/                     # Locale detection, provider and typed strings
├── lib/
│   ├── portfolio-api.ts      # D1 client with timeout + static fallback
│   ├── mission-guards.ts     # Remote payload normalizers
│   ├── use-escape-layer.ts   # Ordered Escape stack
│   └── color-tokens.ts       # Token reader for SVG/Three.js colour APIs
├── styles/                   # tokens.css (source of truth) + globals.css (Tailwind bridge)
├── App.tsx                   # Root wrapper
└── main.tsx                  # Entry point

worker/                        # Cloudflare Worker + D1 migrations/seed
scripts/generate-d1-seed.ts    # Generates seed.sql from TypeScript data
scripts/check-tokens.mjs       # Blocks raw layout dimensions outside tokens.css
tests/visual/                  # Playwright layout + SALTO visual regression
playwright.config.ts           # Edge locally, Chromium in CI
```
