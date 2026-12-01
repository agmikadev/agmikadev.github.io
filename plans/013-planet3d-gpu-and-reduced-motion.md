# Plan 013: Fix the AI-belt 3D nodes under reduced motion and remove wasted GPU work

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- src/components/Planetary/PlanetarySystem/Dashboard/Planet3D.tsx`
> Plan 006 changes only the `<Environment>` line and adds lazy loading around
> this component — expected. Any change to `NeuralMesh` or `PlanetMesh` is a STOP condition.

> **Sequential-execution rule**: plans run in the order of `plans/README.md`.
> Changes to in-scope files made by plans listed *before* this one are expected
> and are not drift. Locate code by symbol/class names, not line numbers
> (line numbers are hints from commit `23309ea`). STOP only when the code a step
> targets is structurally different from the excerpt (renamed, removed, or
> rewritten by something other than an earlier plan). Never run remote D1
> migrations/seeds, Worker deploys, `git push` or PR creation.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: 006 (same file; run after it)
- **Category**: bug + perf
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

`NeuralMesh` (the 3D model shown when the AI belt is opened) has one real bug
and three kinds of waste:

1. **Reduced-motion bug.** Instance matrices for the neural nodes and halos
   are only written inside `useFrame`, which returns immediately when
   `paused` (reduced motion). `InstancedMesh` starts with identity matrices,
   so with reduced motion **every node and halo is drawn at the centre** —
   the network shape disappears. The project's reduced-motion support is a
   documented feature, so this is a visible defect for those users.
2. **Static matrices rewritten every frame.** Node positions never change, yet
   all node matrices are recomputed and re-uploaded (`needsUpdate = true`) at 60 fps.
3. **Unused geometries.** Each `<instancedMesh args={[nodeGeo, nodeMat, n]}>`
   also has a child `<sphereGeometry>` that replaces `nodeGeo`/`pulseGeo`, so
   the memoized geometries are allocated and never used or disposed.
4. **Undisposed materials.** `nodeMat`/`pulseMat` are recreated when `color`
   changes and the old ones are never disposed; the same for `icoGeo` and
   `scannerMaterial` on unmount. Each HUD open mounts a new WebGL context, so
   the leak is bounded, but it is the kind of thing a reviewer of R3F code checks.

## Current state

`src/components/Planetary/PlanetarySystem/Dashboard/Planet3D.tsx`:
- `:15-18` `NeuralMesh` refs: `groupRef`, `nodesRef`, `pulsesRef`.
- `:20` `const icoGeo = useMemo(() => new THREE.IcosahedronGeometry(1.5, 2), []);`
- `:62-65`:
  ```ts
  const nodeGeo = useMemo(() => new THREE.SphereGeometry(0.06, 8, 8), []);
  const nodeMat = useMemo(() => new THREE.MeshBasicMaterial({ color }), [color]);
  const pulseGeo = useMemo(() => new THREE.SphereGeometry(0.12, 8, 8), []);
  const pulseMat = useMemo(() => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3 }), [color]);
  ```
- `:78-108` `useFrame((state) => { if (paused) return; ... nodesRef loop setMatrixAt + needsUpdate ...; pulsesRef loop with sine scale ... })`.
- `:124-131`:
  ```tsx
  <instancedMesh ref={nodesRef} args={[nodeGeo, nodeMat, uniqueVertices.length]}>
    <sphereGeometry args={[0.06, 8, 8]} />
  </instancedMesh>
  <instancedMesh ref={pulsesRef} args={[pulseGeo, pulseMat, uniqueVertices.length]}>
    <sphereGeometry args={[0.12, 8, 8]} />
  </instancedMesh>
  ```
- `:148-156` `PlanetMesh` `scannerMaterial = useMemo(() => new THREE.MeshStandardMaterial({...}), [])`.
- `Planet3D` (`:209+`) uses `frameloop={prefersReducedMotion ? "demand" : "always"}`.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint` | exit 0 |
| Visual | `npm run test:visual` | all pass |

## Scope

**In scope**: `Planet3D.tsx`; `tests/visual/a11y.spec.ts` (one test).
**Out of scope**: colours, sizes, animation speeds, lights, `<Environment>`, `PlanetMesh` geometry.

## Git workflow

- Branch: `advisor/013-planet3d`; commits `fix: place belt nodes when motion is reduced`, `perf: stop re-uploading static belt node matrices`.
- Do NOT push or open a PR unless instructed.

## Steps

### Step 1: Write static matrices once

Add, inside `NeuralMesh`, a `useLayoutEffect` (import from React) that runs when
`uniqueVertices` changes and, for both `nodesRef` and `pulsesRef`, sets each
instance matrix at the vertex position with scale 1 and sets
`instanceMatrix.needsUpdate = true`. This makes the network visible in the very
first frame, with or without motion.

In `useFrame`, delete the `nodesRef` loop entirely (nodes rotate with
`groupRef`, their local matrices never change). Keep the `pulsesRef` loop (scale animates).

**Verify**: typecheck + lint exit 0.

### Step 2: Remove the duplicate child geometries

Delete the two child `<sphereGeometry ... />` elements inside the
`<instancedMesh>` tags, so the `args` geometries are used.

**Verify**: `grep -n "<sphereGeometry args={\[0.06\|<sphereGeometry args={\[0.12" src/components/Planetary/PlanetarySystem/Dashboard/Planet3D.tsx` → no matches.

### Step 3: Dispose what we create

Add `useEffect` cleanups:
- `useEffect(() => () => { nodeGeo.dispose(); pulseGeo.dispose(); icoGeo.dispose(); }, [nodeGeo, pulseGeo, icoGeo]);`
- `useEffect(() => () => { nodeMat.dispose(); pulseMat.dispose(); }, [nodeMat, pulseMat]);`
- in `PlanetMesh`: `useEffect(() => () => scannerMaterial.dispose(), [scannerMaterial]);`

**Verify**: typecheck + lint exit 0.

### Step 4: Regression test

In `tests/visual/a11y.spec.ts`, inside the existing `describe("reduced motion")`
→ `describe("with reduce")` block, add a test: `bootstrap(page)`, open the AI belt
with the keyboard (focus `.orbit__belt-hitbox`, press Enter), wait for
`.planet-hud__planet canvas`, then take a screenshot of that canvas element and
assert it is not uniform: compute in the page
```ts
await page.locator(".planet-hud__planet canvas").evaluate(async (c: HTMLCanvasElement) => {
  // WebGL canvases may need preserveDrawingBuffer; fall back to toDataURL length
  return c.toDataURL().length;
});
```
and compare against the same value measured **before** Step 1 (record it by
running the test on a stash of your changes). Expect the new value to be larger
(more drawn detail). If `toDataURL` returns a blank image in both cases
(WebGL buffer cleared), replace this assertion with a manual visual check
documented in the report and keep the test only as a "canvas mounts without
errors" smoke test (`page.on("pageerror")` empty).

**Verify**: `npx playwright test tests/visual/a11y.spec.ts` → all pass.

### Step 5: Full suite and manual check

`npm run test:visual` → all pass. Manually (`npm run dev`, OS reduced motion on
and off) open the AI belt: the icosahedron network with nodes at every vertex is visible in both modes.

## Done criteria

- [ ] Nodes/halos visible under reduced motion (test or documented manual check)
- [ ] No per-frame node matrix loop; no duplicate child geometries
- [ ] Dispose cleanups present
- [ ] Typecheck, lint exit 0; `npm run test:visual` passes
- [ ] `plans/README.md` status row updated

## STOP conditions

- The belt looks different with motion enabled (nodes misplaced) after Step 1.
- WebGL errors appear in the console after adding dispose calls (double dispose).

## Maintenance notes

- If nodes ever animate position, move the matrix writes back into `useFrame` for that mesh only.
- Any `useMemo(() => new THREE.X())` in R3F code should have a matching dispose — check in review.

## Execution record (reconciled 2026-12-01)

Source: `plans/EXECUTION-NOTES.md`. Verified against HEAD `b98be8c`.

- **Fallback path taken:** a WebGL canvas without `preserveDrawingBuffer` reads back blank via `toDataURL`, so the regression test is the plan's "canvas mounts without errors" smoke test; the fix itself was checked manually with an element screenshot (nodes at the icosahedron vertices under reduced motion). **Gap:** nothing automated would catch the nodes collapsing again — see the README backlog. (Note 9)
