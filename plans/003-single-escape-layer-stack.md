# Plan 003: Make Escape close exactly one layer, top-most first, and restore focus after SALTO

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- src/components/ConsoleShell.tsx src/components/Cv/CvPreview.tsx src/components/Onboarding/OnboardingOverlay.tsx src/components/Projects/ProjectCollection.tsx src/components/Planetary/PlanetarySystem/PlanetarySystem.tsx src/lib/`
> If any in-scope file changed since this plan was written, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition. Changes under `src/lib/` from plan 004
> (`mission-guards.ts`, `portfolio-api.ts`) are unrelated and expected if 004 ran first.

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
- **Risk**: MED (touches every overlay's keyboard handling)
- **Depends on**: 002 (both edit `PlanetarySystem.tsx`; run 002 first to avoid conflicts)
- **Category**: bug (accessibility)
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

The project's keyboard contract (from `AGENTS.md`) says: *"Escape closes HUD
and SALTO"*, and *"closing restores focus after the orbit remounts"*. Today
five independent `window` keydown listeners each react to Escape, so:

- CV open over a project case: the case's capture-phase handler wins, the case
  behind the inert app closes, and **the CV dialog stays open**.
- CV open over the HUD or SALTO: one Escape closes the CV **and** the screen
  behind it (and calls `history.back()`).
- Onboarding card still visible when a HUD opens: one Escape closes both.
- In the SALTO search box, pressing Escape to clear the text **exits SALTO**
  and loses filters.
- Closing a SALTO opened from inside a HUD (via a tech tag) returns to the HUD,
  but focus is sent to `.orbit__salto`, which is not rendered while a HUD is
  open → focus drops to `<body>`.

A single, ordered Escape stack fixes all of these and makes the behavior
testable.

## Current state

The five Escape handlers:

1. `src/components/Cv/CvPreview.tsx:27-31` (inside the open effect):
   ```tsx
   const handleKey = (event: KeyboardEvent) => {
     if (event.key === "Escape") onClose();
   };
   window.addEventListener("keydown", handleKey);
   ```
2. `src/components/ConsoleShell.tsx:136-144` (SALTO):
   ```tsx
   useEffect(() => {
     if (screen !== 'salto') return;
     const handleKey = (event: KeyboardEvent) => {
       if (event.key === 'Escape') closeSalto();
     };
     window.addEventListener('keydown', handleKey);
     return () => window.removeEventListener('keydown', handleKey);
   }, [screen, closeSalto]);
   ```
3. `src/components/Planetary/PlanetarySystem/PlanetarySystem.tsx:163-169` (HUD):
   ```tsx
   useEffect(() => {
     const handleKey = (e: KeyboardEvent) => {
       if (e.key === "Escape" && selectedPlanet) closeDashboard();
     };
     window.addEventListener("keydown", handleKey);
     return () => window.removeEventListener("keydown", handleKey);
   }, [selectedPlanet, closeDashboard]);
   ```
4. `src/components/Onboarding/OnboardingOverlay.tsx:26-35`:
   ```tsx
   useEffect(() => {
     if (!visible) return;
     const handleKey = (event: KeyboardEvent) => {
       if (event.key === "Escape") dismiss();
     };
     window.addEventListener("keydown", handleKey);
     return () => window.removeEventListener("keydown", handleKey);
   }, [dismiss, visible]);
   ```
5. `src/components/Projects/ProjectCollection.tsx:75-88` (project case, capture
   phase, `preventDefault` + `stopPropagation`, calls `closeCase()`).

SALTO focus restore — `src/components/ConsoleShell.tsx:146-160`:
```tsx
useEffect(() => {
  const wasSalto = previousScreenRef.current === 'salto';
  previousScreenRef.current = screen;
  if (!wasSalto || screen !== 'orbit') return;
  const frame = requestAnimationFrame(() => {
    document.querySelector<HTMLElement>('.orbit__salto')?.focus({ preventScroll: true });
  });
  return () => cancelAnimationFrame(frame);
}, [screen]);
```
`selectedPlanet` state lives in the same component (`ConsoleShell`); when SALTO
closes from a HUD, popstate restores `selectedPlanet`, the HUD renders, and
`.planet-hud__back` (the `← SISTEMA` control) is the documented focus target
for a keyboard-opened HUD.

Conventions: hooks live in `src/lib/` with kebab-case filenames (see
`src/lib/use-prefers-reduced-motion.ts`); components import with the `@/`
alias (`@/lib/...`).

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint` | exit 0 |
| Keyboard tests | `npx playwright test tests/visual/a11y.spec.ts tests/visual/navigation.spec.ts tests/visual/cv.spec.ts tests/visual/salto.spec.ts` | all pass |
| Full suite | `npm run test:visual` | all pass |

## Scope

**In scope**:
- `src/lib/use-escape-layer.ts` (create)
- the five files listed above (only their Escape handling, plus the SALTO focus
  effect in `ConsoleShell.tsx`)
- `tests/visual/a11y.spec.ts` (add tests)

**Out of scope**:
- History/popstate logic in `ConsoleShell.tsx` (`applyHistoryState`,
  `pushHistoryState`, `goBackInHistory`) — works, do not change.
- Focus effects in `PlanetarySystem.tsx` other than the Escape handler.
- Any visual/CSS change.

## Git workflow

- Branch: `advisor/003-escape-layers`
- Commits e.g. `fix: close one layer per Escape, top-most first` and
  `fix: restore focus to the HUD after closing SALTO opened from it`.
- Do NOT push or open a PR unless instructed.

## Steps

### Step 1: Create the Escape layer hook

Create `src/lib/use-escape-layer.ts`:

```ts
import { useEffect, useRef } from "react";

/** Higher value = closer to the top. Ties: most recently activated wins. */
export const ESCAPE_LAYER = {
  screen: 10,      // planet HUD, SALTO
  case: 20,        // full-area project case
  onboarding: 30,  // first-visit card
  dialog: 40,      // CV preview portal
} as const;

interface Layer { priority: number; order: number; handler: () => void }
const layers = new Set<Layer>();
let counter = 0;
let listening = false;

function isEditableWithText(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    return target.value !== "";
  }
  return target.isContentEditable;
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== "Escape" || event.defaultPrevented) return;
  // Let the browser clear a non-empty search/text field first.
  if (isEditableWithText(event.target)) return;
  let top: Layer | null = null;
  for (const layer of layers) {
    if (!top || layer.priority > top.priority ||
        (layer.priority === top.priority && layer.order > top.order)) top = layer;
  }
  if (!top) return;
  event.preventDefault();
  top.handler();
}

export function useEscapeLayer(active: boolean, priority: number, onEscape: () => void) {
  const handlerRef = useRef(onEscape);
  handlerRef.current = onEscape;   // if lint forbids writing refs in render, assign in a useEffect
  useEffect(() => {
    if (!active) return;
    const layer: Layer = { priority, order: ++counter, handler: () => handlerRef.current() };
    layers.add(layer);
    if (!listening) { window.addEventListener("keydown", onKeyDown); listening = true; }
    return () => {
      layers.delete(layer);
      if (layers.size === 0) { window.removeEventListener("keydown", onKeyDown); listening = false; }
    };
  }, [active, priority]);
}
```

Note: when the search input is non-empty, native `type="search"` clears on
Escape in Chromium; when it is empty, Escape falls through to the layer stack
and closes SALTO — that is the intended behavior.

**Verify**: `npx tsc --noEmit -p tsconfig.app.json` → exit 0; `npm run lint` → exit 0
(if `react-hooks` lint complains about assigning `handlerRef.current` during
render, move it into `useEffect(() => { handlerRef.current = onEscape; })`).

### Step 2: Replace the five handlers

Replace each `useEffect` Escape block with one call (delete the old listener code):

| File | Call |
|---|---|
| `CvPreview.tsx` | `useEscapeLayer(true, ESCAPE_LAYER.dialog, onClose);` — remove only the `handleKey` add/remove lines inside the existing effect, keep the rest of that effect (overflow, inert, focus) intact |
| `ConsoleShell.tsx` | `useEscapeLayer(screen === 'salto', ESCAPE_LAYER.screen, closeSalto);` |
| `PlanetarySystem.tsx` | `useEscapeLayer(selectedPlanet !== null, ESCAPE_LAYER.screen, closeDashboard);` |
| `OnboardingOverlay.tsx` | `useEscapeLayer(visible, ESCAPE_LAYER.onboarding, dismiss);` (call before the `if (!visible) return null`) |
| `ProjectCollection.tsx` | `useEscapeLayer(Boolean(activeCase), ESCAPE_LAYER.case, closeCase);` |

Hooks must be called unconditionally at the top level of the component.

**Verify**: `grep -rn "\"Escape\"\|'Escape'" src --include=*.tsx` → matches only
in places unrelated to closing layers (if any remain that close a layer, convert
them). Typecheck + lint exit 0.

### Step 3: Restore focus correctly after SALTO

In the `ConsoleShell.tsx` focus effect, choose the target based on whether a
planet is selected after SALTO closes:

```tsx
const selector = selectedPlanet ? '.planet-hud__back' : '.orbit__salto';
document.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
```
Add `selectedPlanet` to that effect's dependency array but keep the
`wasSalto` guard so it only fires on the SALTO → orbit transition (compute
`wasSalto` from `previousScreenRef` exactly as today).

**Verify**: typecheck + lint exit 0.

### Step 4: Add keyboard regression tests

In `tests/visual/a11y.spec.ts`, following the existing tests in that file
(they use `bootstrap`, `openPlanet`, `openSalto` from `./helpers`), add:

1. **CV over a case**: open SALTO, open a case (click the first
   "VER CASE COMPLETO" button), open the CV (`getByRole("button", { name: "Baixar CV" })`),
   press Escape → CV dialog hidden **and** `.project-case` still visible.
   Press Escape again → `.project-case` hidden, SALTO still visible.
2. **CV over the HUD**: `openPlanet(page, "FRONT-END")`, open CV, Escape →
   CV hidden and `.planet-hud` still visible.
3. **Search Escape**: open SALTO, type `react` in the search box, press Escape →
   `.salto` still visible (input cleared or not, SALTO must remain).
4. **Focus after SALTO from HUD**: `openPlanet(page, "FRONT-END")`, click
   `.planet-hud .project-card__tag--button` first, press Escape →
   `.planet-hud` visible and `.planet-hud__back` focused.

**Verify**: `npx playwright test tests/visual/a11y.spec.ts` → all pass including 4 new tests.

### Step 5: Full suite

**Verify**: `npm run test:visual` → all pass.

## Test plan

Four new Playwright tests (Step 4). Existing tests that must keep passing and
cover the old behavior: `a11y.spec.ts` (Escape restores focus for planet and
SALTO, onboarding Escape), `salto.spec.ts:41` (case Escape), `cv.spec.ts:45`
(CV Escape), `navigation.spec.ts` (history back).

## Done criteria

- [ ] `src/lib/use-escape-layer.ts` exists and is used by all five components
- [ ] `grep -rn "addEventListener(\"keydown\"\|addEventListener('keydown'" src` → only in `use-escape-layer.ts`
- [ ] Typecheck, `npm run lint` exit 0
- [ ] `npm run test:visual` passes, with 4 new tests
- [ ] Only in-scope files changed
- [ ] `plans/README.md` status row updated

## STOP conditions

- Another keydown listener exists that is not about Escape (the grep in Done
  criteria finds it) — leave it and report instead of converting it.
- An existing test asserts the *old* double-close behavior.
- Escape inside the R3F canvas (`OrbitControls`) stops working as before.

## Maintenance notes

- Every new overlay must register with `useEscapeLayer` and a priority from
  `ESCAPE_LAYER`; reviewers should reject new raw `keydown` listeners for Escape.
- If a modal is ever rendered while the CV is open, give it a priority above
  `dialog`.
