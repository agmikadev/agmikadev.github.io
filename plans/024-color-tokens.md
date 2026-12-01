# Plan 024: Route hardcoded colours through tokens and lint for them

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git log --oneline 23309ea..HEAD`; this plan re-collects literals with grep at execution time.

> **Sequential-execution rule**: plans run in the order of `plans/README.md`.
> Changes to in-scope files made by plans listed *before* this one are expected
> and are not drift. Locate code by symbol/class names, not line numbers
> (line numbers are hints from commit `23309ea`). STOP only when the code a step
> targets is structurally different from the excerpt (renamed, removed, or
> rewritten by something other than an earlier plan). Never run remote D1
> migrations/seeds, Worker deploys, `git push` or PR creation.

## Status

- **Priority**: P3
- **Effort**: M
- **Risk**: LOW–MED (hue drift if conversions are not exact — snapshots catch it)
- **Depends on**: 021 (token pruning), 022 (belt colour location). Run before 023.
- **Category**: tech-debt
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

The README sells `src/styles/tokens.css` as the design-system source of truth,
and `npm run check:tokens` enforces it — but only for layout properties
(`scripts/check-tokens.mjs` `LAYOUT_PROPERTIES`: width/height/font-size/radius/z-index/positions).
Colours bypass it: the AI green `#a9fc03` is a literal in `BeltNetwork.tsx`
(default prop), `Planet3D.tsx` (`AI_COLOR`), `ProjectCase.css`, `BeltData.ts`,
`PlanetaryData.ts`, while `tokens.css` already has `--hud-glow: 73 98% 50%`
(the same green in HSL) and an unused `--ai-glow`. `src/lib/ui-constants.ts`
`getSkillColor` returns four raw hex values; `PlanetarySystem.tsx` has an inline
`rgba(255, 255, 255, 0.08)`; ~70 rgba/hex literals sit in component CSS
(top: `CvDocument.css` — print, partly justified — `SideStrip.css`,
`ProjectCard.css`, `PlanetarySystem.css`, `ProjectCase.css`).

## Current state

- Token convention: HSL channel triplets consumed as `hsl(var(--primary) / 60%)` (see `ProjectCase.css` kicker).
- Planet content colours (`color` in each `planets` entry) are data, not theme — leave them.
- Three.js and SVG attributes need concrete colour strings, not `var()` — read the token at runtime with
  `getComputedStyle(document.documentElement).getPropertyValue("--token")` and build `hsl(...)`.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Collect literals | `grep -rnoE "#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)" src --include=*.css --include=*.tsx --include=*.ts \| grep -v "src/styles/tokens.css"` | list |
| Gates | typecheck, lint, lint:css, check:tokens, `npm run test:visual` | pass; snapshots unchanged |

## Scope

**In scope**: `tokens.css` (new semantic tokens), component CSS literals, `BeltNetwork.tsx`, `Planet3D.tsx`, `ui-constants.ts`, `PlanetarySystem.tsx` (inline rgba), `scripts/check-tokens.mjs` (colour rule).
**Out of scope**: planet `color` data values, `CvDocument.css` (print palette — allowlist it), visual redesign.

## Git workflow

- Branch: `advisor/024-color-tokens`; commits `style: add semantic colour tokens`, `refactor: use colour tokens in components`, `chore: lint raw colours outside tokens`.

## Steps

### Step 1: Tokens
Add to `tokens.css` (HSL triplets matching existing values exactly — convert with a calculator and keep the same rounding as `--hud-glow`):
`--color-ai` (= `--hud-glow`'s value; alias it: `--color-ai: var(--hud-glow);`),
`--skill-tier-1..4` for `getSkillColor`'s four colours, and one token per
repeated rgba pattern you find (e.g. `--hairline: 0 0% 100%` used as `hsl(var(--hairline) / 8%)`).
Remove `--ai-glow` if unused after this plan.

### Step 2: Replace literals
- CSS: replace each literal with `hsl(var(--token) / <alpha>)`; identical rendering required.
- `BeltNetwork.tsx` default prop and `Planet3D.tsx` `AI_COLOR`: a small helper
  `readHslToken(name: string, alpha = 1): string` in `src/lib/` that reads the custom
  property and returns `hsla(h, s, l, a)`; fall back to the current literal if the
  property is empty (SSR/tests).
- `getSkillColor`: return `hsl(var(--skill-tier-n))` strings if the consumer is CSS/style; if consumed by canvas/SVG attributes, use the helper.
- Inline `rgba(255, 255, 255, 0.08)` in `PlanetarySystem.tsx` → `hsl(var(--hairline) / 8%)` (SVG `stroke` accepts CSS colours with `var()` when set via `style`, not attribute — move it to `style={{ stroke: ... }}` or a CSS class).

**Verify**: collect-literals grep shows only allowlisted files (`tokens.css`, `CvDocument.css`, planet data); visual suite passes with **no snapshot changes**.

### Step 3: Lint rule
Extend `scripts/check-tokens.mjs`: flag `#hex` and `rgb(a)(` literals in `src/**/*.css` outside `tokens.css`, `globals.css` and `CvDocument.css`. Print file:line like the existing checks.
**Verify**: `npm run check:tokens` exit 0; add a temporary `color: #fff;` to a component CSS → exit 1; revert.

## Done criteria

- [ ] No raw colours outside the allowlist
- [ ] `check:tokens` flags new raw colours
- [ ] All gates pass, zero snapshot updates
- [ ] `plans/README.md` status row updated

## STOP conditions

- Any snapshot differs (colour conversion not exact) after one correction attempt.
- A literal is used where `var()` cannot resolve and the helper approach does not fit — list it.

## Maintenance notes

- New colours: add a token first; the linter enforces it.

## Execution record (reconciled 2026-12-01)

Source: `plans/EXECUTION-NOTES.md`. Verified against HEAD `b98be8c`.

- **Plan error — wrong colour equivalence:** this plan said `--hud-glow: 73 98% 50%` is the same green as `#a9fc03`. It is not: `#a9fc03` = `hsl(80 98% 50%)`; `--hud-glow` renders `#c6fc03`. Aliasing would have shifted every AI accent. `--color-ai` is defined as `80 98% 50%`. **Lesson:** colour-equivalence claims in plans must be computed, not eyeballed. (Note 16)
- The two `#a9fc03` TS fallbacks (`BeltNetwork` default prop, `Planet3D` `AI_COLOR_FALLBACK`) are intentional, per Step 2. Surface triplets rounded to whole percentages; snapshots unchanged. (Notes 17–18)
- **Process:** this plan's changes were left uncommitted by its run, with five raw literals still in `ProjectCard.css`; they were converted and committed (`52d5b3c`) at the start of plan 011. (Note 19)
