# Plan 007: Give every case an impact line, decisions & trade-offs, and an architecture flow

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- src/components/Planetary/data/MissionData.ts src/components/Planetary/data/BeltData.ts src/components/Projects/ src/lib/mission-guards.ts src/lib/portfolio-api.ts scripts/generate-d1-seed.ts worker/src/index.ts worker/migrations/`
> Expected changes from earlier plans: 004 creates `src/lib/mission-guards.ts`
> and rewrites the loaders in `src/lib/portfolio-api.ts`; 005 rewrites
> `handleVisits`/`handleStats` in `worker/src/index.ts` and adds
> `worker/migrations/0003_*.sql`; 003 changes Escape handling in
> `src/components/Projects/ProjectCollection.tsx`. Anchor on symbols
> (`DATA_VERSION`, `MissionRow`, `parseMission`, `.project-case__*` classes).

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
- **Risk**: LOW–MED
- **Depends on**: 004 (normalizer must learn the new fields), 005 (migration numbering: this plan adds `0004`)
- **Category**: direction (presentation)
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

The portfolio is aimed at senior reviewers and big-tech hiring managers.
Advice from portfolio and hiring guides is consistent: each project should read
as a short case study with **a one-line impact statement at the top**, the
**decisions and trade-offs** behind it, and **one architecture view**. When a
candidate cannot point to big-company scale, the way they reason about
decisions is the strongest signal they have.

Today a case (`ProjectCase.tsx`) shows only "O QUE FOI FEITO" (bullets),
"DESAFIO", "IMPACTO" (prose, no numbers) and "AI WORKFLOW". There is nowhere to
put a decision, a trade-off or a system diagram, and the card has no headline
proof line.

This plan adds four **optional** fields, renders them, carries them through D1,
and fills them for the four featured projects with **draft** content that the
maintainer must confirm.

## Current state

- `src/components/Planetary/data/MissionData.ts:6-22` — `MissionType`
  (`id, title, year, role, summary, planetIds, highlights, challenges, impact,
  aiWorkflow?, technologies, external_links?, imageUrl?, featured?, perspectives?`).
  Featured missions: `smartkitchen-01` (:26), `hellz-dashboard-01` (:67),
  `footscout-01` (:110), `uimaga-01` (:148).
- `src/components/Planetary/data/BeltData.ts:27-41` — `BeltMissionReport` (same minus `planetIds`).
- `src/components/Projects/types.ts` — `type ProjectData = MissionType | BeltMissionReport`.
- `src/components/Projects/ProjectCase.tsx` — full-area case. Headline at
  `:121-127` (kicker = role, `<h2>` title, summary). Image at `:129-138`. Grid
  of sections at `:140-168`, each:
  ```tsx
  <section className="project-case__section">
    <h3 className="project-case__label">DESAFIO</h3>
    <p className="project-case__text">{challenges}</p>
  </section>
  ```
  Stack section after the grid (`:170-173`).
- `src/components/Projects/ProjectCard.tsx:86-98` — header + `project-card__summary`.
- `src/components/Projects/ProjectCase.css`, `ProjectCard.css` — BEM styles;
  all sizes come from CSS custom properties in `src/styles/tokens.css`.
  `npm run check:tokens` **fails on raw px/rem layout values** in component CSS —
  reuse existing tokens (look at how `.project-case__section` and
  `.project-case__label` are styled and copy their token usage).
- D1 path: `scripts/generate-d1-seed.ts` builds `INSERT OR REPLACE INTO missions (...)`
  rows from `MISSION_ARCHIVE` and belt reports, writing `worker/seed.sql`.
  `worker/src/index.ts` `MissionRow` (:6-24) and `parseMission` (:109-128) map
  columns to the API shape. JSON columns are parsed with `parseJsonObject` /
  `parseJsonArray`. Migrations live in `worker/migrations/` (`0001_init.sql`,
  `0002_perspectives.sql` = `ALTER TABLE missions ADD COLUMN perspectives TEXT NOT NULL DEFAULT '{}';`,
  `0003_visit_counter.sql` from plan 005).
- `src/lib/portfolio-api.ts` — `DATA_VERSION = "2026-11-08-perspectives"` is
  a cache-bust key; bump it whenever the seed shape changes.
- `src/lib/mission-guards.ts` (from plan 004) — `normalizeMission` drops any
  field it does not explicitly copy.
- Class/state conventions (from `AGENTS.md`): `project-case__*`,
  `project-card__*` BEM; no modifier classes for state; external links use
  `ExternalLinkIcon` and an `aria-label` ending in "(abre em nova aba)".

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint` and `npm run lint:css` | exit 0 |
| Tokens | `npm run check:tokens` | exit 0 |
| Seed | `npm run d1:seed:generate` | prints "Generated N planet missions..." |
| Worker typecheck | `npm --prefix worker run typecheck` | exit 0 |
| Visual | `npm run test:visual` | all pass (update **only** SALTO snapshots if Step 6 says so) |

## Scope

**In scope**:
- `src/components/Planetary/data/MissionData.ts` (type + content for 4 featured missions)
- `src/components/Planetary/data/BeltData.ts` (type only)
- `src/components/Projects/ProjectCase.tsx`, `ProjectCase.css`
- `src/components/Projects/ProjectCard.tsx`, `ProjectCard.css`
- `src/lib/mission-guards.ts`, `src/lib/portfolio-api.ts` (`DATA_VERSION` only)
- `scripts/generate-d1-seed.ts`, `worker/seed.sql` (regenerated)
- `worker/src/index.ts`, `worker/migrations/0004_case_extras.sql` (create)
- `tests/visual/salto.spec.ts` (new assertions), snapshots if required

**Out of scope**:
- `perspectives.ts` — the new fields are project-level, not per planet.
- `ProjectRow.tsx` (list view) — keep compact.
- The CV (`src/components/Cv/*`).
- Running remote D1 migrations/seeds or deploying the Worker (maintainer does it).

## Git workflow

- Branch: `advisor/007-case-schema`
- Commits: `feat: add impact, decisions and architecture to cases`,
  `data: draft case extras for featured projects`.
- Do NOT push or open a PR unless instructed.

## Steps

### Step 1: Extend the types

Add to both `MissionType` and `BeltMissionReport`:
```ts
/** One number-led line shown above the summary, e.g. "Used by 160 players". */
impactMetric?: string;
/** Key decisions: what was chosen, why, and what it cost. */
decisions?: { decision: string; why: string; tradeoff: string }[];
/** Left-to-right request/data flow, e.g. ["Next.js", "Hono Worker", "D1"]. */
architecture?: string[];
/** Deep links to code worth reading (a file, a migration, a test). */
codeLinks?: { label: string; url: string }[];
```

**Verify**: typecheck exit 0.

### Step 2: Normalize the new fields

In `src/lib/mission-guards.ts` `normalizeMission` / `normalizeBeltMission`:
- `impactMetric`: string or undefined.
- `decisions`: array of objects whose three keys are non-empty strings; else drop item; empty → undefined.
- `architecture`: string items only; fewer than 2 → undefined.
- `codeLinks`: keep only `{label, url}` items whose `url` starts with `https://` or `http://` (no `mailto:` — unlike `external_links`).

**Verify**: typecheck exit 0.

### Step 3: Render in the case

In `ProjectCase.tsx`:
- Directly under the `<h2>` title (before the summary), when `mission.impactMetric`:
  `<p className="project-case__impact-metric">{mission.impactMetric}</p>`.
- After the image and before the grid, when `mission.architecture`:
  ```tsx
  <section className="project-case__section project-case__architecture" aria-label="Arquitetura">
    <h3 className="project-case__label">ARQUITETURA</h3>
    <ol className="project-case__flow">
      {mission.architecture.map((node) => <li key={node} className="project-case__flow-node">{node}</li>)}
    </ol>
  </section>
  ```
  Render arrows between nodes with CSS (`.project-case__flow-node + .project-case__flow-node::before { content: "→"; }`), not extra DOM.
- Inside the grid, after the "IMPACTO" section and before the `aiWorkflow` block, when `mission.decisions`:
  ```tsx
  <section className="project-case__section project-case__decisions">
    <h3 className="project-case__label">DECISÕES & TRADE-OFFS</h3>
    <dl className="project-case__decision-list">
      {mission.decisions.map((d) => (
        <div key={d.decision} className="project-case__decision">
          <dt>{d.decision}</dt>
          <dd><strong>Por quê:</strong> {d.why}</dd>
          <dd><strong>Custo:</strong> {d.tradeoff}</dd>
        </div>
      ))}
    </dl>
  </section>
  ```
- In the top bar links, after `external_links`, render `codeLinks` the same way
  (same classes, `ExternalLinkIcon`, `aria-label={`${link.label} (abre em nova aba)`}`).

CSS in `ProjectCase.css` (exact values):
- `.project-case__impact-metric { font-family: var(--font-mono); font-size: var(--text-lg); color: hsl(var(--primary) / 60%); margin: 0; }`
  (the kicker uses `hsl(var(--primary) / 60%)`; the summary uses `--text-base`).
- `.project-case__flow { display: flex; flex-wrap: wrap; gap: var(--space-2); list-style: none; padding: 0; margin: 0; }`
- `.project-case__flow-node` — copy the declarations of `.project-case__tag`.
- `.project-case__decision dt` — reuse `.project-case__text` declarations with `font-weight: 700`; `dd` — reuse `.project-case__text`, `margin: 0`.
`check:tokens` only checks the properties in `scripts/check-tokens.mjs`
(`width`, `height`, `font-size`, `border-radius`, `z-index`, positions…), not
`gap`/`padding`/`margin` — use `var(--space-*)` for those anyway.

**Verify**: typecheck, `npm run lint`, `npm run lint:css`, `npm run check:tokens` exit 0.

### Step 4: Render the impact line on the card

In `ProjectCard.tsx`, between the header and `project-card__summary`, when
`mission.impactMetric`: `<p className="project-card__impact-metric">{mission.impactMetric}</p>`.
Style in `ProjectCard.css`:
`.project-card__impact-metric { font-family: var(--font-mono); font-size: var(--text-micro); color: hsl(var(--primary) / 60%); margin: 0; }`.
Show it in the `compact` variant too.

**Verify**: same four commands exit 0.

### Step 5: Carry the fields through D1

- Create `worker/migrations/0004_case_extras.sql`:
  `ALTER TABLE missions ADD COLUMN extras TEXT NOT NULL DEFAULT '{}';`
  (one JSON column so future case fields — and translations in plan 011 — need no new migration).
- `worker/src/index.ts`: add `extras: string` to `MissionRow`. In `parseMission`,
  add `const extras = parseJsonObject<Record<string, unknown>>(row.extras) ?? {};`
  at the top and add four keys to the object literal it already returns —
  `impactMetric: extras.impactMetric, decisions: extras.decisions, architecture: extras.architecture, codeLinks: extras.codeLinks` —
  without restructuring the rest. (The frontend normalizer validates them.)
- `scripts/generate-d1-seed.ts` `missionRow`: add `extras` to the column list
  and `${sqlJson({ impactMetric, decisions, architecture, codeLinks })}` to the
  values (omit undefined keys).
- Run `npm run d1:seed:generate`; bump `DATA_VERSION` in `portfolio-api.ts` to
  `"2026-11-30-case-extras"`.
- Apply locally: `npm --prefix worker run db:migrate:local` then `npm --prefix worker run db:seed:local`.

**Verify**: `npm --prefix worker run typecheck` exit 0;
`grep -c "extras" worker/seed.sql` ≥ 1; local migrate/seed exit 0.

### Step 6: Draft content for the four featured projects

Add these fields to the missions in `MissionData.ts`. **Every value below is a
draft derived from the existing highlights/impact text; do not invent new
numbers.** Copy exactly; the maintainer will edit.

`smartkitchen-01`:
```ts
impactMetric: "9 áreas funcionais · 4 perfis de acesso · em produção com dados reais",
architecture: ["Next.js (Vercel)", "Better Auth", "Hono Worker + Zod", "Cloudflare D1"],
decisions: [
  { decision: "API própria em Cloudflare Worker + D1 com contratos Zod compartilhados",
    why: "Um único contrato tipado entre front e back, validado nos dois lados.",
    tradeoff: "Mais infraestrutura para manter do que um BaaS pronto." },
  { decision: "Aprovação em 24h para ações destrutivas, com cron de reversão",
    why: "Erros de estoque custam caro em cozinha industrial; nada some sem revisão.",
    tradeoff: "Estado pendente extra no modelo e um job agendado para operar." },
],
```
`hellz-dashboard-01`:
```ts
impactMetric: "Em uso pela guilda: 160 jogadores ranqueados por classe e função",
architecture: ["PWA React + Tesseract.js", "Supabase Auth", "Postgres (RLS + RPCs)", "Vercel"],
decisions: [
  { decision: "Pontos, OVR e rankings calculados dentro do Postgres",
    why: "O cliente não é confiável; o rank precisa ser igual para todos.",
    tradeoff: "Lógica em SQL é mais difícil de testar — mitigado com harness de regressão." },
  { decision: "OCR com correção manual obrigatória antes de salvar",
    why: "Screenshots variam muito; um número errado distorce o ranking inteiro.",
    tradeoff: "Mais um passo para o jogador ao enviar dados." },
  { decision: "Dados append-only com auditoria para oficiais",
    why: "Histórico completo para resolver disputas de ranking.",
    tradeoff: "Consultas precisam selecionar o registro mais recente." },
],
```
`footscout-01`:
```ts
impactMetric: "v1.0 + v1.1 em produção · fluxo observação → score → decisão completo",
architecture: ["React Router 7 (SSR)", "Zod + React Hook Form", "Turso / libSQL", "Vercel"],
decisions: [
  { decision: "Pesos do score na URL",
    why: "Comparações reproduzíveis e compartilháveis entre scouts.",
    tradeoff: "URLs longas e parâmetros que precisam de validação." },
  { decision: "Breakdown transparente do score por atributo",
    why: "Cada mudança de peso precisa ser explicável para a comissão técnica.",
    tradeoff: "Interface mais densa do que um número único." },
],
```
`uimaga-01`:
```ts
impactMetric: "766 linhas de tokens · nenhum valor hardcoded nos componentes",
architecture: ["Tokens CSS + TS", "Primitives", "Atoms", "Organisms", "Docs interativas"],
decisions: [
  { decision: "Componentes consomem exclusivamente tokens",
    why: "Trocar um token atualiza o sistema inteiro, incluindo tema claro/escuro.",
    tradeoff: "Todo componente novo exige criar ou reutilizar um token antes do pixel." },
],
```
Do not add any `codeLinks` values; the maintainer adds specific file links later.

Then re-run `npm run d1:seed:generate`.

**Verify**: typecheck exit 0; `grep -c "impactMetric" src/components/Planetary/data/MissionData.ts` → `5` (1 type + 4 missions);
`grep -o "impactMetric" worker/seed.sql | wc -l` → `4`.

### Step 7: Tests

In `tests/visual/salto.spec.ts`, add a test modelled on the existing case test
(`describe("SALTO case view")`, which uses `bootstrap` + `openSalto` and clicks
`.project-card__expand` `.first()`). Open the Hellz case specifically with
`page.locator('[data-case-trigger="hellz-dashboard-01"]').click()` (the attribute
is on the expand button in `ProjectCard.tsx`) and assert visible
`.project-case__impact-metric`, `.project-case__flow-node` count ≥ 2, and the
text "DECISÕES & TRADE-OFFS".

Run `npm run test:visual`. Card layouts gain one line, so SALTO pixel snapshots
**will** differ. Only then run `npx playwright test tests/visual/salto.spec.ts --update-snapshots`,
open the updated PNGs in `tests/visual/salto.spec.ts-snapshots/`, and confirm
the diff is limited to the card grid area (taller cards reflow the grid); the
sidebar, header and toolbar must be pixel-identical. A snapshot may not change at
all if no card with an impact line is in the viewport.

**Verify**: `npm run test:visual` → all pass.

## Test plan

- New SALTO case test (Step 7).
- Plan 004's `data.spec.ts` should get one extra assertion if practical: a remote
  mission with `decisions: [{decision:"x"}]` (invalid) renders without errors.

## Done criteria

- [ ] Types, normalizer, case, card, worker, seed, migration all updated
- [ ] `npx tsc --noEmit -p tsconfig.app.json`, `npm run lint`, `npm run lint:css`, `npm run check:tokens`, `npm --prefix worker run typecheck` exit 0
- [ ] `npm run test:visual` passes; snapshot updates limited to SALTO and reviewed
- [ ] `DATA_VERSION` bumped
- [ ] Commit message or PR notes say: **"Content in Step 6 is a draft — maintainer must confirm every line before the remote D1 seed"**
- [ ] `plans/README.md` status row updated

## STOP conditions

- `src/lib/mission-guards.ts` does not exist (plan 004 not done) — stop.
- `check:tokens` fails and no existing token fits — report the needed value; do not add raw sizes.
- Snapshot diffs show changes outside the card grid area.
- You are tempted to run `db:migrate:remote` / `db:seed:remote` to "test" — never; a remote seed before migration `0004` fails on the unknown `extras` column.

## Maintenance notes

- New case fields go into `extras` (D1) + `MissionType` + `normalizeMission`
  + `parseMission` + seed generator — five places. Plan 011 (English) reuses `extras`.
- Remote deploy order for the maintainer: `db:migrate:remote` → `db:seed:remote` → `worker:deploy`.
- The draft decisions are the most valuable content on the site for a senior
  reviewer; the maintainer should rewrite them in their own words and add real
  numbers (users, test counts, latency) where they have them.
