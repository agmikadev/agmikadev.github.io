# Plan 012: Patch the three flagged npm advisories

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- package.json package-lock.json`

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
- **Depends on**: none (can run any time; do it on its own branch)
- **Category**: security (hygiene)
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

`npm audit --omit=dev` reports 3 advisories (1 moderate, 2 high), all with fixes
available via `npm audit fix` (no `--force`):
- `postcss <=8.5.22` (several advisories: XSS in stringify output, sourceMappingURL file read) — build-time tooling via Tailwind/Vite.
- `picomatch 4.0.0–4.0.3` (ReDoS / glob matching) — build-time tooling.
- `fflate` 0.6.x/0.8.0–0.8.2 under `three-stdlib` (infinite loop on malformed ZIP64) — bundled, but only reached when unzipping files, which this site never does.

Real risk to visitors is near zero; the point is a clean `npm audit` for anyone
reviewing the repo, and staying on patched build tools.

## Current state

Run `npm audit --omit=dev` — expect exactly these three packages. The worker
(`npm --prefix worker audit`) reports 0 vulnerabilities.

Constraint from `AGENTS.md`: **three is pinned to 0.182.0** — it must not change.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Audit | `npm audit --omit=dev` | 0 vulnerabilities after fix |
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint`, `npm run lint:css`, `npm run check:tokens` | exit 0 |
| Build | `npm run build` | exit 0 |
| Visual | `npm run test:visual` | all pass |

## Scope

**In scope**: `package-lock.json` (and `package.json` only if `npm audit fix` edits it).
**Out of scope**: any `--force` fix; upgrading `three`, `@react-three/*`, React, Vite majors.

## Git workflow

- Branch: `advisor/012-audit-fix`; commit `chore(deps): patch postcss, picomatch and fflate advisories`.

## Steps

### Step 1: Apply the non-breaking fixes
`npm audit fix` (no flags).

**Verify**: `npm audit --omit=dev` → `found 0 vulnerabilities`;
`npm ls three` → `three@0.182.0`.

### Step 2: Gates
Run typecheck, lint, lint:css, check:tokens, build, `npm run test:visual`.

**Verify**: all exit 0 / pass.

## Done criteria

- [ ] `npm audit --omit=dev` → 0 vulnerabilities
- [ ] `npm ls three` → 0.182.0
- [ ] All gates pass
- [ ] Only `package-lock.json` (± `package.json`) changed

## STOP conditions

- `npm audit fix` wants `--force` or changes a major version of any direct dependency.
- `three` version changes.
- Any gate fails after the fix.

## Maintenance notes

Consider adding `npm audit --omit=dev --audit-level=high` to CI later (deferred: it can block deploys on advisories unrelated to the site).
