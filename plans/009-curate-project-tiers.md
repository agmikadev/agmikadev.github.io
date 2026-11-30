# Plan 009: Rank projects into flagship / selected / archive tiers

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- src/components/Planetary/data/ src/components/Salto/SaltoScreen.tsx src/components/Projects/ src/components/SideStrip/SubComponents/SidebarBrief.tsx src/lib/mission-guards.ts scripts/generate-d1-seed.ts worker/src/index.ts`
> Plans 004, 007 and 008 change several of these files — expected. Compare the
> excerpts below to the live code; a structural mismatch is a STOP condition.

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
- **Risk**: LOW
- **Depends on**: 007 (uses the `extras` D1 column and the normalizer fields), 008 (`SidebarBrief` hardcodes featured ids)
- **Category**: direction (presentation)
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

Eleven projects carry equal weight today. SALTO sorts strictly by year then
title (`SaltoScreen.tsx:110`), so a 2022 icon design and a production
full-stack app sit side by side, and the `featured` flag is ignored by every
screen except the CV ranking. Strong portfolios show **few, deep projects
first** and keep older or smaller work in an archive. Curation is a signal of
judgment in its own right.

## Current state

- `src/components/Planetary/data/MissionData.ts` — `MissionType.featured?: boolean`
  (`:20`), set `true` on `smartkitchen-01`, `hellz-dashboard-01`, `footscout-01`,
  `uimaga-01`. Other ids: `portal-egressos-01` (2024), `portfolio-01` (2026),
  `antigos-01` (2024), Polaris Browser Icon (2022), Mangazal (2023),
  SunPower (2024), MaxVidro (2024) — open the file to read their exact `id`s.
- `src/components/Salto/SaltoScreen.tsx:84-111` `filteredMissions` ends with
  `.sort((a, b) => Number(b.year) - Number(a.year) || a.title.localeCompare(b.title));`
- HUD list: `src/components/Planetary/UI/Tabs/Missions/MissionsTab.tsx:13-20`
  passes `useMissions(planet.id)` (unsorted, archive order) to `ProjectCollection`.
- `src/components/Projects/ProjectCard.tsx` — card header at `:86-96`.
- `src/components/SideStrip/SubComponents/SidebarBrief.tsx` (plan 008) —
  hardcoded `FEATURED_CASES` array of three ids.
- D1: plan 007 added an `extras` JSON column, emitted by
  `scripts/generate-d1-seed.ts` and parsed in `worker/src/index.ts` `parseMission`
  (only known keys are copied); `src/lib/mission-guards.ts` `normalizeMission`
  drops unknown fields.
- `featured` is still used by `src/components/Cv/selectCvProjects.ts` and the
  Worker's `ORDER BY featured DESC` — **keep it**.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint`, `npm run lint:css`, `npm run check:tokens` | exit 0 |
| Seed | `npm run d1:seed:generate` | exit 0 |
| Worker typecheck | `npm --prefix worker run typecheck` | exit 0 |
| Visual | `npm run test:visual` | all pass |

## Scope

**In scope**: `MissionData.ts`, `BeltData.ts` (type only), a new
`src/components/Planetary/data/ordering.ts`, `SaltoScreen.tsx` (sort line),
`MissionsTab.tsx` (sort), `ProjectCard.tsx` + `ProjectCard.css` (badge),
`SidebarBrief.tsx`, `mission-guards.ts`, `generate-d1-seed.ts`, `worker/seed.sql`,
`worker/src/index.ts`, `src/lib/portfolio-api.ts` (`DATA_VERSION`), tests/snapshots.

**Out of scope**: CV selection logic; removing any project; `ProjectRow.tsx`.

## Git workflow

- Branch: `advisor/009-project-tiers`; commit `feat: rank projects by tier`, `data: assign draft tiers`.
- Do NOT push or open a PR unless instructed.

## Steps

### Step 1: Type, normalizer, D1

- Add `tier?: "flagship" | "selected" | "archive";` to `MissionType` and `BeltMissionReport`.
- `normalizeMission`: keep `tier` only if it is one of the three strings.
- `generate-d1-seed.ts`: include `tier` in the `extras` object; `worker/src/index.ts`
  `parseMission`: copy `extras.tier`.
- Bump `DATA_VERSION` (e.g. `"2026-11-30-tiers"`), run `npm run d1:seed:generate`.

**Verify**: typecheck + worker typecheck exit 0.

### Step 2: One ordering helper

Create `src/components/Planetary/data/ordering.ts`:
```ts
const TIER_RANK = { flagship: 0, selected: 1, archive: 2 } as const;
export function tierOf(m: { tier?: string; featured?: boolean }) {
  return (m.tier as keyof typeof TIER_RANK | undefined) ?? (m.featured ? "flagship" : "selected");
}
export function compareMissions(a: {...}, b: {...}) {
  return TIER_RANK[tierOf(a)] - TIER_RANK[tierOf(b)]
    || (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0)
    || a.title.localeCompare(b.title);
}
export function flagshipIds(missions) { return missions.filter(m => tierOf(m) === "flagship").map(m => m.id); }
```
(`parseInt` reads the leading year, so "2024–2025" becomes 2024 instead of NaN.)

- `SaltoScreen.tsx:110`: `.sort(compareMissions)`.
- `MissionsTab.tsx`: `const relevantMissions = [...useMissions(planet.id)].sort(compareMissions)` (memoize with `useMemo`).

**Verify**: typecheck + lint exit 0.

### Step 3: Draft tiers (maintainer must confirm)

In `MissionData.ts` set:
- `tier: "flagship"` → `hellz-dashboard-01`, `smartkitchen-01`, `footscout-01`
- `tier: "selected"` → `uimaga-01`, `portfolio-01`, SunPower, Portal dos Egressos, MaxVidro
- `tier: "archive"` → Entre Antigos e Mileniuns, Polaris Browser Icon, Mangazal

Re-run `npm run d1:seed:generate`.

**Verify**: `grep -c "tier: \"" src/components/Planetary/data/MissionData.ts` → 11.

### Step 4: Visual cues

- `ProjectCard.tsx`: when `tierOf(mission) === "flagship"`, render
  `<span className="project-card__tier">DESTAQUE</span>` in the header (next to the role);
  when `"archive"`, set `data-tier="archive"` on the card root and, in CSS,
  lower its image opacity using an existing opacity token or `opacity: 0.85`
  only if `check:tokens` allows unitless opacity (it targets layout dimensions).
- `SidebarBrief.tsx`: keep the three entries' labels/hints but assert in code
  that their ids are flagship: derive `FEATURED_CASES` order from
  `flagshipIds(MISSION_ARCHIVE)` and look up hints by id; drop entries not in the list.

**Verify**: lint, lint:css, check:tokens exit 0.

### Step 5: Tests and snapshots

- `tests/visual/salto.spec.ts`: new test — `bootstrap` + `openSalto`; the first
  three `.project-card__title` texts contain "Hellz", "SmartKitchen", "FootScout"
  in any order; the last card is an archive project (`[data-tier="archive"]`).
- Run `npm run test:visual`; SALTO snapshots will change (order). Update with
  `npx playwright test tests/visual/salto.spec.ts --update-snapshots` and inspect.
- `tests/visual/cv.spec.ts` must pass **unchanged** (CV still uses `featured`).

**Verify**: `npm run test:visual` → all pass.

## Done criteria

- [ ] `compareMissions` used in SALTO and the HUD missions tab
- [ ] 11 missions have a `tier`; flagship order verified by test
- [ ] `cv.spec.ts` unchanged and passing
- [ ] Typecheck, lint, lint:css, check:tokens, worker typecheck exit 0
- [ ] PR/commit notes: "Tier assignment is a draft for the maintainer"
- [ ] `plans/README.md` status row updated

## STOP conditions

- `extras` column / parsing from plan 007 is missing.
- CV test counts change.
- Card layout overflow at 768 px after adding the badge.

## Maintenance notes

- New projects default to `selected` unless `featured` is set; set `tier` explicitly.
- Consider retiring `featured` in favour of `tier` in a later change (touches the CV ranking and the Worker `ORDER BY`).
