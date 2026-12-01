# Plan 019: Correct the docs and give the repo an English README with an architecture section

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- README.md AGENTS.md worker/README.md .planning/STATE.md`

> **Sequential-execution rule**: plans run in the order of `plans/README.md`.
> Changes to in-scope files made by plans listed *before* this one are expected
> and are not drift. Locate code by symbol/class names, not line numbers
> (line numbers are hints from commit `23309ea`). STOP only when the code a step
> targets is structurally different from the excerpt (renamed, removed, or
> rewritten by something other than an earlier plan). Never run remote D1
> migrations/seeds, Worker deploys, `git push` or PR creation.

## Status

- **Priority**: P1 for the English README (the GitHub repo page is often a reviewer's first contact); P2 for the corrections
- **Effort**: S–M
- **Risk**: LOW (docs only)
- **Depends on**: none to start. Re-run Step 5 ("Testing" section) after plan 018 if 018 lands later.
- **Category**: docs
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

- The repository (`github.com/agmikadev/agmikadev.github.io`) is linked from the
  portfolio itself, and engineers reviewing the candidate will open it. Its
  README is Portuguese-only and has no architecture overview. That section is
  where the engineering decisions (static archive as source of truth, generated
  D1 seed, client timeout + fallback, per-planet perspectives, token linter,
  visual tests) become visible.
- `AGENTS.md` is read by coding agents as ground truth and has wrong statements,
  so agents edit the wrong files or follow stale phase info.
- `worker/README.md` has a wrong API example.

## Current state (verified)

`AGENTS.md`:
- `:40-41` — "Active Phase: Phase 4 complete — Polish & Accessibility / Next: Phase 5 ..." while `:49` already lists `.planning/phases/06-projects-first-d1/` (Phase 6 is complete per `.planning/ROADMAP.md`: `[x] **Phase 6: Projects-First Content Refresh & D1**`).
- `:59` — "React 19: Required for @react-three/fiber v9 and postprocessing v3" — no postprocessing package in `package.json`.
- `:61` — "Quality gates: `lint`, `lint:css`, `check:tokens` run in CI before build" — CI also runs `test:visual:layout` (layout, a11y, cv).
- `:83` — tree shows `styles/  # tokens.css, globals.css, ConsoleShell.css, Console.css` under `components/`; actually `src/styles/` holds `tokens.css` and `globals.css`, and `src/components/styles/` holds `Console.css` and `ConsoleShell.css`.
- `:87` — "App.css # Global CSS tokens"; open `src/App.css` line 1 to confirm it says tokens were migrated out, and describe it accordingly.

`README.md` (Portuguese):
- `:60-69` tree ends with `└── worker/  # Cloudflare Worker + migrações D1` **inside** the `src/` block; `worker/` is at the repo root.
- `:144` — `npm run test:visual  # Playwright: layout + regressão visual do SALTO` (also runs a11y, navigation, cv).
- `:122-134` "Rodando" — no Node version, no `npx playwright install`, no note that local tests use the installed Microsoft Edge (`playwright.config.ts` `channel: "msedge"` unless `CI`).
- Live URL, repo URL and API URL lines near the top are correct.

`worker/README.md`:
- `:47` — `GET /v1/missions?planet=front-end`; planet ids are `aesthetica`, `interactron`, `nodeon`, `logus-prime`, `infra-x` (see `worker/src/index.ts` root endpoint list using `?planet=interactron`).
- `:61-63` — CORS default lists only `agmikadev.github.io` and Vite; `wrangler.toml` `ALLOWED_ORIGINS` and `DEFAULT_ALLOWED_ORIGINS` in `worker/src/index.ts` also include `https://angelomikaa.github.io` and preview ports 4173.
- `:66-72` "Atualizar conteúdo" — does not mention bumping `DATA_VERSION` in `src/lib/portfolio-api.ts`.

`.planning/STATE.md:8-14` — same stale Phase 4/5 state (planning file; update only the "current position" lines).

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Check links/paths you mention exist | `ls <path>` for each path written into docs | exists |
| Markdown sanity | `npx --yes markdownlint-cli2 README.md README.pt-BR.md` (optional) | no errors that break rendering |

## Scope

**In scope**: `README.md` (becomes English), `README.pt-BR.md` (create — current Portuguese README, corrected), `AGENTS.md` (factual lines only), `worker/README.md`, `.planning/STATE.md` (current-position lines only).
**Out of scope**: rewriting AGENTS.md's instructions/policies; `.planning/` phase docs; any code.

## Git workflow

- Branch: `advisor/019-docs`; commits `docs: fix stale facts in AGENTS.md and worker README`, `docs: add English README with architecture overview`.

## Steps

### Step 1: Fix AGENTS.md facts

Edit only the lines listed above: current phase → "Phase 6 complete (Projects-First Content & D1); Phase 5 (production readiness) open; improvement plans in `plans/`"; drop "and postprocessing v3"; quality gates line → list what CI actually runs (read `.github/workflows/deploy.yml` at execution time — it may have changed via plans 005/018); fix the tree (`src/styles/` vs `src/components/styles/`, `App.css` description).

**Verify**: `grep -n "postprocessing" AGENTS.md` → none; `grep -n "Phase 4 complete" AGENTS.md` → none.

### Step 2: Fix worker/README.md

`?planet=interactron`; CORS list matching `wrangler.toml`; add step "bump `DATA_VERSION` in `src/lib/portfolio-api.ts`" to the update procedure (and `npm run d1:seed:check` if plan 016 is done).

**Verify**: `grep -n "planet=front-end" worker/README.md` → none.

### Step 3: Portuguese README → README.pt-BR.md

`git mv README.md README.pt-BR.md`, then apply the README fixes listed above
(worker path, test description, setup prerequisites). Add at the top:
`> English version: [README.md](README.md)`.

### Step 4: New English README.md

Write `README.md` in English with these sections (keep it under ~200 lines):
1. Title + one-line pitch + links (live site, API, `README.pt-BR.md`).
2. **What it is** — two navigation flows (ORBIT and the LEAP/SALTO project index), per-planet perspectives, printable CV generated from live data.
3. **Architecture** — a Mermaid diagram (GitHub renders it):
   ```mermaid
   flowchart LR
     TS[TypeScript archive<br/>MissionData / perspectives] -->|npm run d1:seed:generate| SEED[worker/seed.sql]
     SEED -->|wrangler d1 execute| D1[(Cloudflare D1)]
     D1 --> W[Cloudflare Worker API]
     W -->|fetch, 3.5 s timeout| APP[React SPA on GitHub Pages]
     TS -->|bundled fallback| APP
   ```
   plus a paragraph: static archive is the source of truth and fallback; D1 lets content change without a frontend deploy; `DATA_VERSION` cache-busts; perspectives merge per planet.
4. **Engineering decisions** — 4–6 bullets with links to files: token linter (`scripts/check-tokens.mjs`), Playwright layout/a11y tests (`tests/visual/`), reduced-motion support (`src/lib/use-prefers-reduced-motion.ts`), keyboard contract, the D1 fallback (`src/lib/portfolio-api.ts`). Only state what exists at execution time.
5. **Stack**.
6. **Getting started** — Node version (from `.nvmrc` if plan 016 is done, else "Node 22+"), `npm install`, `npm run dev`, `npx playwright install`, note about Edge locally.
7. **Quality gates / Testing** — table of scripts and which run in CI (read the workflow files).
8. **Project structure** (corrected tree).

**Verify**: every file path mentioned in README.md exists (`ls` each); the Mermaid block is fenced with ```` ```mermaid ````.

### Step 5: STATE.md

Update the current-position lines in `.planning/STATE.md` to match Step 1.

## Done criteria

- [ ] `README.md` is English with Architecture + Engineering decisions sections and a Mermaid diagram
- [ ] `README.pt-BR.md` exists and links back
- [ ] AGENTS.md, worker/README.md, STATE.md corrections applied (greps above clean)
- [ ] No code files changed
- [ ] `plans/README.md` status row updated

## STOP conditions

- You cannot confirm a claim from the code at execution time — leave it out rather than guess.
- AGENTS.md changes would alter instructions/policies (not just facts) — stop and ask.

## Maintenance notes

- When plans 006/011/018 land, update the Engineering decisions and Testing sections (bundle split, i18n, CI on PRs).
- Pin the repo on the GitHub profile and set the repo description/topics in GitHub settings (maintainer).
