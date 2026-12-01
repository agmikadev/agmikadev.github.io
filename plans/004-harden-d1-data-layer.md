# Plan 004: Validate D1 payloads and stop caching failed requests

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- src/lib/portfolio-api.ts src/components/Planetary/data/hooks.ts tests/visual/`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

> **Sequential-execution rule**: plans run in the order of `plans/README.md`.
> Changes to in-scope files made by plans listed *before* this one are expected
> and are not drift. Locate code by symbol/class names, not line numbers
> (line numbers are hints from commit `23309ea`). STOP only when the code a step
> targets is structurally different from the excerpt (renamed, removed, or
> rewritten by something other than an earlier plan). Never run remote D1
> migrations/seeds, Worker deploys, `git push` or PR creation.

## Status

- **Priority**: P1
- **Effort**: M
- **Risk**: LOW–MED
- **Depends on**: none (but must land **before** plan 007, which adds fields to the payload)
- **Category**: bug
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

The site loads static TypeScript content first, then swaps in content from a
Cloudflare Worker + D1 API (`src/lib/portfolio-api.ts`). Three problems:

1. **No validation.** `asMissionList` checks `Array.isArray` and casts to
   `MissionType[]`. Many components iterate `mission.technologies` unguarded
   (`SaltoScreen.tsx:68,88,103`, `selectCvProjects.ts:29`, `ProjectCard.tsx:30`)
   and `canonicalTechList` does `for..of` on it, and `SaltoScreen.tsx:110`
   calls `title.localeCompare`. One D1 row with a `null`/missing field
   white-screens SALTO, the HUD or the CV (there is no error boundary).
   This becomes likely as soon as plan 007 adds new fields and D1 lags behind.
2. **Failures are cached for the session.** `missionsPromise`,
   `beltMissionsPromise` and `visitRequest` store the promise even when it
   resolves to `null` (timeout after 3.5 s, network error, non-2xx). One slow
   Worker response means D1 is never retried until reload.
3. **The CV's forced reload can wipe good data.** `loadMissions({ force: true })`
   (called by `src/components/Cv/CvDownloadButton.tsx:22`) sets
   `missionsPromise = null` and replaces it; if that request fails, later
   `useMissions`/`useAllMissions` mounts get `null` and fall back to static
   content even though D1 had loaded fine earlier.

Also: `useMissions` (`hooks.ts:38-47`) falls back to **static** missions for a
planet when D1 returns none for it, mixing data sources and hiding removals made
in D1. Keep that fallback only when the whole remote list is unusable.

## Current state

`src/lib/portfolio-api.ts`:
```ts
:61  function asMissionList(value: unknown): MissionType[] | null {
:62    return Array.isArray(value) ? (value as MissionType[]) : null;
:63  }
...
:74  export async function loadMissions(options: LoadMissionsOptions = {}): Promise<MissionType[] | null> {
:77    if (options.force) missionsPromise = null;
:79    if (!missionsPromise) {
:80      const cacheBust = options.force ? `&t=${Date.now()}` : "";
:81      missionsPromise = request<MissionsResponse>(`/v1/missions?v=${DATA_VERSION}${cacheBust}`)
:83        .then((data) => asMissionList(data?.missions));
:84    }
:85    return missionsPromise;
:86  }
:88  export async function loadBeltMissions() { ... same pattern, cast to BeltMissionReport[] ... }
:99  export async function trackVisit() { if (visitRequest) return visitRequest; visitRequest = request(...POST /v1/visits...) ... }
```
`request<T>()` (`:38-59`) returns `null` on timeout/error/non-OK.

Types: `MissionType` in `src/components/Planetary/data/MissionData.ts:6-22`
(required: `id, title, year, role, summary, planetIds[], highlights[],
challenges, impact, technologies[]`; optional: `aiWorkflow, external_links[],
imageUrl, featured, perspectives`). `BeltMissionReport` in
`src/components/Planetary/data/BeltData.ts:27-41` (same minus `planetIds`).

`src/components/Planetary/data/hooks.ts:22-48` (`useMissions`):
```ts
return useMemo(() => {
  if (!remoteMissions) return fallback;
  const filtered = remoteMissions.filter((mission) => mission.planetIds?.includes(planetId));
  return filtered.length > 0 ? filtered : fallback;
}, [fallback, planetId, remoteMissions]);
```

Tests: `tests/visual/helpers.ts` `bootstrap()` **blocks the API**
(`page.route(API_PATTERN, route => route.abort())`), so the D1 path is never
exercised today. `API_PATTERN` is exported from that file.

Conventions: no runtime schema library in the frontend (do not add Zod to the
frontend bundle for this); write small hand-rolled guards. No unit test runner
exists — use Playwright with `page.route` to mock the API.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint` | exit 0 |
| New tests | `npx playwright test tests/visual/data.spec.ts` | all pass |
| Full suite | `npm run test:visual` | all pass |

## Scope

**In scope**:
- `src/lib/portfolio-api.ts`
- `src/lib/mission-guards.ts` (create)
- `src/components/Planetary/data/hooks.ts` (`useMissions` fallback rule only)
- `tests/visual/data.spec.ts` (create)

**Out of scope**:
- `worker/` — the Worker is hardened separately in plan 005.
- Components that consume missions — they should not need changes once data is normalized.
- `DATA_VERSION` value.

## Git workflow

- Branch: `advisor/004-harden-data-layer`
- Commits e.g. `fix: normalize remote missions before rendering`,
  `fix: retry the content API after a failed request`.
- Do NOT push or open a PR unless instructed.

## Steps

### Step 1: Write normalizers

Create `src/lib/mission-guards.ts` exporting:

```ts
export function normalizeMission(value: unknown): MissionType | null
export function normalizeBeltMission(value: unknown): BeltMissionReport | null
export function normalizeMissionList(value: unknown): MissionType[] | null
export function normalizeBeltList(value: unknown): BeltMissionReport[] | null
```

Rules:
- Not an object → `null`.
- `id`, `title` must be non-empty strings, else `null` (drop the row).
- Other required strings (`year, role, summary, challenges, impact`) default to `""` if not strings.
- Arrays (`planetIds, highlights, technologies`) → keep only string items; non-array → `[]`.
- `external_links` → keep only `{label: string, url: string}` items whose `url`
  starts with `https://`, `http://` or `mailto:`; else drop the item.
- `imageUrl`, `aiWorkflow` → string or `undefined`. `featured` → `value === true`.
- `perspectives` → plain object or `undefined` (do not deep-validate here; the
  consumer `resolveMissionPerspective` in `perspectives.ts` already falls back per key).
- Build the result as a fresh object literal containing only the keys of
  `MissionType` (or `BeltMissionReport`). Never spread the raw object; unknown
  keys such as the Worker's `isBelt` are dropped.
- List functions: non-array → `null`; map + filter nulls; if the result is
  empty → `null` (so callers fall back to static content).

**Verify**: typecheck + lint exit 0.

### Step 2: Use the normalizers and fix caching

In `portfolio-api.ts`:
- Replace `asMissionList` with `normalizeMissionList` and the belt cast with `normalizeBeltList`.
- Cache only successes. Pattern:
  ```ts
  let missionsCache: MissionType[] | null = null;
  let missionsInflight: Promise<MissionType[] | null> | null = null;

  export async function loadMissions(options: LoadMissionsOptions = {}) {
    if (!options.force && missionsCache) return missionsCache;
    if (!options.force && missionsInflight) return missionsInflight;
    const cacheBust = options.force ? `&t=${Date.now()}` : "";
    const pending = request<MissionsResponse>(`/v1/missions?v=${DATA_VERSION}${cacheBust}`)
      .then((data) => normalizeMissionList(data?.missions))
      .then((list) => {
        if (list) missionsCache = list;
        return list ?? missionsCache;   // failed force-reload keeps the good cache
      })
      .finally(() => { if (missionsInflight === pending) missionsInflight = null; });
    missionsInflight = pending;
    return pending;
  }
  ```
  Same shape for `loadBeltMissions` (no `force` option).
- Leave `trackVisit` unchanged: `useVisitCount` (`hooks.ts:96-113`) sets the
  `portfolio:visit-tracked` sessionStorage flag *before* posting, so a retry would
  never be triggered anyway, and double-counting is worse than missing one visit.
- Keep `request<T>()` and the timeout unchanged.

**Verify**: typecheck + lint exit 0.

### Step 3: Stop per-planet static mixing

In `hooks.ts` `useMissions`, when `remoteMissions` is non-null, return the
filtered remote list even if empty (remote is authoritative once it loaded
successfully). The whole-list fallback remains: `if (!remoteMissions) return fallback;`.

**Verify**: typecheck + lint exit 0; `npm run test:visual` still passes (tests
block the API, so they always see static content).

### Step 4: Add API-mocked tests

Create `tests/visual/data.spec.ts`. Do **not** call `bootstrap()` (it aborts the
API). Instead write a local `bootstrapWithApi(page, handler)` that copies
**all** of `bootstrap()` from `tests/visual/helpers.ts` (init script that sets
`hasSeenOnboarding:v2`, `page.goto("/")`, wait for `.console` visible and for the
header text "Escolha uma área") **except** the `route.abort()` line, and that
registers `page.route(API_PATTERN, handler)` **before** `page.goto`. Import
`API_PATTERN` from `./helpers`.

The API is cross-origin (dev server `127.0.0.1:4317` → `workers.dev`), so
Chromium applies CORS to fulfilled responses. Every handler must:
- answer `OPTIONS` requests with `route.fulfill({ status: 204, headers: CORS })`;
- fulfil everything else with `route.fulfill({ json: ..., headers: CORS })`;
where `const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type, accept", "access-control-allow-methods": "GET, POST, OPTIONS" }`.
Belt requests (`/v1/missions?belt=1`) match the same path: fulfil them with
`{ missions: [] }` and **exclude them from any request counter** (count only URLs
containing `/v1/missions` and not `belt=1`). Fulfil `/v1/visits` with
`{ total: 1 }` and `/v1/stats` with `{ visits: 1 }`. Tests:

1. **Malformed rows are dropped**: fulfil `/v1/missions` with
   `{ missions: [ {id:"x", title:"Valid Remote", technologies:null, planetIds:["interactron"]}, {title:"no id"}, null ] }`
   (and fulfil `/v1/visits` + `/v1/stats` with `{total: 1}` / `{visits: 1}`).
   Open SALTO (`page.locator(".orbit__salto").click()`), expect text
   "Valid Remote" visible and no page error (`page.on("pageerror")` collects
   errors; assert the array is empty).
2. **Retry after failure**: first counted `/v1/missions` request → `route.abort()`,
   subsequent ones → a valid single-mission payload titled "Second Try".
   Load page, open SALTO → static content shown (e.g. "SmartKitchen"). Then
   open the CV (`getByRole("button", { name: "Baixar CV" })`, which calls
   `loadMissions({force:true})`) and close it with Escape; reopen SALTO
   (Escape then click `.orbit__salto` again) → "Second Try" visible.
3. **Failed force-reload keeps good data**: first request → valid payload
   "Good Remote"; all later requests → abort. Open SALTO → "Good Remote".
   Open and close the CV. Reopen SALTO → still "Good Remote".

If a fulfilled payload never shows up in the UI, first check the CORS headers
and the `OPTIONS` branch before suspecting the app code.

**Verify**: `npx playwright test tests/visual/data.spec.ts` → 3 pass.

### Step 5: Full suite

**Verify**: `npm run test:visual` → all pass.

## Test plan

Three new Playwright tests in `tests/visual/data.spec.ts` (Step 4) — the first
tests that exercise the D1 path at all. Pattern: the routing approach in
`tests/visual/helpers.ts` `bootstrap()`.

## Done criteria

- [ ] `grep -n "as MissionType\[\]\|as BeltMissionReport\[\]" src/lib/portfolio-api.ts` → no matches
- [ ] `src/lib/mission-guards.ts` exists and is used by `portfolio-api.ts`
- [ ] Typecheck + lint exit 0
- [ ] `npm run test:visual` passes including 3 new tests in `data.spec.ts`
- [ ] Only in-scope files changed
- [ ] `plans/README.md` status row updated

## STOP conditions

- The CV test (`cv.spec.ts`) changes its expected project counts — that means
  the selection inputs changed; report.
- Normalization would need to touch component files to compile.
- The live Worker returns a shape different from `{ missions: [...] }` (check
  `worker/src/index.ts` `/v1/missions` handler if unsure) — report.

## Maintenance notes

- **Any new field added to `MissionType` must also be added to
  `normalizeMission`**, or it will be silently dropped. Plan 007 depends on this.
- If content is ever edited directly in D1, the per-planet empty result now
  shows an empty planet instead of static data — intentional.

## Execution record (reconciled 2026-12-01)

Source: `plans/EXECUTION-NOTES.md`. Verified against HEAD `b98be8c`.

- **Ordering conflict with plan 003 (deviation, accepted):** test 2 assumed one Escape closes the CV *and* SALTO (pre-003 behaviour). Plan 003 makes Escape close one layer. The executor made the test press Escape again only if SALTO is still open, so it covers the retry before and after 003. **Correct instruction for a re-run:** "close the CV with Escape, then press Escape until `.salto` has count 0, then reopen SALTO." (Note 3)
