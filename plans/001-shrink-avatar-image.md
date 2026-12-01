# Plan 001: Serve a ~50 KB avatar instead of a 2 MB PNG

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- public/angelo.png src/components/SideStrip/SubComponents/AstronautHeader.tsx src/components/Cv/data/profile.ts`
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
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: perf
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

`public/angelo.png` is **2.0 MB** (1402×1122 RGB PNG). It is imported by the
console sidebar avatar, which renders at only ~56 px (`--sidebar-avatar-size:
clamp(3rem, 4vw, 3.5rem)`), so every visitor downloads 2 MB on first paint —
more than the entire 1.3 MB JS bundle. The printable CV also uses it at
30 mm × 36 mm (≈ 354×425 px at 300 dpi). One ~480 px-wide WebP covers both uses
at roughly 2–3 % of the size. This is the single cheapest load-time win on the
site, which matters for recruiters opening the link on a phone.

## Current state

- `public/angelo.png` — 2.0 MB, 1402×1122, landscape crop of the portrait.
- `src/components/SideStrip/SubComponents/AstronautHeader.tsx:3`:
  ```tsx
  import avatarImg from '/angelo.png';
  ...
  <img src={avatarImg} alt="Mikael Angelo" className="avatar-image" />
  ```
- `src/components/Cv/data/profile.ts:76`:
  ```ts
  photo: "/angelo.png",
  ```
  rendered in `src/components/Cv/CvDocument.tsx:34-38` as
  `<img className="cv-photo" src={profile.photo} ... />`, styled in
  `src/components/Cv/CvDocument.css:47-55` with `object-fit: cover;
  object-position: top center` (so the crop is taken from the top).
- Other project images already use WebP in `public/projects/*.webp` (28–80 KB
  each) — match that convention.
- `ffmpeg` is installed on the maintainer machine (`ffmpeg -version`).

## Commands you will need

| Purpose | Command | Expected on success |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint` | exit 0 |
| Token check | `npm run check:tokens` | exit 0 |
| Layout + CV tests | `npm run test:visual:layout` | all pass |
| Size check | `du -h public/angelo.webp` | ≤ 80K |

## Scope

**In scope**:
- `public/angelo.webp` (create)
- `public/angelo.png` (delete, only after Step 3 passes)
- `src/components/SideStrip/SubComponents/AstronautHeader.tsx`
- `src/components/Cv/data/profile.ts` (the `photo` field only)

**Out of scope**:
- CSS for `.avatar-image` / `.cv-photo` — dimensions are already correct.
- `public/projects/*` — already optimized.
- Any other content in `profile.ts`.

## Git workflow

- Branch: `advisor/001-shrink-avatar`
- One commit, conventional style matching `git log` (e.g. `perf: serve a compressed avatar`).
  End the message with the repo's co-author line if your operator requires one.
- Do NOT push or open a PR unless instructed.

## Steps

### Step 1: Generate the WebP

From the repo root:

```bash
ffmpeg -y -i public/angelo.png -vf "scale=480:-2" -c:v libwebp -quality 82 public/angelo.webp
```

(Aspect ratio is preserved; `-2` keeps the height even.)

**Verify**: `du -h public/angelo.webp` → ≤ 80K. `ffprobe -v error -show_entries stream=width,height -of csv=p=0 public/angelo.webp` → `480,384` (or 480 by an even height near 384).

### Step 2: Point both consumers at the WebP

- `AstronautHeader.tsx:3`: change `'/angelo.png'` → `'/angelo.webp'`.
  Also add `width="56" height="56" decoding="async"` to the `<img>` so the
  browser can reserve space (CSS still controls the rendered size).
- `profile.ts:76`: change `"/angelo.png"` → `"/angelo.webp"`.

**Verify**: `grep -rn "angelo.png" src tests index.html` → no matches.
`npx tsc --noEmit -p tsconfig.app.json` → exit 0. `npm run lint` → exit 0.

### Step 3: Run the CV and layout tests

**Verify**: `npm run test:visual:layout` → all pass. The CV test
(`tests/visual/cv.spec.ts`) opens the CV dialog and checks it renders; a
broken photo path would not fail it, so also run:
`grep -n "angelo.webp" src/components/Cv/data/profile.ts` → 1 match.

### Step 4: Delete the PNG

`git rm public/angelo.png`

**Verify**: `ls public/angelo.*` → only `public/angelo.webp`.
`npx tsc --noEmit -p tsconfig.app.json` → exit 0 (the Vite asset import resolves).

## Test plan

No new tests — this is an asset swap. The existing CV and layout specs cover
that both screens still render.

## Done criteria

- [ ] `public/angelo.webp` exists and is ≤ 80 KB
- [ ] `public/angelo.png` is deleted
- [ ] `grep -rn "angelo.png" src tests index.html` → no matches
- [ ] `npx tsc --noEmit -p tsconfig.app.json`, `npm run lint`, `npm run check:tokens` exit 0
- [ ] `npm run test:visual:layout` passes
- [ ] Only in-scope files changed (`git status`)
- [ ] `plans/README.md` status row updated

## STOP conditions

- `ffmpeg` is not available or lacks `libwebp` → stop and report (do not add an npm image dependency).
- Any file outside the in-scope list references `angelo.png` (e.g. `index.html` og:image) → stop and report so the advisor can widen scope.
- The CV test fails after the swap.

## Maintenance notes

- If a new portrait is added later, export it as WebP ≤ 480 px wide; the CV
  print size needs ~354×425 px, the sidebar only 112 px at DPR 2.
- Plan 006 (recruiter-first landing) may reuse this avatar; it should import
  `/angelo.webp`.

## Execution record (reconciled 2026-12-01)

Source: `plans/EXECUTION-NOTES.md`. Verified against HEAD `b98be8c`.

- **Plan error (no code impact):** the maintenance note says "Plan 006 (recruiter-first landing)"; the recruiter-first landing is **plan 008**. Plan 006 is lazy-loading. (Note 4)
