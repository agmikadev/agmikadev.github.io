# Plan 021: Remove dead modules, CSS, tokens and the third-party favicon

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git log --oneline 23309ea..HEAD`; this plan re-verifies every item by grep, so drift only matters if an item below is now used.

> **Sequential-execution rule**: plans run in the order of `plans/README.md`.
> Changes to in-scope files made by plans listed *before* this one are expected
> and are not drift. Locate code by symbol/class names, not line numbers
> (line numbers are hints from commit `23309ea`). STOP only when the code a step
> targets is structurally different from the excerpt (renamed, removed, or
> rewritten by something other than an earlier plan). Never run remote D1
> migrations/seeds, Worker deploys, `git push` or PR creation.

## Status

- **Priority**: P2
- **Effort**: S–M
- **Risk**: LOW (dead code; pixel snapshots must stay identical)
- **Depends on**: 008, 009, 022 (they add/remove CSS and data in the same areas). Run before 024 and 011.
- **Category**: tech-debt
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

The repository is itself a portfolio piece; reviewers open it. Dead code reads
as unfinished cleanup: an unused `button.tsx` keeping two dependencies alive,
comment-only CSS files still imported, a permanently hidden duplicate `<h1>`,
stale comments pointing at deleted components, and a token file
(`src/styles/tokens.css`, "the source of truth") of which roughly a fifth is never read.

## Current state (verified at plan time — re-verify each with grep)

| Item | Evidence | Verify unused with |
|---|---|---|
| `src/components/ui/button.tsx` | never imported | `grep -rn "ui/button" src` → none |
| deps `class-variance-authority`, `@radix-ui/react-slot` | only used by `button.tsx` | `grep -rn "class-variance-authority\|react-slot" src` → only button.tsx |
| `src/App.css`, `src/index.css` | contain only a comment ("…migrated to globals.css") | `cat` them; `grep -rn "App.css\|index.css" src scripts` → `App.tsx` import + `scripts/check-tokens.mjs` whitelist |
| `usePlanetData` in `src/components/Planetary/data/hooks.ts` | no callers | `grep -rn "usePlanetData" src` → definition only |
| `YELLOW` in `src/lib/ui-constants.ts` | never imported | `grep -rn "YELLOW" src` → definition only |
| `PlanetModel.speed`, `textureUrl` (`PlanetaryData.ts`) | never read (orbit speed derives from `orbitSize`) | `grep -rn "\.speed\b\|textureUrl" src` → none outside type/data |
| `.planet-hud__mobile-header` | `display: none` at every breakpoint (`Dashboard.css` two rules); JSX in `Dashboard.tsx` renders a hidden duplicate `<h1>` | read both CSS rules |
| `BeltData.ts:2` comment "consumed by Phase 3 (BeltHUD)" | BeltHUD no longer exists | `grep -rn "BeltHUD" src` → only the comment |
| Unreferenced selectors | `Symbols.css`: all `hud-divider*`, `hud-chrome-*`, `hud-dot`, `hud-triple-dot`, `hud-starburst-inline` (only `.hud-starburst` used); `SideStrip.css` `.cycler-divider`, `.sci-fi-divider`, `.flex-spacer`; `globals.css` `.onboarding-close`, `.tab-btn`, `.fade-in-view`; `ProjectCollection.css` `project-collection--cards`/`--list`; `OnboardingOverlay.css` `.onboarding-secondary` (plan 008 may now use it — check) | grep each class name in `src` (`.tsx`, `.ts`) incl. template literals |
| Favicon | `index.html:5` hotlinks `https://www.svgrepo.com/show/195733/planet.svg` | — |

Not dead, keep: `src/curriculo/` PDF (maintainer reference — leave it), the
`Card` component API (simplifying it is a separate refactor).

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npm run typecheck` (016) or `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint`, `npm run lint:css`, `npm run check:tokens` | exit 0 |
| Unit | `npm test` (if 017 done) | pass |
| Visual | `npm run test:visual` | all pass, **no snapshot updates** |

## Scope

**In scope**: files in the table, `package.json`/lock (two deps), `src/App.tsx` (import),
`scripts/check-tokens.mjs` (whitelist entries), `src/styles/tokens.css` (unused tokens),
`public/favicon.svg` (create), `index.html` (favicon link).
**Out of scope**: anything still referenced; renaming; restructuring folders; the CV PDF.

## Git workflow

- Branch: `advisor/021-dead-code`; one commit per group: `chore: remove unused button primitive and deps`, `chore: drop empty css stubs`, `chore: remove dead hud markup and css`, `chore: prune unused tokens`, `chore: self-host the favicon`.

## Steps

### Step 1: Modules and deps
Delete `button.tsx`; `npm uninstall class-variance-authority @radix-ui/react-slot`
(only if Step's grep shows no other user); delete `usePlanetData`, `YELLOW`,
`speed`/`textureUrl` from the type **and** every data object (including any
synthesized belt PlanetModel if plan 022 left one).
**Verify**: typecheck + lint exit 0.

### Step 2: CSS stubs
Delete `src/App.css` and `src/index.css`, the `import './App.css'` in `App.tsx`,
and their entries in `IGNORED_FILES` in `scripts/check-tokens.mjs`.
**Verify**: `npm run check:tokens` exit 0; `npm run build` exit 0.

### Step 3: Dead markup and selectors
Remove the `.planet-hud__mobile-header` JSX and both CSS rules; fix the stale
`BeltData.ts` comment (describe what the file is now). For each selector in the
table, grep; delete only those with zero references.
**Verify**: `npm run lint:css` exit 0; `npm run test:visual` passes with no snapshot diffs.

### Step 4: Unused tokens
Write a throwaway script (do not commit it) that lists every `--name:` defined in
`src/styles/tokens.css` and checks whether `var(--name` appears anywhere in
`src/` (`.css`, `.tsx`, `.ts`) or in `tokens.css` itself (tokens referencing tokens).
Delete only tokens with zero `var()` uses. Keep any token referenced from
TypeScript via `getPropertyValue`.
**Verify**: `npm run check:tokens`, `npm run lint:css` exit 0; visual suite passes with no snapshot diffs.

### Step 5: Local favicon
Create `public/favicon.svg`: a simple original planet glyph (circle + ring) in
the brand accent `#a9fc03` on transparent background, ≤ 1 KB, hand-written SVG.
Do **not** download the svgrepo file. Point `index.html` at `/favicon.svg`.
**Verify**: `grep -n "svgrepo" index.html` → none; `ls public/favicon.svg`.

## Done criteria

- [ ] Every table item removed or reported as still used
- [ ] Typecheck, lint, lint:css, check:tokens, build exit 0
- [ ] `npm run test:visual` passes with **zero** snapshot updates
- [ ] `plans/README.md` status row updated

## STOP conditions

- Any pixel snapshot differs — something "dead" was live; restore it and report.
- A dependency removal breaks the build.

## Maintenance notes

- Consider a CI check for unused exports/files (e.g. `knip`) — deferred, needs config tuning.

## Execution record (reconciled 2026-12-01)

Source: `plans/EXECUTION-NOTES.md`. Verified against HEAD `b98be8c`.

- **Plan error — `project-collection--cards` / `--list` are live:** `ProjectCollection.tsx` builds `project-collection--${mode}` and layout tests query `.project-collection--cards`. They were kept. **Lesson:** dead-selector checks must search template-literal fragments (`project-collection--`), not only full class names. (Note 13)
- Token pruning needed two passes (51 tokens, then 3 that were only referenced by removed tokens); final check reports 0 unused. (Note 14)
- `AGENTS.md` shadcn scope line updated to `Input`, `ToggleGroup` after `button.tsx` was removed. (Note 15)
