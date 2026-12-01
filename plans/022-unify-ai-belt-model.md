# Plan 022: Model the AI belt once and treat belt projects as normal missions

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`. Commit after every step.
>
> **Drift check (run first)**: `git log --oneline 23309ea..HEAD` — plans 004, 007 and 009 must be DONE (this plan changes the types and data they extended).

> **Sequential-execution rule**: plans run in the order of `plans/README.md`.
> Changes to in-scope files made by plans listed *before* this one are expected
> and are not drift. Locate code by symbol/class names, not line numbers
> (line numbers are hints from commit `23309ea`). STOP only when the code a step
> targets is structurally different from the excerpt (renamed, removed, or
> rewritten by something other than an earlier plan). Never run remote D1
> migrations/seeds, Worker deploys, `git push` or PR creation.

## Status

- **Priority**: P2
- **Effort**: L
- **Risk**: MED (belt HUD, D1 seed and several types change)
- **Depends on**: 004, 007, 009 (types/normalizers/seed already extended), 014. Must run **before** 010 (which edits `portfolio-01`) and 011 (English — one less content set to translate).
- **Category**: tech-debt / architecture
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

The AI belt is defined three times and its projects twice:

1. `src/components/Planetary/data/PlanetaryData.ts` — an `id: "ai-belt"` `PlanetModel`
   (name `LLMB`, area `IA & AGENTIC`, description, 12 tools, colour `#a9fc03`).
2. `src/components/Planetary/data/BeltData.ts` — `beltDataModel` repeats name/codename,
   area, description and colour, with a **different** tool list (`BeltTool`, with
   proficiency and category, ids like `llm-integration`).
3. `src/components/Planetary/PlanetarySystem/Dashboard/Dashboard.tsx` builds a third
   `PlanetModel` by hand (`const beltPlanet: PlanetModel = isBelt ? { id: "ai-belt", ... } : planet!`)
   and switches on `isBelt` for colour, area, codename, type and description.

Projects: `beltDataModel.missionReports` (5 reports: `report-smartkitchen-design-to-code`,
`report-hellz-ocr`, `report-portfolio-ai`, `report-maxvidro-algorithm`,
`report-portal-egressos`) restate projects that exist in `MissionData.ts`.
Meanwhile `MissionData.ts` already tags 3 of them with `"ai-belt"` in `planetIds`
(hellz, portfolio, maxvidro) and `perspectives.ts` already has `"ai-belt"`
perspectives for those 3. `BeltMissionReport` is `MissionType` minus `planetIds`,
forcing the `ProjectData` union, casts in `portfolio-api.ts`, a separate D1 query
(`?belt=1`, `is_belt` column) and a separate loader/hook.

One model removes the drift, the union type and a whole data path — and halves
what plan 011 must translate for the belt.

## Current state

- `PlanetaryData.ts` — `planets` array; the `ai-belt` entry near the end (`shape: "belt"`, `tools: PlanetTool[]`).
- `BeltData.ts` — types `BeltTool`, `BeltMissionReport`, `BeltDataModel`; `beltDataModel = { name, codename, area, description, color, tools: BeltTool[], missionReports: BeltMissionReport[] }`.
- Consumers: `Dashboard.tsx` (`beltDataModel.color/area/codename/description/tools`),
  `PlanetCore.tsx` (`beltDataModel.missionReports`), `AnalyticsTab.tsx` (`beltDataModel.tools`),
  `UI/Tabs/Belt/BeltMissionsTab.tsx` (`useBeltMissions()`), `hooks.ts` (`useBeltMissions`),
  `src/lib/portfolio-api.ts` (`loadBeltMissions`), `src/lib/mission-guards.ts` (`normalizeBeltMission/List`),
  `src/components/Projects/types.ts` (`ProjectData = MissionType | BeltMissionReport`),
  `scripts/generate-d1-seed.ts` (belt rows with `is_belt = 1`), `worker/src/index.ts` (`?belt=1` branch, `is_belt`),
  `PlanetarySystem.tsx` (renders `<Dashboard mode="belt">` vs `mode="planet"`).
- `perspectives.ts` — `"ai-belt"` perspectives exist under `hellz-dashboard-01`, `portfolio-01`, `maxvidro-01`.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 |
| Lint | `npm run lint`, `npm run lint:css`, `npm run check:tokens` | exit 0 |
| Unit | `npm test` (if 017 done) | pass |
| Seed | `npm run d1:seed:generate` then `npm run d1:seed:check` (016) | exit 0 |
| Worker | `npm --prefix worker run typecheck` | exit 0 |
| Visual | `npm run test:visual` | all pass |

## Scope

**In scope**: all files listed under Current state, plus their tests.
**Out of scope**: belt visuals (3D, orbit belt line), the `BeltTool` proficiency
numbers, removing the `is_belt` DB column (keep the column; just stop writing belt rows), translating anything.

## Git workflow

- Branch: `advisor/022-unify-belt`; commits per step, e.g. `refactor: move belt reports into mission ai-belt perspectives`, `refactor: derive the belt model from planets`, `refactor: drop BeltMissionReport and the belt data path`.

## Steps

### Step 1: Move report content into missions

For `smartkitchen-01` and `portal-egressos-01`:
- add `"ai-belt"` to `planetIds` in `MissionData.ts`;
- add an `"ai-belt"` perspective in `perspectives.ts` built **verbatim** from the
  corresponding report (`role`, `summary`, `highlights`, `challenges`, `impact`,
  `aiWorkflow`, `technologies`).
For hellz, portfolio, maxvidro: compare the existing `"ai-belt"` perspective with
the report; if the report has fields the perspective lacks, copy those fields
over (do not overwrite existing perspective text).
Record in the report a table: report id → mission id → fields copied.

**Verify**: `MISSION_ARCHIVE.filter(m => m.planetIds.includes("ai-belt")).length` is 5
(write a throwaway tsx one-liner script under `scripts/`, run, delete).

### Step 2: Belt HUD lists missions

- `BeltMissionsTab.tsx`: `const missions = useMissions("ai-belt");` and pass
  `perspectivePlanetId="ai-belt"` to `ProjectCollection` so the AI perspective renders.
- `PlanetCore.tsx`: replace `beltDataModel.missionReports` with the same mission list (via `useMissions("ai-belt")` or a prop).

**Verify**: typecheck exit 0; open the belt in `npm run dev`: 5 projects show, each with its AI role/summary.

### Step 3: One belt model

- In `BeltData.ts`, delete `name/codename/area/description/color` from `beltDataModel`
  and the `BeltDataModel` fields; export `BELT_TOOLS: BeltTool[]` (the existing tool list) and
  `export const BELT_PLANET = planets.find(p => p.id === "ai-belt")!` re-exported for convenience,
  or import `planets` where needed.
- `Dashboard.tsx`: accept a real `PlanetModel` for both modes (the belt entry from
  `planets`). Remove the synthesized `beltPlanet` object and every `isBelt ? beltDataModel.x : planet?.x`
  ternary — read `planet.x` directly. Keep `isBelt = planet.shape === "belt"` for
  behaviour that really differs (tools source = `BELT_TOOLS`, analytics tab variant).
  Change props to a non-optional `planet: PlanetModel` and drop `mode` (derive it).
- `PlanetarySystem.tsx`: render a single `<Dashboard planet={selectedPlanet} ... />`.
- `AnalyticsTab.tsx`: read `BELT_TOOLS`.
- The codename `LLMB` lives in `planets` (`name`), area/description too — if the two
  descriptions differed, keep the `beltDataModel` text (it is what the HUD shows today) and put it into the `planets` entry; report the replaced text.

**Verify**: typecheck + lint exit 0; `grep -rn "beltDataModel\.\(name\|codename\|area\|description\|color\)" src` → none.

### Step 4: Remove the separate data path

- Delete `BeltMissionReport` and `missionReports`; `ProjectData = MissionType` (or replace `ProjectData` usages with `MissionType`).
- Delete `useBeltMissions`, `loadBeltMissions`, `normalizeBeltMission/List` and any belt-only tests (port their assertions to the mission equivalents).
- `scripts/generate-d1-seed.ts`: stop emitting belt rows. Regenerate the seed.
- `worker/src/index.ts`: keep the `?belt=1` branch working for old clients but
  make it return missions whose `planet_ids` contain `"ai-belt"` (reuse the planet query with `planet = "ai-belt"`).
- Bump `DATA_VERSION`.

**Verify**: `grep -rn "BeltMissionReport\|missionReports\|loadBeltMissions\|useBeltMissions" src scripts worker/src` → none;
typecheck, worker typecheck, `npm run d1:seed:check`, `npm test` pass.

### Step 5: Tests

`npm run test:visual`. Belt HUD layout tests must pass. If SALTO snapshots change
because 2 more missions are now tagged ai-belt (area filter counts), update and
inspect. Add a Playwright test: open the belt (keyboard: focus `.orbit__belt-hitbox`, Enter) → 5 project cards/rows visible.

## Done criteria

- [ ] Belt defined once (`planets`) + `BELT_TOOLS`; no synthesized PlanetModel in Dashboard
- [ ] No `BeltMissionReport`, `missionReports`, belt loader/hook
- [ ] 5 missions tagged `ai-belt` with AI perspectives; belt HUD shows them
- [ ] All gates pass; new belt test passes
- [ ] Report lists the moved content and any replaced description text
- [ ] `plans/README.md` status row updated

## STOP conditions

- A report's content contradicts the mission's base content in a way you cannot merge verbatim — list it for the maintainer.
- The CV (`cv.spec.ts`) project counts change (the CV ignores the belt today; adding `ai-belt` to planetIds raises `areas` in `selectCvProjects` scoring) — report the new selection instead of updating the test.
- The belt HUD needs layout/CSS changes.

## Maintenance notes

- New AI-focused work = add `"ai-belt"` to a mission's `planetIds` + an `"ai-belt"` perspective. No separate report.
- Remote D1: after deploying, run the seed (belt rows disappear; `?belt=1` serves from tagged missions).

## Execution record (reconciled 2026-12-01)

Source: `plans/EXECUTION-NOTES.md`. Verified against HEAD `b98be8c`.

- Report → mission mapping (all verbatim, nothing overwritten): smartkitchen-01 and portal-egressos-01 got new `ai-belt` perspectives; hellz-dashboard-01, portfolio-01 and maxvidro-01 received only `aiWorkflow` from their reports. The belt description/area were byte-identical between `beltDataModel` and `planets`, so nothing was replaced. Only `BELT_TOOLS` remains. (Notes 11–12)
- Verified on HEAD: `grep -rn "beltDataModel\|BeltMissionReport" src scripts worker/src` → no matches.
