# Plan 015: Self-host the three web fonts instead of a render-blocking Google Fonts stylesheet

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- index.html src/main.tsx package.json`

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
- **Risk**: LOW–MED (typography must look identical)
- **Depends on**: 006 (it removes the forced 1 s spinner that currently hides font loading)
- **Category**: perf (+ privacy)
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

`index.html:34` loads a **synchronous** Google Fonts stylesheet for Space
Grotesk 400/700/800, Inter 400/700 and JetBrains Mono 400/700. A cross-origin
render-blocking stylesheet delays first paint on slow connections, and
`CvPreview.tsx` waits on `document.fonts.ready` before enabling "SALVAR PDF".
Self-hosting removes the third-party request (which also sends every
visitor's IP to Google), lets Vite fingerprint and cache the files, and puts
the fonts on the same origin as the page.

## Current state

- `index.html:30-34`:
  ```html
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  ...
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700;800&family=Inter:wght@400;700&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet" />
  ```
- `src/styles/tokens.css:75-77`:
  ```css
  --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
  --font-display: 'Space Grotesk', sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
  ```
- CSS uses weights 400, 500, 600, 700, 800 and `bold` (`grep -rhn "font-weight" src --include=*.css`).
  500/600 are not loaded today (the browser synthesizes or falls back to the nearest weight);
  keep that behaviour — do **not** add 500/600 files.
- `src/main.tsx` imports `@/styles/globals.css` first.
- Portuguese text needs the `latin` and `latin-ext` subsets.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Install | `npm install @fontsource/inter @fontsource/space-grotesk @fontsource/jetbrains-mono` | exit 0 |
| Typecheck / lint | `npx tsc --noEmit -p tsconfig.app.json`, `npm run lint`, `npm run lint:css` | exit 0 |
| Build | `npm run build` | exit 0; `ls dist/assets/*.woff2` lists font files |
| Visual | `npm run test:visual` | all pass, **including SALTO pixel snapshots without updates** |

## Scope

**In scope**: `package.json`, `package-lock.json`, `index.html` (remove Google Fonts links), `src/main.tsx` (font imports).
**Out of scope**: `tokens.css` font stacks (family names stay identical), any font-weight changes.

## Git workflow

- Branch: `advisor/015-self-host-fonts`; commit `perf: self-host fonts instead of Google Fonts`.

## Steps

### Step 1: Install and import exact weights

Run the install command from the table (plain `npm install`, not `-D`: the fonts ship in the bundle, so they are runtime dependencies).
In `src/main.tsx`, before the globals import, add only the weights in use:
```ts
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/space-grotesk/800.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/700.css";
```
(These per-weight files include latin and latin-ext with `unicode-range`, so
the browser downloads only the subsets it needs.) Confirm the family names
declared in those CSS files are exactly `'Inter'`, `'Space Grotesk'`,
`'JetBrains Mono'` (open one under `node_modules/@fontsource/inter/400.css`).

**Verify**: typecheck + lint exit 0.

### Step 2: Remove Google Fonts from `index.html`

Delete the two `preconnect` links to `fonts.googleapis.com` / `fonts.gstatic.com`
and the stylesheet link. Keep the Worker preconnect.

**Verify**: `grep -n "googleapis\|gstatic" index.html` → no matches.

### Step 3: Build and compare

`npm run build` → `dist/assets/*.woff2` exist. `npm run test:visual` → all pass
**with no snapshot updates**: identical glyphs prove the same fonts render.

## Done criteria

- [ ] No Google Fonts references in `index.html`
- [ ] Seven weight imports in `src/main.tsx`
- [ ] Build emits woff2 files; visual suite passes without snapshot updates
- [ ] `plans/README.md` status row updated

## STOP conditions

- SALTO pixel snapshots differ (font metrics changed) — report the diff; do not update snapshots.
- A `@fontsource` family name differs from the token stack.

## Maintenance notes

- Adding a weight means adding one import; check bundle size in the PR.
- If plan 011 adds languages beyond pt/en, check that the needed subsets are included.

## Execution record (reconciled 2026-12-01)

Source: `plans/EXECUTION-NOTES.md`. Verified against HEAD `b98be8c`.

- **Plan error — weight 800 does not exist (deviation, accepted):** Space Grotesk ships 300–700 only; `@fontsource/space-grotesk/800.css` does not exist and fails the build. Google Fonts was already returning only 400/700 for this family, so 800 was always synthesized from 700. Shipped imports: Space Grotesk 400/700, Inter 400/700, JetBrains Mono 400/700 (six). Snapshots unchanged. **Correct instruction:** check `ls node_modules/@fontsource/<family>/` before importing a weight. (Note 10)
