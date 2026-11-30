# Plan 002: Drive the orbit loop through refs and reposition planets under reduced motion

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- src/components/Planetary/PlanetarySystem/PlanetarySystem.tsx src/components/Planetary/PlanetarySystem/BeltNetwork/`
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
- **Effort**: S–M
- **Risk**: MED (touches the main animation; visually verifiable)
- **Depends on**: none
- **Category**: perf + bug
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

Two defects live in the same effect:

1. **60 React renders per second, forever.** The `requestAnimationFrame` loop
   in `PlanetarySystem.tsx` calls `setPixelCoords(...)` with a fresh array
   every frame. Planet positions are already written straight to the DOM, so
   the state exists only to feed `<BeltNetwork>`. Each frame re-renders the whole
   `.orbit` subtree — **including the open planet HUD** (`<Dashboard>`, which
   holds an R3F `<Canvas>`, tabs and project lists), because the loop keeps
   running while a planet is selected (it only checks that `containerRef`, the
   `.orbit` wrapper, exists). That costs battery and causes jank on mid-range
   hardware, which breaks the project's "60fps on mid-range hardware" target.
2. **Reduced-motion users see the planets collapse into the top-left corner
   after closing a HUD.** With `prefersReducedMotion`, the loop draws one frame
   and stops. The effect only re-runs when `[hoveredPlanetId, physicalPlanets,
   prefersReducedMotion]` change. Opening a planet unmounts the planet nodes;
   when the HUD closes they remount with no inline `transform` and fall back to
   `top:0; left:0` (`PlanetarySystem.css:41-44`), and the belt hitbox path `d`
   stays empty. Keyboard users (who never hover) stay stuck in that state.
   Window resizes under reduced motion also never reposition planets.

## Current state

File: `src/components/Planetary/PlanetarySystem/PlanetarySystem.tsx`

- `:54` — `const [pixelCoords, setPixelCoords] = useState<{ x: number; y: number }[]>([]);`
- `:59-73` — ResizeObserver that writes `containerWidthRef` / `containerHeightRef` only.
- `:76-129` — the game loop:
  ```tsx
  useEffect(() => {
    let frame = 0;
    const animate = () => {
      if (!containerRef.current) return;
      ...
      // Physics — reduced motion renders one static frame and stops.
      if (!prefersReducedMotion) { anglesRef.current = anglesRef.current.map(...) }
      const pixelCoords: { x: number; y: number }[] = [];
      physicalPlanets.forEach((planet, i) => {
        ...
        const node = planetNodesRef.current[i];
        if (node) { node.style.transform = `translate3d(${xPx}px, ${yPx}px, 0) translate(-50%, -50%)`; ... }
      });
      ...
      if (svgHitboxRef.current) svgHitboxRef.current.setAttribute("d", closedPath);
      setPixelCoords(pixelCoords);
      if (!prefersReducedMotion) { frame = requestAnimationFrame(animate); }
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [hoveredPlanetId, physicalPlanets, prefersReducedMotion]);
  ```
- `:200` — `<div className="orbit" ref={containerRef}>` wraps both the Dashboard
  (`:214-227`, rendered when `selectedPlanet` is set) and the orbit view.
- `:272-281` — the only consumer of `pixelCoords`:
  ```tsx
  <BeltNetwork
    planetPositions={pixelCoords.map((p, i) => ({ ...p, color: physicalPlanets[i].color, id: physicalPlanets[i].id }))}
    isHovered={isBeltActive}
    beltColor={beltPlanet.color}
  />
  ```

File: `src/components/Planetary/PlanetarySystem/BeltNetwork/BeltNetwork.tsx` —
pure presentational SVG: one `<line>` per adjacent planet pair (closing the
loop) inside a `<g filter="url(#belt-glow)">`, plus one `<circle>` per planet.
Returns `null` when fewer than 2 positions.

Conventions: refs for per-frame DOM writes (already used for planet nodes and
`svgHitboxRef`); BEM classes `orbit__*`; `usePrefersReducedMotion` from
`@/lib/use-prefers-reduced-motion`. Reduced motion stopping the loop is a
**documented decision** — keep it; only add the missing re-positioning passes.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint` | exit 0 |
| CSS lint | `npm run lint:css` | exit 0 |
| Tokens | `npm run check:tokens` | exit 0 |
| Visual suite | `npm run test:visual` | all pass (runs with `reducedMotion: "reduce"`) |

## Scope

**In scope**:
- `src/components/Planetary/PlanetarySystem/PlanetarySystem.tsx`
- `src/components/Planetary/PlanetarySystem/BeltNetwork/BeltNetwork.tsx`
- `tests/visual/navigation.spec.ts` (add one test)

**Out of scope**:
- `Dashboard.tsx`, `Planet3D.tsx` (separate plan 006 handles lazy-loading the 3D).
- Orbit physics constants (`CONFIG`), speeds, visuals, CSS.
- The focus-restore effects (`:137-160`, `:171-182`) — they work; do not refactor.

## Git workflow

- Branch: `advisor/002-orbit-loop-refs`
- Commits in repo style, e.g. `perf: drive the belt network from the orbit loop refs`
  and `fix: reposition planets after closing a HUD under reduced motion`.
- Do NOT push or open a PR unless instructed.

## Steps

### Step 1: Make BeltNetwork ref-driven

Change `BeltNetwork` so it renders a **fixed number** of `<line>` and
`<circle>` elements (one per planet id, positions initially 0) and exposes
their DOM nodes so the parent can write coordinates. Recommended shape:

```tsx
export interface BeltNetworkHandle {
  update(points: { x: number; y: number }[]): void;
}
interface BeltNetworkProps {
  planetIds: string[];          // stable; defines element count and keys
  isHovered: boolean;
  beltColor?: string;
}
export const BeltNetwork = React.forwardRef<BeltNetworkHandle, BeltNetworkProps>(...)
```

Inside, keep `lineRefs = useRef<(SVGLineElement|null)[]>([])` and
`nodeRefs = useRef<(SVGCircleElement|null)[]>([])`; `useImperativeHandle`
implements `update(points)` by calling `setAttribute("x1", ...)`, etc. (line
`i` goes from `points[i]` to `points[(i+1) % n]`). Keep all current classes,
the `<filter id="belt-glow">`, stroke/opacity props driven by `isHovered`, and
the `< 2` → `null` guard (now on `planetIds.length`). React 19 also accepts
`ref` as a regular prop; either form is fine, match whichever compiles cleanly.

**Verify**: `npx tsc --noEmit -p tsconfig.app.json` → will fail only at the
`<BeltNetwork>` call site in PlanetarySystem (fixed in Step 2).

### Step 2: Remove `pixelCoords` state from PlanetarySystem

- Delete the `useState` at `:54`.
- Add `const beltRef = useRef<BeltNetworkHandle>(null);` and a stable
  `const planetIds = physicalPlanets.map(p => p.id)` (module-level constant is
  fine since `PHYSICAL_PLANETS` is module-level).
- Replace `setPixelCoords(pixelCoords);` with `beltRef.current?.update(pixelCoords);`.
- Render `<BeltNetwork ref={beltRef} planetIds={planetIds} isHovered={isBeltActive} beltColor={beltPlanet.color} />`.

**Verify**: `grep -n "setPixelCoords\|pixelCoords.map" src/components/Planetary/PlanetarySystem/PlanetarySystem.tsx` → no matches. Typecheck + lint exit 0.

### Step 3: Pause the loop while a HUD is open

At the top of `animate`, also bail out when a planet is selected:
add `selectedPlanet` to the effect and `if (selectedPlanet) return;` before
scheduling. Concretely: when `selectedPlanet` is non-null, the effect should not
start a loop at all (`if (selectedPlanet) return;` as the first line of the
effect body, and add `selectedPlanet` to the dependency array). Because the
effect re-runs when `selectedPlanet` becomes `null` again, this **also fixes the
reduced-motion collapse**: the single static frame is drawn against the freshly
remounted planet nodes. The angles persist in `anglesRef`, so planets resume
where they were.

Note: the first frame after remount must run after the nodes are attached. The
effect runs after commit, and `animate` runs inside `requestAnimationFrame`, so
`planetNodesRef.current[i]` is populated — no extra delay needed.

**Verify**: typecheck + lint exit 0.

### Step 4: Reposition on resize under reduced motion

In the ResizeObserver callback (`:66-71`), after updating the size refs, if
reduced motion is active and no planet is selected, trigger one positioning
pass. Cleanest approach: extract the body of `animate` that computes positions
and writes DOM (everything except physics and rAF scheduling) into a function
stored in a ref (`positionRef.current = () => {...}`) assigned inside the loop
effect, and call `positionRef.current?.()` from the observer when
`prefersReducedMotionRef.current` is true. (Use a ref mirror of
`prefersReducedMotion` because the observer effect has `[]` deps.)

**Verify**: typecheck + lint exit 0.

### Step 5: Add a regression test

In `tests/visual/navigation.spec.ts`, add a test modelled on the existing tests
in that file (they use `bootstrap(page)` from `./helpers`; the config already
sets `reducedMotion: "reduce"`):

1. `bootstrap(page)`.
2. Focus the first `.orbit__planet` with the keyboard (`page.keyboard.press("Tab")`
   until `document.activeElement` matches `.orbit__planet`, or
   `locator.focus()`), press `Enter` → HUD opens (`.planet-hud__back` visible).
3. Press `Escape` → orbit is back.
4. Assert every `.orbit__planet` has a non-empty inline transform:
   `await expect.poll(() => page.$$eval(".orbit__planet", els => els.every(e => e.style.transform.includes("translate3d")))).toBe(true)`.
5. Assert planets are not all at the same position: collect
   `getBoundingClientRect()` centers and expect more than one distinct x.
6. Assert `.orbit__belt-hitbox` has a non-empty `d` attribute.

**Verify**: `npx playwright test tests/visual/navigation.spec.ts` → all pass,
including the new test. Then temporarily revert Step 3 locally (`git stash` the
change) and confirm the new test fails; restore it.

### Step 6: Full suite

**Verify**: `npm run test:visual` → all pass. If a SALTO pixel snapshot differs
only because of belt lines, STOP (see conditions) rather than updating snapshots.

## Test plan

- New: reduced-motion HUD round-trip test (Step 5) — covers the collapse bug.
- Manual perf check (record in the PR description, not automated): in Edge
  DevTools → Performance, record 5 s on the orbit and 5 s with a HUD open;
  React commits per second should drop from ~60 to ~0 on the orbit and 0 in the
  HUD (the R3F canvas keeps its own loop).
- Existing `layout`, `a11y`, `navigation` specs must stay green.

## Done criteria

- [ ] `grep -n "setPixelCoords" -r src` → no matches
- [ ] `npx tsc --noEmit -p tsconfig.app.json`, `npm run lint`, `npm run lint:css`, `npm run check:tokens` exit 0
- [ ] `npm run test:visual` passes; new reduced-motion test exists and passes
- [ ] No snapshot files updated (`git status tests/visual/*-snapshots` clean)
- [ ] Only in-scope files changed
- [ ] `plans/README.md` status row updated

## STOP conditions

- Belt lines visibly stop following planets in a manual check with motion enabled
  (`npm run dev`, disable reduced motion in OS) after two fix attempts.
- A pixel snapshot in `salto.spec.ts` fails — SALTO should be unaffected; report instead of updating.
- The fix seems to require changing `Dashboard.tsx` or `ConsoleShell.tsx`.

## Maintenance notes

- Any new per-frame visual on the orbit must be written through refs, never
  React state — reviewers should reject `setState` inside `animate`.
- If planets ever become dynamic (from D1), `planetIds` must be memoized and the
  BeltNetwork element count follows it.
- Plan 006 lazy-loads `Planet3D`; it does not interact with this loop.
