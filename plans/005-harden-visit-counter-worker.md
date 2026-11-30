# Plan 005: Rate-limit the visit counter, make its read O(1), and typecheck the Worker in CI

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- worker/src worker/migrations worker/wrangler.toml .github/workflows/deploy.yml`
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
- **Risk**: MED (production API; remote migration/deploy is done by the maintainer, not you)
- **Depends on**: none
- **Category**: security + perf
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

`POST /v1/visits` on the public Worker is unauthenticated and unthrottled:

- Anyone can loop `curl -X POST .../v1/visits` (CORS does not stop non-browser
  clients) to **inflate the visible visit counter** shown in the portfolio
  sidebar — a credibility problem on a portfolio — and to **grow the D1
  `visits` table without bound** (each row stores path, referrer, country and a
  300-char user agent), which costs D1 storage/row-write quota.
- Every POST and every `GET /v1/stats` runs `SELECT COUNT(*) FROM visits`, a
  full scan whose cost grows with every visit.
- `request.json()` reads an unbounded body.
- `GET /v1/missions/<id>` calls `decodeURIComponent` on the path; a malformed
  escape (e.g. `/v1/missions/%E0%A4%A`) throws `URIError`, caught by the global
  handler → **500** instead of 400.
- `npm --prefix worker run typecheck` exists but CI never runs it, so a broken
  Worker can merge.

## Current state

`worker/src/index.ts` (302 lines):
- `:166-209` `handleVisits`: checks `Content-Type` includes `application/json`,
  parses body with `await request.json().catch(() => null)`, honeypot field,
  truncates `path` (200), `referrer` (500), `user_agent` (300), reads
  `request.cf?.country`, then:
  ```ts
  await env.DB.prepare("INSERT INTO visits (path, referrer, country, user_agent) VALUES (?, ?, ?, ?)")
    .bind(path, referrer, country, userAgent).run();
  const total = await env.DB.prepare("SELECT COUNT(*) AS total FROM visits").first<{ total: number }>();
  return json(request, env, { total: total?.total ?? null }, 201, { "Cache-Control": "no-store" });
  ```
- `:211-226` `handleStats`: `COUNT(*)` on `visits` and `missions`, cached 30 s.
- `:274-286` mission-by-id route: `const id = decodeURIComponent(missionMatch[1]);`
- `:52-66` `corsHeaders` — echoes `Origin` only if it is in `ALLOWED_ORIGINS`.
- `Env` interface at `:1-4`: `{ DB: D1Database; ALLOWED_ORIGINS?: string }`.

`worker/migrations/0001_init.sql` — `visits(id INTEGER PK AUTOINCREMENT, path, referrer, country, user_agent, created_at)` plus `idx_visits_created`.
`worker/migrations/0002_perspectives.sql` exists; the next file is `0003_*.sql`.

`worker/wrangler.toml` — binding `DB`, `[vars] ALLOWED_ORIGINS`, observability on.
`worker/package.json` scripts: `typecheck` (`tsc --noEmit`), `db:migrate:local`,
`db:migrate:remote`, `dev` (`wrangler dev`), `deploy`.

Frontend contract (must not change): `src/lib/portfolio-api.ts` POSTs
`{ path, referrer }` with `Content-Type: application/json` and reads
`{ total: number | null }`; `GET /v1/stats` is read as `{ visits: number }`.

`.github/workflows/deploy.yml` — jobs `guardrails` (Playwright layout) →
`build` (lint, lint:css, check:tokens, build) → `deploy`. Node 20, `npm ci`.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Worker deps | `npm --prefix worker ci` | exit 0 |
| Worker typecheck | `npm --prefix worker run typecheck` | exit 0 |
| Local migrate | `npm --prefix worker run db:migrate:local` | applies 0003 |
| Local dev | `npm --prefix worker run dev` (run in background) | listens on `http://127.0.0.1:8787` |

## Scope

**In scope**:
- `worker/src/index.ts`
- `worker/migrations/0003_visit_counter.sql` (create)
- `worker/wrangler.toml` (add a rate-limit binding)
- `worker/README.md` (document the deploy order)
- `.github/workflows/deploy.yml` (add a Worker typecheck step)

**Out of scope**:
- **Running `db:migrate:remote`, `db:seed:remote` or `deploy`** — these change
  production; the maintainer runs them. Document the order instead.
- Mission endpoints' response shapes; frontend files.
- `worker/seed.sql` (generated).

## Git workflow

- Branch: `advisor/005-harden-visits`
- Commits e.g. `fix(worker): rate-limit visit writes and keep an O(1) counter`,
  `ci: typecheck the worker`.
- Do NOT push or open a PR unless instructed.

## Steps

### Step 1: Add a counter table migration

Create `worker/migrations/0003_visit_counter.sql`:
```sql
CREATE TABLE IF NOT EXISTS visit_counter (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  total INTEGER NOT NULL DEFAULT 0
);
INSERT OR IGNORE INTO visit_counter (id, total)
SELECT 1, COUNT(*) FROM visits;
```

**Verify**: `npm --prefix worker run db:migrate:local` → reports `0003_visit_counter.sql` applied.

### Step 2: Add a rate-limit binding

Cloudflare Workers has a built-in Rate Limiting binding. Append to
`worker/wrangler.toml`:
```toml
[[ratelimits]]
name = "VISITS_LIMITER"
namespace_id = "1001"
simple = { limit = 5, period = 60 }
```
Add to `Env`: `VISITS_LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };`
(optional so local/dev without the binding still works).

**Verify**: `npm --prefix worker run typecheck` → exit 0. If wrangler rejects the
`[[ratelimits]]` block on `wrangler dev`, see STOP conditions.

### Step 3: Rewrite `handleVisits`

Order of checks:
1. Reject bodies over 2 KB: if `Number(request.headers.get("Content-Length") ?? 0) > 2048` → 413.
   Then read `await request.text()`; if `text.length > 2048` → 413; `JSON.parse` in try/catch → 400 on failure.
2. Require an allowed browser origin for writes: if `Origin` header is missing
   or not in `allowedOrigins(env)` → **403** `{ error: "Origin not allowed" }`.
   (Not a security boundary against curl, but blocks other sites from scripting
   the counter.)
3. Keep the honeypot.
4. Rate limit: `const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";`
   `if (env.VISITS_LIMITER) { const { success } = await env.VISITS_LIMITER.limit({ key: ip }); if (!success) return current total with status 429 }`.
   For 429, return `{ total }` read from `visit_counter` so the UI still shows a number.
   **Never store or log the IP.**
5. Insert the raw row (unchanged) and increment the counter in one batch:
   ```ts
   const [, counter] = await env.DB.batch([
     env.DB.prepare("INSERT INTO visits (path, referrer, country, user_agent) VALUES (?, ?, ?, ?)").bind(...),
     env.DB.prepare("UPDATE visit_counter SET total = total + 1 WHERE id = 1 RETURNING total"),
   ]);
   const total = (counter.results?.[0] as { total?: number } | undefined)?.total ?? null;
   ```
6. Response unchanged: `{ total }`, 201, `Cache-Control: no-store`.

**Verify**: typecheck exit 0.

### Step 4: O(1) stats and safe id decoding

- `handleStats`: read visits from `SELECT total FROM visit_counter WHERE id = 1`
  (default 0). Keep `missions` count as is (small table).
- Mission-by-id: wrap `decodeURIComponent` in try/catch → `json(..., { error: "Invalid id" }, 400)`.

**Verify**: typecheck exit 0.

### Step 5: Exercise locally

Start `npm --prefix worker run dev` in the background, then:
```bash
curl -s -o /dev/null -w "%{http_code}\n" -X POST http://127.0.0.1:8787/v1/visits -H "Content-Type: application/json" -H "Origin: http://localhost:5173" -d '{"path":"/"}'
```
→ `201`. Same without `Origin` → `403`. With a 3 KB body → `413`.
`curl -s http://127.0.0.1:8787/v1/stats` → JSON with `visits` equal to the last `total`.
`curl -s -o /dev/null -w "%{http_code}\n" "http://127.0.0.1:8787/v1/missions/%E0%A4%A"` → `400`.
Repeat the valid POST 7 times quickly → at least one `429` (if the local
simulator supports the binding; if every call is 201, note it in the report —
not a failure).

Stop the dev server afterwards.

### Step 6: CI typecheck

In `.github/workflows/deploy.yml` `build` job, after "Install dependencies",
add:
```yaml
      - name: Install worker dependencies
        run: npm --prefix worker ci

      - name: Typecheck worker
        run: npm --prefix worker run typecheck
```

**Verify**: `npx --yes yaml-lint .github/workflows/deploy.yml` is optional; at
minimum `node -e "require('fs').readFileSync('.github/workflows/deploy.yml','utf8')"` and visually
confirm indentation matches neighbouring steps (2-space, under `steps:`).

### Step 7: Document the deploy order

In `worker/README.md` add a short "Deploying the visit counter change" section:
1. `npm --prefix worker run db:migrate:remote` (creates `visit_counter`, seeded from existing rows)
2. `npm --prefix worker run deploy`
Note that deploying code before the migration would make `/v1/visits` fail (500)
until the migration runs.

## Test plan

No Worker test harness exists; verification is the local curl script in Step 5
(record outputs in the report). Frontend Playwright tests block the API and are
unaffected.

## Done criteria

- [ ] `npm --prefix worker run typecheck` exits 0
- [ ] `grep -n "COUNT(\*) AS total FROM visits" worker/src/index.ts` → no matches
- [ ] `worker/migrations/0003_visit_counter.sql` exists and applies locally
- [ ] Step 5 curl results: 201 / 403 / 413 / 400 as specified
- [ ] `deploy.yml` contains a "Typecheck worker" step
- [ ] No remote migration or deploy was run
- [ ] `plans/README.md` status row updated

## STOP conditions

- `wrangler dev` errors on the `[[ratelimits]]` block (older wrangler) — report
  the exact error; do not upgrade wrangler.
- `env.DB.batch` with `RETURNING` is rejected locally — report; do not fall back to `COUNT(*)`.
- You find any secret/token in `worker/` — report its file:line and type only; never copy the value.

## Maintenance notes

- The visible counter now counts accepted writes, so it no longer equals
  `COUNT(*) FROM visits` exactly if rows are ever pruned — that is the point.
- If raw `visits` rows are not used for analytics, a follow-up could prune rows
  older than 90 days with a Cron Trigger (deferred: needs the maintainer to want it).
- Rate limit values (5/min per IP) are a guess; adjust in `wrangler.toml`.
