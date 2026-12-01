# Plan 017: Add Vitest and unit-test the logic that decides what visitors see

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- package.json src/components/Cv/selectCvProjects.ts src/components/Planetary/data/technologies.ts src/components/Planetary/data/perspectives.ts scripts/generate-d1-seed.ts worker/src/index.ts`
> Plans 005, 014 and 016 change some of these — expected. Test the code as it is at execution time.

> **Sequential-execution rule**: plans run in the order of `plans/README.md`.
> Changes to in-scope files made by plans listed *before* this one are expected
> and are not drift. Locate code by symbol/class names, not line numbers
> (line numbers are hints from commit `23309ea`). STOP only when the code a step
> targets is structurally different from the excerpt (renamed, removed, or
> rewritten by something other than an earlier plan). Never run remote D1
> migrations/seeds, Worker deploys, `git push` or PR creation.

## Status

- **Priority**: P2
- **Effort**: M
- **Risk**: LOW (tests + one dev dependency)
- **Depends on**: 016 (exports `buildSeedSql`, adds `typecheck`); ideally after 004/005/014 so tests cover the final code
- **Category**: tests
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

The repo has only Playwright tests, and every one blocks the content API. Pure
functions that decide what a recruiter sees have no direct tests:
`selectCvProjects` (which projects go on the CV), `canonicalTech*` /
`techCategory` (filter tags and counts), `resolveMissionPerspective` (which
role/summary appears per planet), the seed generator's SQL escaping, and the
Worker's JSON parsing helpers. Today a regression shows up only if a slow
browser test happens to change a count. Plans 007/009/014 change exactly this
code. For a portfolio reviewed by engineers, a fast unit suite is also a visible quality signal.

## Current state

- `package.json` — no `test` script, no vitest/jest. `tsx` is a devDependency.
  Vite config: `vite.config.ts` (alias `@` → `./src`).
- `src/components/Cv/selectCvProjects.ts` — `export const selectCvProjects(missions, selection): { broad, niche, others, all }`;
  scoring helpers are module-private.
- `src/components/Planetary/data/technologies.ts` — exports `canonicalTech`, `canonicalTechList`, `techCategory`, `TECH_CATEGORY_ORDER`, `TECH_CATEGORY_LABELS` (and `TECH_CATEGORY_BY_NAME` after plan 014).
- `src/components/Planetary/data/perspectives.ts:575-581` — `resolveMissionPerspective(mission, planetId)`: remote `mission.perspectives?.[planetId]` → static `MISSION_PERSPECTIVES[mission.id]?.[planetId]` → `undefined`.
- `src/components/Planetary/data/PlanetaryData.ts` — exports `planets` (ids: `aesthetica`, `interactron`, `nodeon`, `logus-prime`, `infra-x`, plus the belt `ai-belt`; confirm by reading the file).
- `scripts/generate-d1-seed.ts` — `sqlString(value)` escapes `'` as `''`; after plan 016 exports `buildSeedSql()`.
- `worker/src/index.ts` — `parseJsonArray`, `parseJsonObject`, `parseMission`, `corsHeaders` are **not exported**; the default export has `fetch(request, env)`.
- `src/components/Cv/data/profile.ts` — `cvProfile.projectSelection` (broad/niche/others counts).
- `tests/visual/cv.spec.ts` expects 4 detailed CV projects and 6 "others" with static data.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Install | `npm install -D vitest` | exit 0 |
| Unit tests | `npm test` | all pass |
| Typecheck | `npm run typecheck` | exit 0 |
| Lint | `npm run lint` | exit 0 |

## Scope

**In scope**: `package.json`/lock, `vitest.config.ts` (create), new `*.test.ts` files next to the modules listed below, `tsconfig.scripts.json` (add test globs if needed), `worker/src/index.ts` (add `export` to the helper functions only).
**Out of scope**: changing any logic. If a test reveals a bug, write the test with `it.fails(...)` or `it.todo` and report it — do not fix it here.

## Git workflow

- Branch: `advisor/017-unit-tests`; commits `test: add vitest`, `test: cover CV selection and tech canonicalization`, `test: cover perspectives, seed SQL and worker helpers`.

## Steps

### Step 1: Vitest setup

`npm install -D vitest`. Create `vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
import path from "path";
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  test: { include: ["src/**/*.test.ts", "scripts/**/*.test.ts", "worker/src/**/*.test.ts"], environment: "node" },
});
```
Scripts: `"test": "vitest run"`, `"test:watch": "vitest"`. Make sure Playwright's
`testDir` (`./tests/visual`) never picks up `*.test.ts` (it only reads that dir — confirm) and that `tsconfig.app.json` either includes or excludes `src/**/*.test.ts` consistently (add `"types": ["vitest/globals"]` only if you use globals; prefer explicit `import { describe, it, expect } from "vitest"`).

**Verify**: `npm test` → "No test files found" is acceptable at this point; exit code may be 1 — proceed.

### Step 2: technologies.test.ts

`src/components/Planetary/data/technologies.test.ts`:
- `canonicalTech("React.js")`, `("react")` → `"React"` (check the ALIASES map for real aliases and use them).
- Hidden tags (`"Git"`, `"Responsive Design"`) → `null`; empty/whitespace → `null`.
- `canonicalTechList(["React", "react", "Git"])` → `["React"]` (dedupe + hide, order preserved).
- `techCategory("React")` → `"frontend"`; unknown → `"tooling"`.
- Integrity: for every mission in `MISSION_ARCHIVE`, belt report, and perspective,
  every canonical tech is a key of `TECH_CATEGORY_BY_NAME` (skip if plan 014 not done; then use `it.todo`).

### Step 3: selectCvProjects.test.ts

`src/components/Cv/selectCvProjects.test.ts` with small synthetic missions (build a helper `m(overrides)` returning a full `MissionType`):
- `excludeIds` removes missions.
- `broad` count respected; a mission with front+back+db+infra techs and recent year outranks a design-only one.
- `nicheIds` priority: a listed id from the niche pool appears first in `niche`.
- No mission appears in two of `broad`/`niche`/`others`.
- Snapshot of selected ids for the real `MISSION_ARCHIVE` + `cvProfile.projectSelection`: lengths `broad+niche = 4`, `others = 6` (mirrors `cv.spec.ts`).

### Step 4: perspectives.test.ts

- Remote perspective wins over static; static used when remote missing; `undefined` when neither.
- Integrity: every key in `MISSION_PERSPECTIVES` is a mission id in `MISSION_ARCHIVE`, and every planet key inside is a planet id from `planets`.

### Step 5: seed SQL test

`scripts/generate-d1-seed.test.ts` (requires plan 016's `buildSeedSql` export; the module must not write files on import — if it does, STOP):
- Output contains one `INSERT OR REPLACE INTO missions` per mission + belt report.
- A title containing `'` is escaped as `''` (assert on a known mission, or export `sqlString` and test `sqlString("O'Neil") === "'O''Neil'"`, `sqlString(null) === "NULL"`).

### Step 6: Worker helper tests

Add `export` to `parseJsonArray`, `parseJsonObject`, `parseMission`, `corsHeaders`
in `worker/src/index.ts` (no other change). Create `worker/src/index.test.ts`:
- `parseJsonArray("not json")` → `[]`; `parseJsonObject("[1]")` → `undefined`.
- `parseMission` maps `featured: 1` → `true`, `planet_ids` JSON → array.
- `corsHeaders` echoes an allowed origin and omits `Access-Control-Allow-Origin` for others (construct `new Request(url, { headers: { Origin } })` — available in Node 22).
Ensure `worker/tsconfig.json` still typechecks: `npm --prefix worker run typecheck` (exclude `*.test.ts` there if vitest types are missing in the worker package).

**Verify (all steps)**: `npm test` → all pass; `npm run typecheck`, `npm run lint`, `npm --prefix worker run typecheck` exit 0.

## Done criteria

- [ ] `npm test` passes with ≥ 5 test files
- [ ] No logic changed outside adding `export` keywords
- [ ] Typecheck/lint (root + worker) exit 0
- [ ] Any bug found is reported and marked `it.fails`/`it.todo`, not fixed
- [ ] `plans/README.md` status row updated

## STOP conditions

- `generate-d1-seed.ts` still writes `worker/seed.sql` on import (plan 016 not done).
- Importing data modules pulls in browser-only code (e.g. `window`) and fails in the node environment — report which import.

## Maintenance notes

- Plan 018 runs `npm test` in CI before Playwright.
- New pure logic (e.g. plan 009's `compareMissions`, plan 004's `normalizeMission`) should get a co-located `*.test.ts`.

## Execution record (reconciled 2026-12-01)

Source: `plans/EXECUTION-NOTES.md`. Verified against HEAD `b98be8c`.

- Relied on the entry-point guard added during plan 016 (see 016's execution record); without it, Step 5's STOP condition would have fired. (Note 8)
- Verified on HEAD: `npx vitest run` → 5 files, 24 tests pass.
