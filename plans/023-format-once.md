# Plan 023: Add Prettier and format the codebase in one isolated commit

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git status --short` must be clean, and every other plan in `plans/README.md` must be DONE, REJECTED or explicitly parked by the maintainer — formatting first would make every other plan's excerpts stale.

> **Sequential-execution rule**: plans run in the order of `plans/README.md`.
> Changes to in-scope files made by plans listed *before* this one are expected
> and are not drift. Locate code by symbol/class names, not line numbers
> (line numbers are hints from commit `23309ea`). STOP only when the code a step
> targets is structurally different from the excerpt (renamed, removed, or
> rewritten by something other than an earlier plan). Never run remote D1
> migrations/seeds, Worker deploys, `git push` or PR creation.

## Status

- **Priority**: P3
- **Effort**: S
- **Risk**: LOW (formatting only) — but it must run **last**
- **Depends on**: all other plans
- **Category**: dx
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

The first files a GitHub visitor opens look unformatted: flattened JSX
indentation in `src/components/Planetary/UI/Tabs/Analytics/AnalyticsTab.tsx`,
`src/components/SideStrip/SideStrip.tsx`, parts of `PlanetarySystem.tsx` and
`Dashboard.tsx`; single quotes in some files (`App.tsx`, `main.tsx`,
`ConsoleShell.tsx`), double in others; `src/components/ui/tabs.tsx` without
semicolons; Portuguese boilerplate comments ("Certifique-se…" in
`AstronautHeader.tsx:1`, `FooterInfo.tsx:1`; `// --- DADOS ---`, `// --- ESTADOS ---`
in `PlanetarySystem.tsx`) while the rest comments in English; a duplicated
`BACK_ICON` SVG in `Dashboard.tsx` and `SaltoScreen.tsx`. There is no formatter
or `.editorconfig`, so agents and humans keep adding diff noise.

## Current state

- No `.prettierrc`, `.editorconfig`, or `format` script.
- Dominant style in most files: double quotes, semicolons, 2-space indent, trailing commas.
- CI: `.github/workflows/ci.yml` (if plan 018 is done) or `deploy.yml`.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Install | `npm install -D prettier` | exit 0 |
| Format | `npm run format` | rewrites files |
| Check | `npm run format:check` | exit 0 |
| Gates | typecheck, lint, lint:css, check:tokens, `npm test`, `npm run test:visual` | all pass, **no snapshot updates** |

## Scope

**In scope**: `.prettierrc.json`, `.prettierignore`, `.editorconfig`, `.git-blame-ignore-revs` (create), `package.json`, CI workflow (one step), every formatted file, the comment cleanup and the shared back icon (separate commit).
**Out of scope**: logic changes; ESLint rule changes beyond adding `eslint-config-prettier` if conflicts appear.

## Git workflow

- Branch: `advisor/023-format`. Commit 1: config only. Commit 2: `style: format the codebase with prettier` (**formatting only**). Commit 3: `.git-blame-ignore-revs` with commit 2's full SHA. Commit 4: `chore: translate stray comments and share the back icon`.

## Steps

### Step 1: Config
`.prettierrc.json`: `{ "semi": true, "singleQuote": false, "trailingComma": "all", "printWidth": 100 }`.
`.prettierignore`: `dist`, `node_modules`, `worker/.wrangler`, `worker/seed.sql`, `tests/visual/*-snapshots`, `package-lock.json`, `worker/package-lock.json`, `.planning`, `plans`, `src/curriculo`.
`.editorconfig`: utf-8, lf, 2 spaces, final newline, trim trailing whitespace (except `*.md`).
Scripts: `"format": "prettier --write ."`, `"format:check": "prettier --check ."`.

### Step 2: Format
`npm run format`. Then run every gate.
**Verify**: all gates pass; `npm run test:visual` passes with zero snapshot diffs; `git diff --stat` shows only whitespace/quote/semicolon changes (spot-check 5 files).

### Step 3: Blame ignore
Create `.git-blame-ignore-revs` containing the SHA of the formatting commit with a comment line.

### Step 4: Comments and icon
Translate or delete Portuguese boilerplate comments in `.tsx`/`.ts` (keep meaningful
comments, translated to English); delete commented-out code (`AstronautHeader.tsx`
initials fallback). Move the duplicated back-arrow SVG to `src/components/ui/BackIcon.tsx`
and import it in `Dashboard.tsx`, `SaltoScreen.tsx` (and `ProjectCase.tsx` if identical).
**Verify**: gates pass; snapshots unchanged.

### Step 5: CI
Add `npm run format:check` to the `checks` job (after lint).

## Done criteria

- [ ] `npm run format:check` exit 0
- [ ] Formatting commit is isolated and listed in `.git-blame-ignore-revs`
- [ ] All gates pass, no snapshot updates
- [ ] `plans/README.md` status row updated

## STOP conditions

- Any plan is still TODO/IN PROGRESS and the maintainer did not say to proceed.
- Formatting changes test behaviour or snapshots.

## Maintenance notes

- Tell contributors to run `git config blame.ignoreRevsFile .git-blame-ignore-revs`.

## Execution record (reconciled 2026-12-01)

Source: `plans/EXECUTION-NOTES.md`. Verified against HEAD `b98be8c`.

- Formatting commit `825f1a2` is listed in `.git-blame-ignore-revs`. `BackIcon` is shared by `Dashboard` and `SaltoScreen` only; `ProjectCase` keeps its 14 px variant (not identical markup). Docs reconciled afterwards. (Notes 28–30)
- Verified on HEAD: `npm run format:check` passes.
