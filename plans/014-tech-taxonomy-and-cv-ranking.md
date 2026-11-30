# Plan 014: Categorize every technology and harden the CV ranking edge cases

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- src/components/Planetary/data/technologies.ts src/components/Cv/selectCvProjects.ts`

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
- **Risk**: LOW
- **Depends on**: none. **Must land before plan 010**, which adds "GitHub Actions" to a project's technologies.
- **Category**: bug (data quality)
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

The technology index in SALTO groups tags by category, and the CV picks
projects partly by how many categories a project covers. Unknown tags silently
fall into "tooling" (`Ferramentas`). Measured at plan time, two canonical tags
used in the data have no category: **"React Hook Form"** (FootScout) and
**"GitHub Actions"**. "React Hook Form" shows up under Ferramentas instead of
Front-end. There is no warning when a new tag is added without a category, so
this will recur as projects are added. Two smaller CV ranking edge cases are
latent: duplicate ids in `nicheIds` would duplicate CV entries (React key
collision), and a year like "2024–2025" becomes `NaN` → recency 0.

## Current state

- `src/components/Planetary/data/technologies.ts`
  - `:33-79` `TECH_CATEGORY_BY_NAME: Record<string, TechCategory>` (frontend,
    backend, database, infra, design, ai, tooling entries; e.g. `"Cloudflare Workers": "infra"`,
    `Vite: "tooling"`, `Playwright: "tooling"`).
  - `:81-163` `ALIASES` (lower-case → canonical; e.g. `playwright: "Playwright"`).
  - `:197-208` `canonicalTechList`; `:210-212`:
    ```ts
    export function techCategory(tech: string): TechCategory {
      return TECH_CATEGORY_BY_NAME[tech] ?? "tooling";
    }
    ```
- `src/components/Cv/selectCvProjects.ts`
  - `:28-31` `scoreMission`: `const year = Number(mission.year) || 0;`
  - `:100-104` manual niche:
    ```ts
    const manual = (selection.nicheIds ?? [])
      .map((id) => nichePool.find((scored) => scored.mission.id === id))
      .filter((scored): scored is ScoredMission => Boolean(scored));
    ```
- Script used to find uncategorized tags (run from repo root; it only reads):
  ```bash
  cat > scripts/.tmp-uncat.ts <<'EOF'
  import { MISSION_ARCHIVE } from "../src/components/Planetary/data/MissionData";
  import { MISSION_PERSPECTIVES } from "../src/components/Planetary/data/perspectives";
  import { beltDataModel } from "../src/components/Planetary/data/BeltData";
  import { canonicalTechList } from "../src/components/Planetary/data/technologies";
  import { TECH_CATEGORY_BY_NAME } from "../src/components/Planetary/data/technologies";
  const all = new Set<string>();
  const add = (l?: string[]) => l && canonicalTechList(l).forEach(t => all.add(t));
  MISSION_ARCHIVE.forEach(m => add(m.technologies));
  beltDataModel.missionReports.forEach(m => add(m.technologies));
  Object.values(MISSION_PERSPECTIVES).forEach(p => Object.values(p).forEach(v => add(v?.technologies)));
  console.log([...all].filter(t => !(t in TECH_CATEGORY_BY_NAME)).sort().join(" | ") || "NONE");
  EOF
  npx tsx scripts/.tmp-uncat.ts; rm scripts/.tmp-uncat.ts
  ```
  (`TECH_CATEGORY_BY_NAME` must be exported for this — Step 1 does that.)

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint` | exit 0 |
| CV test | `npx playwright test tests/visual/cv.spec.ts` | pass, unchanged |
| Visual | `npm run test:visual` | all pass |

## Scope

**In scope**: `technologies.ts`, `selectCvProjects.ts`, `scripts/check-techs.ts` (create), `package.json` (one script).
**Out of scope**: changing the CV score weights or whether "tooling" counts toward breadth (it changes which projects the CV shows — maintainer decision); renaming categories.

## Git workflow

- Branch: `advisor/014-tech-taxonomy`; commits `fix: categorize React Hook Form and GitHub Actions`, `chore: fail when a technology has no category`, `fix: dedupe CV niche ids and parse ranged years`.

## Steps

### Step 1: Add the missing categories and export the map

- `export` `TECH_CATEGORY_BY_NAME`.
- Add `"React Hook Form": "frontend"` and `"GitHub Actions": "infra"`; add aliases
  `"react hook form": "React Hook Form"`, `"github actions": "GitHub Actions"`.

**Verify**: run the script above → `NONE`.

### Step 2: Make it a permanent check

Create `scripts/check-techs.ts` with the same logic, exiting with code 1 and
printing the offending tags when any canonical tag lacks a category. Add
`"check:techs": "tsx scripts/check-techs.ts"` to `package.json` scripts (tsx is
already a devDependency — confirm with `npm ls tsx`; if not, STOP).

**Verify**: `npm run check:techs` → exit 0. Temporarily add a fake tag
`"Foo"` to a mission's `technologies`, rerun → exit 1 printing `Foo`; revert.

### Step 3: CV edge cases

- `scoreMission`: `const year = parseInt(mission.year, 10) || 0;`
- Manual niche: dedupe first — `[...new Set(selection.nicheIds ?? [])]`.

**Verify**: typecheck + lint exit 0; `npx playwright test tests/visual/cv.spec.ts` passes **without changes**.

### Step 4: Suite

`npm run test:visual` → all pass. SALTO snapshots may change because
"React Hook Form" moves from Ferramentas to Front-end in the tech sidebar; if so,
update only `salto.spec.ts` snapshots and confirm the diff is limited to that sidebar.

## Done criteria

- [ ] `npm run check:techs` exit 0
- [ ] CV test unchanged and passing
- [ ] Typecheck, lint exit 0; visual suite passes
- [ ] `plans/README.md` status row updated

## STOP conditions

- The CV test's expected counts or names change.
- The script finds more uncategorized tags than the two listed — categorize obvious ones (a library → its layer) and list any ambiguous ones in your report instead of guessing.

## Maintenance notes

- Consider adding `npm run check:techs` to CI next to `check:tokens` (one line in `.github/workflows/deploy.yml`, deferred so this plan stays small).
- Whether "tooling" should count toward CV breadth is an open product question.
