# Plan 018: Run CI on pull requests, fail fast, test the production build, and keep failure traces

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- .github/workflows/ playwright.config.ts package.json tests/visual/`
> Plan 005 adds a "Typecheck worker" step to `deploy.yml` — keep it.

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
- **Risk**: MED (deploy pipeline; a mistake can block or skip deploys)
- **Depends on**: 016 (`typecheck`, `d1:seed:check`, `.nvmrc`), 017 (`npm test`); 005 (worker typecheck)
- **Category**: dx / tests
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

`.github/workflows/deploy.yml` is the only workflow:
- It triggers on `push` to `main` and manual dispatch only — **no `pull_request`**, so
  checks run after code is already on main.
- Job order is `guardrails` (Playwright, minutes) → `build` (lint, stylelint, tokens:
  seconds) → `deploy`. Cheap failures surface last; `npm ci` runs twice.
- Playwright browsers are re-downloaded every run (`npx playwright install --with-deps chromium`), and on failure no trace or report is uploaded, although `trace: "retain-on-failure"` is configured.
- Only `layout`, `a11y`, `cv` specs run (`test:visual:layout`). `navigation.spec.ts`
  (4 history tests, no screenshots) and the functional half of `salto.spec.ts`
  are skipped, although only its two `toHaveScreenshot` tests (`salto.spec.ts:139-156`,
  baselines are `*-win32.png`) are OS-sensitive.
- Tests run against `npm run dev` (`playwright.config.ts:35-39`), not the
  production build that is deployed, so build-only regressions (chunking, base path,
  lazy chunks from plan 006, env substitution) pass.
- Two motion tests use fixed sleeps (`a11y.spec.ts:137-139`, `:158-160`
  `waitForTimeout`) with `retries: 0` — flaky on slow runners.
- Node is pinned to 20 (end of life April 2026).

## Current state

- `.github/workflows/deploy.yml`: `permissions: contents read, pages write, id-token write`;
  `concurrency: group "pages", cancel-in-progress: true`; jobs `guardrails`, `build`
  (`needs: guardrails`; lint, lint:css, check:tokens, build with
  `VITE_PORTFOLIO_API_URL: ${{ vars.PORTFOLIO_API_URL }}`, configure-pages, upload-pages-artifact `./dist`),
  `deploy` (`needs: build`, environment github-pages, deploy-pages@v4). Comments are in Portuguese — keep or translate consistently.
- `playwright.config.ts`: `PORT = 4317`; `retries: 0`; `reporter: [["list"]]`;
  `use.channel: process.env.CI ? undefined : "msedge"`; `webServer.command: npm run dev -- --host 127.0.0.1 --port ${PORT} --strictPort`,
  `reuseExistingServer: !process.env.CI`.
- `package.json` scripts include `test:visual`, `test:visual:layout` (layout+a11y+cv), and after plans 016/017: `typecheck`, `test`, `d1:seed:check`; after 014: `check:techs`.
- `tests/visual/a11y.spec.ts:126-165` — reduced-motion "stops moving" and "keeps moving" tests using `page.waitForTimeout`.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Local full suite | `npm run test:visual` | all pass |
| Local CI-mode suite | `CI=1 npx playwright test --grep-invert @pixel` (PowerShell: `$env:CI=1; npx playwright test --grep-invert "@pixel"`) | all pass against the preview build |
| Workflow syntax | `npx --yes @action-validator/cli .github/workflows/ci.yml` (optional) | no errors |

## Scope

**In scope**: `.github/workflows/ci.yml` (create), `.github/workflows/deploy.yml`,
`playwright.config.ts`, `package.json` (scripts), `tests/visual/salto.spec.ts`
(tag only), `tests/visual/a11y.spec.ts` (the two motion tests only).

**Out of scope**: generating Linux pixel baselines; changing test assertions other than replacing sleeps; branch protection settings (maintainer does that in GitHub UI).

## Git workflow

- Branch: `advisor/018-ci`; commits `ci: run checks on pull requests`, `test: run e2e against the production build in CI`, `test: poll instead of sleeping in motion tests`.

## Steps

### Step 1: Tag pixel tests

In `tests/visual/salto.spec.ts`, rename the describe to
`test.describe("SALTO visual regression @pixel", ...)`.
Add script `"test:e2e:ci": "playwright test --grep-invert @pixel"`.

**Verify**: `npx playwright test --list --grep @pixel` → exactly 2 tests.

### Step 2: Preview server in CI

In `playwright.config.ts`:
```ts
retries: process.env.CI ? 1 : 0,
reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : [["list"]],
webServer: {
  command: process.env.CI
    ? `npm run build && npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`
    : `npm run dev -- --host 127.0.0.1 --port ${PORT} --strictPort`,
  url: BASE_URL,
  reuseExistingServer: !process.env.CI,
  timeout: 180_000,
},
```

**Verify**: locally with `CI=1` set, `npx playwright test tests/visual/navigation.spec.ts` → passes (uses Chromium: run `npx playwright install chromium` first if missing).

### Step 3: Replace sleeps in motion tests

`a11y.spec.ts`:
- "keeps moving": read `first`, then `await expect.poll(readTransform, { timeout: 5000 }).not.toBe(first);`
- "stops moving": wait until the planet has a transform (`await expect.poll(readTransform).not.toBe("none")`), read `first`, then assert it stays equal over a short window: `await page.waitForTimeout(500)` is acceptable **here only** because we assert absence of change; keep a single wait and document why in a comment.

**Verify**: `npx playwright test tests/visual/a11y.spec.ts --repeat-each=3` → all pass.

### Step 4: ci.yml

Create `.github/workflows/ci.yml`:
```yaml
name: CI
on:
  pull_request:
  push:
    branches: ["main"]
  workflow_call:
permissions:
  contents: read
jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version-file: ".nvmrc", cache: "npm" }
      - run: npm ci
      - run: npm --prefix worker ci
      - run: npm run lint
      - run: npm run lint:css
      - run: npm run check:tokens
      - run: npm run typecheck
      - run: npm --prefix worker run typecheck
      - run: npm run d1:seed:check
      - run: npm test
  e2e:
    needs: checks
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version-file: ".nvmrc", cache: "npm" }
      - run: npm ci
      - name: Cache Playwright browsers
        uses: actions/cache@v4
        with:
          path: ~/.cache/ms-playwright
          key: playwright-${{ runner.os }}-${{ hashFiles('package-lock.json') }}
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e:ci
        env:
          CI: "true"
      - if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: |
            playwright-report/
            test-results/
          retention-days: 7
```
Add `npm run check:techs` to `checks` if plan 014 is DONE (script exists).

### Step 5: deploy.yml uses CI

Rewrite `deploy.yml` so it no longer runs its own checks:
- `on: push: branches: ["main"]` + `workflow_dispatch`.
- First job `ci: uses: ./.github/workflows/ci.yml`.
- `build` job: `needs: ci`, Node from `.nvmrc`, `npm ci`, `npm run build` (keep the `VITE_PORTFOLIO_API_URL` env), configure-pages, upload-pages-artifact.
- `deploy` job unchanged (`needs: build`).
- Keep `permissions` and `concurrency` as they are.
Remove the old `guardrails` job and the duplicated lint steps (including the worker typecheck step plan 005 added — it now lives in `ci.yml`).

Note: with both workflows triggering on push to main, CI would run twice. Remove
`push` from `ci.yml`'s `on:` (keep `pull_request` + `workflow_call`) so main
pushes run CI once, through `deploy.yml`.

**Verify**: `grep -n "pull_request" .github/workflows/ci.yml` → 1 match;
`grep -n "uses: ./.github/workflows/ci.yml" .github/workflows/deploy.yml` → 1 match;
`grep -c "npm run lint" .github/workflows/deploy.yml` → 0.

### Step 6: Local dry run

Run the `checks` commands locally in sequence, then `CI=1 npm run test:e2e:ci`.
All must pass. (GitHub Actions itself can only be verified after the maintainer pushes the branch and opens a PR — note this in the report.)

## Done criteria

- [ ] `ci.yml` exists with `pull_request` trigger; `deploy.yml` calls it and has no duplicate checks
- [ ] Node read from `.nvmrc` in all jobs
- [ ] Pixel tests tagged `@pixel` and excluded in CI only; navigation + functional SALTO tests run in CI
- [ ] Playwright runs against the preview build when `CI` is set
- [ ] No `waitForTimeout` remains in the "keeps moving" test
- [ ] Local checks + `CI=1 npm run test:e2e:ci` pass
- [ ] `plans/README.md` status row updated

## STOP conditions

- `vite preview` serves the app differently enough that existing tests fail (e.g. base path) — report the failing tests; do not change `base` in `vite.config.ts`.
- Reusable workflow (`workflow_call`) cannot satisfy the Pages permissions — fall back to a single workflow with `if: github.event_name == 'push' && github.ref == 'refs/heads/main'` on the deploy jobs, and report.
- Do not push or open a PR to test the workflow unless the operator instructs it.

## Maintenance notes

- After this lands, the maintainer should enable branch protection on `main` requiring the `checks` and `e2e` jobs.
- Linux pixel baselines can be added later by generating them in the official Playwright Docker image and removing `--grep-invert @pixel`.
