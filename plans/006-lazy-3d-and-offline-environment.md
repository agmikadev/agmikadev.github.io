# Plan 006: Lazy-load the 3D planet and CV, drop the third-party HDR, and remove the forced 1 s spinner

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- src/App.tsx src/components/Planetary/PlanetarySystem/Dashboard/ src/components/Cv/CvDownloadButton.tsx src/components/ErrorBoundary.tsx`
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
- **Risk**: MED (3D look may change slightly — Step 3 has a visual check)
- **Depends on**: 002 (avoid concurrent edits around the HUD); otherwise independent
- **Category**: perf + bug
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

This covers part of the roadmap's Phase 5 ("bundle code-splitting", "error
boundary").

- **One 1.32 MB JS chunk.** The last build (`dist/assets/index-*.js`) is a
  single 1,318,408-byte file. There is no `lazy(` / dynamic `import(` anywhere in
  `src/`. Three.js + @react-three/fiber + drei are used **only** by
  `Planet3D.tsx`, which renders after a planet is opened; the printable CV is
  only needed after clicking "BAIXAR CV". The first screen (orbit) is plain
  DOM/SVG, yet visitors parse all of Three before it is interactive.
- **Runtime dependency on a dev CDN.** `<Environment preset="city" />` in
  `Planet3D.tsx:237` makes drei fetch `potsdamer_platz_1k.hdr` from
  `raw.githack.com` (drei's `CUBEMAP_ROOT`) on the first planet open — a
  third-party host not meant for production. If it is slow or blocked, the
  loader throws inside the Canvas; with no error boundary the app may unmount
  to a blank page.
- **Artificial 1 s delay.** `App.tsx` forces the loading spinner to show for
  at least 1000 ms (`MIN_DISPLAY_MS = 1000`), even when the app is ready
  sooner. A recruiter's first second is a spinner by design.

## Current state

- `src/App.tsx:7-33` — `isLoading` state; double rAF, then
  `setTimeout(..., MIN_DISPLAY_MS - elapsed)` with `MIN_DISPLAY_MS = 1000`;
  renders `<LoadingSpinner />` until then, then `<ConsoleShell />`.
- `src/components/Planetary/PlanetarySystem/Dashboard/Dashboard.tsx:10` —
  `import { Planet3D } from "./Planet3D";`, used at `:85` inside
  `<div className="planet-hud__planet">` (CSS: `Dashboard.css:77-84`, flex box
  with `min-height: var(--planet-hud-planet-min)`, so an empty slot keeps its size).
- `src/components/Planetary/PlanetarySystem/Dashboard/Planet3D.tsx` —
  `:1-6` imports `Canvas, useFrame` from `@react-three/fiber`,
  `OrbitControls, Environment` from `@react-three/drei`, `* as THREE`.
  `:209-240` `export const Planet3D` renders a `<Canvas>` with ambient,
  directional (`planet.color`) and point lights, the mesh, `<OrbitControls>`
  and `<Environment preset="city" />`.
- `src/components/Cv/CvDownloadButton.tsx:4` — `import { CvPreview } from "./CvPreview";`,
  rendered at the end when `isOpen && missions`.
- `src/components/Cv/index.ts` re-exports `CvPreview` and `CvDocument`. Check
  who imports them from the barrel: `grep -rn "from \"@/components/Cv\"\|from \"../Cv\"\|from \"./Cv\"" src`.
  If something other than `CvDownloadButton` imports `CvPreview` eagerly, the
  lazy split will not take effect — see STOP conditions.
- `vite.config.ts` — plugins `react()`, `tailwindcss()`, alias `@` → `./src`; no `build` options.
- No `ErrorBoundary` component exists in `src/`.

Conventions: functional components with `React.FC`, named exports, CSS
co-located; tokens in `src/styles/tokens.css` (`npm run check:tokens` blocks raw
layout dimensions in CSS — do not add px sizes to CSS).

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint` | exit 0 |
| Tokens | `npm run check:tokens` | exit 0 |
| Build | `npm run build` | exit 0 (writes `dist/`, which is git-ignored) |
| Chunk list | `ls -la dist/assets/*.js` | ≥ 3 JS files |
| Visual suite | `npm run test:visual` | all pass |

## Scope

**In scope**:
- `src/App.tsx`
- `src/components/ErrorBoundary.tsx` (create)
- `src/components/Planetary/PlanetarySystem/Dashboard/Dashboard.tsx` (import + render of Planet3D only)
- `src/components/Planetary/PlanetarySystem/Dashboard/Planet3D.tsx` (Environment only; add a default export if needed)
- `src/components/Cv/CvDownloadButton.tsx`
- `src/components/Cv/index.ts` (only if needed to stop eager `CvPreview` import)

**Out of scope**:
- Upgrading three / R3F / drei (Three is pinned at 0.182.0 by project rule).
- Meshes, materials, animation in `Planet3D.tsx` (other waste there is a separate backlog item).
- A root-level app error boundary with a 2D fallback (roadmap Phase 5 — leave for that phase).
- `manualChunks` tuning.

## Git workflow

- Branch: `advisor/006-lazy-3d`
- Commits e.g. `perf: lazy-load the 3D planet and the CV preview`,
  `fix: light the 3D planet without a third-party HDR`, `perf: drop the forced spinner delay`.
- Do NOT push or open a PR unless instructed.

## Steps

### Step 0: Baseline

Run `npm run build` and record `ls -la dist/assets/*.js` (expect one ~1.3 MB file).

### Step 1: ErrorBoundary

Create `src/components/ErrorBoundary.tsx` — a minimal class component:
props `{ fallback: React.ReactNode; children: React.ReactNode }`, state
`{ hasError: boolean }`, `static getDerivedStateFromError() { return { hasError: true }; }`,
`componentDidCatch(error) { console.error("[ErrorBoundary]", error); }`,
render `fallback` when `hasError`.

**Verify**: typecheck + lint exit 0.

### Step 2: Lazy Planet3D

In `Dashboard.tsx`:
```tsx
const Planet3D = React.lazy(() =>
  import("./Planet3D").then((m) => ({ default: m.Planet3D })),
);
...
<div className="planet-hud__planet">
  <ErrorBoundary fallback={null}>
    <React.Suspense fallback={null}>
      <Planet3D planet={beltPlanet} />
    </React.Suspense>
  </ErrorBoundary>
</div>
```
(Import `ErrorBoundary` from `@/components/ErrorBoundary`. Keep the variable
names used at `:85`.) The slot keeps its CSS min-height, so the layout does
not jump.

**Verify**: typecheck + lint exit 0; `grep -n "import { Planet3D }" src -r` → no matches.

### Step 3: Replace the CDN environment

In `Planet3D.tsx`, replace `<Environment preset="city" />` with a procedural
environment that needs no network:
```tsx
<Environment resolution={64}>
  <Lightformer intensity={2} position={[0, 5, -5]} scale={[10, 5, 1]} />
  <Lightformer intensity={1} position={[-5, 0, 0]} rotation-y={Math.PI / 2} scale={[10, 5, 1]} />
  <Lightformer intensity={1} position={[5, 0, 0]} rotation-y={-Math.PI / 2} scale={[10, 5, 1]} />
</Environment>
```
(`Lightformer` is exported by `@react-three/drei`.)

Visual check: before editing, run `npm run dev`, open the FRONT-END planet and
the AI belt, take screenshots (any tool); after editing, take the same
screenshots. The planet should still read as lit and coloured; small
reflection differences are acceptable.

**Verify**: `grep -rn "preset=" src` → no matches. With the dev server running
and DevTools Network open, opening a planet makes **no** request to
`githack` (or, in Playwright: `page.on("request")` collects URLs; none contain `githack`).

### Step 4: Lazy CV preview

In `CvDownloadButton.tsx`, replace the static import with
`const CvPreview = React.lazy(() => import("./CvPreview").then((m) => ({ default: m.CvPreview })));`
and wrap the render in `<React.Suspense fallback={null}>`. The button already
shows "GERANDO..." while loading missions; that's enough feedback.

If `src/components/Cv/index.ts` re-exports `CvPreview`/`CvDocument` and some
eagerly-loaded module imports from that barrel, remove those two re-exports
only if nothing else needs them (grep first).

**Verify**: typecheck + lint exit 0; `npx playwright test tests/visual/cv.spec.ts` → pass.

### Step 5: Remove the forced spinner minimum

In `App.tsx`, delete the `MIN_DISPLAY_MS` logic: keep the double
`requestAnimationFrame` (it lets the first paint happen) and call
`setIsLoading(false)` directly inside it; remove the `setTimeout` and its cleanup.

**Verify**: typecheck + lint exit 0.

### Step 6: Build and measure

`npm run build` → exit 0. `ls -la dist/assets/*.js` → the entry chunk is
substantially smaller than baseline (target: entry < 500 KB) and separate chunks
exist for Planet3D (contains three) and CvPreview. Record before/after sizes in
your report.

### Step 7: Full suite

`npm run test:visual` → all pass. Layout tests use reduced motion and open the
HUD; Suspense with `fallback={null}` must not break them. If a SALTO pixel
snapshot fails, STOP.

## Test plan

- Existing suite covers HUD, SALTO, CV flows.
- Add one test to `tests/visual/navigation.spec.ts`: open a planet with
  `openPlanet(page, "FRONT-END")` while collecting `page.on("request")` URLs;
  wait for `.planet-hud__planet canvas` to be attached; assert no URL contains `githack`.

## Done criteria

- [ ] `npm run build` exits 0 and produces ≥ 3 JS chunks; entry chunk size recorded and < 500 KB
- [ ] `grep -rn "preset=" src` → no matches
- [ ] `grep -n "MIN_DISPLAY_MS" src/App.tsx` → no matches
- [ ] Typecheck, lint, check:tokens exit 0
- [ ] `npm run test:visual` passes, with the new no-githack test
- [ ] Only in-scope files changed
- [ ] `plans/README.md` status row updated

## STOP conditions

- The entry chunk still contains Three after Step 2 (check with
  `grep -l "WebGLRenderer" dist/assets/*.js` — it should match only a non-entry chunk);
  find which module imports three eagerly and report rather than refactoring widely.
- The procedural environment makes planets look clearly wrong (black/flat) — report with screenshots; the fallback option is self-hosting the HDR under `public/`, which needs the maintainer's approval to download the asset.
- Any SALTO pixel snapshot fails.

## Maintenance notes

- Anything that imports `three`, `@react-three/*` must stay behind the lazy
  `Planet3D` boundary, or the split is lost; reviewers should check `dist`
  chunk sizes in PRs touching the HUD.
- Phase 5 still owns the root error boundary and 2D fallback; reuse
  `src/components/ErrorBoundary.tsx` there.

## Execution record (reconciled 2026-12-01)

Source: `plans/EXECUTION-NOTES.md`. Verified against HEAD `b98be8c`.

- **Plan gap — barrel re-exports defeat the split (deviation, accepted):** `React.lazy` alone left Three in the entry chunk because `src/components/Planetary/PlanetarySystem/index.ts` and `.../Dashboard/index.ts` still had `export { Planet3D } from ...` (and `Planetary/index.ts` does `export *`). Removing those two re-export lines produced entry 374.9 kB / Planet3D 938.3 kB / CvPreview 11.2 kB. **Correct instruction:** Step 2 must also say "remove every `export ... from "./Planet3D"` / `export *` path that reaches it — `grep -rn "Planet3D" src --include=index.ts` → no matches". (Note 6)
- Verified on HEAD: no barrel references `Planet3D`.
