# Plan 010: Rewrite the portfolio's own case as an engineering case study backed by real numbers

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- src/components/Planetary/data/MissionData.ts src/components/Planetary/data/perspectives.ts`
> Plans 007/009 add fields to `MissionData.ts` — expected. The `portfolio-01`
> entry text should still match the excerpt below; if it was rewritten, STOP.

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
- **Risk**: LOW (content only)
- **Depends on**: 002, 004, 005, 006 (the claims below must be true first), 007 (fields), 009 (tier), 014 (makes "GitHub Actions" a categorized canonical tech), 022 (moves the AI report into `portfolio-01`'s `"ai-belt"` perspective — keep that perspective intact)
- **Category**: direction (content)
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

Without big-company experience, the strongest evidence a candidate has is the
engineering rigor they can show. This repo has a lot of it: a design-token
linter that blocks raw layout values in CI, Playwright layout tests at
1440/1280/1024/768, keyboard and focus contracts, a reduced-motion mode, an
edge API with a static fallback and timeout, a CV generated from live data, and
(after plans 002–006) a render loop with no React re-renders per frame and a
code-split bundle. The portfolio's own case (`portfolio-01`) currently reads
as a feature list ("Sistema solar 3D interativo...") and its impact line is
generic. Reviewers who open the repo should find the case pointing them to
exactly these decisions.

## Current state

`src/components/Planetary/data/MissionData.ts`, entry `id: "portfolio-01"`
(around `:223-262` at plan time):
- `summary`: "Portfolio 3D que usa um sistema planetário como índice de áreas e projetos, com HUD de missões, métricas e uma camada de conteúdo em Cloudflare D1."
- `highlights`: 3D solar system with R3F; Mission Log with filters; AI belt; Worker + D1 with static fallback; GitHub Pages, DPR cap, 60fps target.
- `challenges` / `impact`: prose, no numbers.
- `external_links`: GitHub `https://github.com/agmikadev/agmikadev.github.io`, Website.
- `perspectives.ts:317` has per-planet perspectives for `portfolio-01` — leave them unchanged unless a claim there becomes false (check each against the facts table below).

Facts you may use (each must be re-verified by its command at execution time):

| Fact | Verify with |
|---|---|
| Number of Playwright tests | `npx playwright test --list \| tail -1` (31 at plan time; will grow with plans 002–009) |
| Layout widths tested | `grep -n "1440\|1280\|1024\|768" tests/visual/layout.spec.ts` |
| Token linter blocks raw layout values | `scripts/check-tokens.mjs` exists; `npm run check:tokens` exit 0 |
| CI gates before deploy | `.github/workflows/deploy.yml` steps: layout guardrails, lint, lint:css, check:tokens, worker typecheck (plan 005), build |
| API timeout + static fallback | `REQUEST_TIMEOUT_MS` in `src/lib/portfolio-api.ts` |
| Entry JS chunk size after code-split | `npm run build && ls -la dist/assets/*.js` (plan 006 target < 500 KB, baseline 1.32 MB) |
| No per-frame React renders on the orbit | `grep -n "setPixelCoords" -r src` → no matches (plan 002) |
| Visit writes rate-limited | `grep -n "VISITS_LIMITER" worker/src/index.ts` (plan 005) |

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Seed | `npm run d1:seed:generate` | exit 0 |
| Visual | `npm run test:visual` | all pass |

## Scope

**In scope**: the `portfolio-01` entry in `MissionData.ts`; `worker/seed.sql` (regenerated);
`src/lib/portfolio-api.ts` `DATA_VERSION` bump.

**Out of scope**: any code change; other missions; `perspectives.ts` (unless a claim there is now false — then fix only that sentence).

## Git workflow

- Branch: `advisor/010-portfolio-case`; commit `data: present the portfolio as an engineering case`.
- Do NOT push or open a PR unless instructed.

## Steps

### Step 1: Collect the numbers

Run every command in the facts table and write the results into your report.
If any fact is false (e.g. plan 006 not done, entry chunk still > 1 MB), drop
that claim from the content below — **never state a number you did not measure.**

### Step 2: Rewrite the entry

Replace fields of `portfolio-01` with (substitute `<N>`, `<KB>`):
```ts
role: "Engenharia Front-end & Full Stack",
summary: "Este site: um índice 3D de projetos com dois fluxos de navegação (órbita e índice expresso), conteúdo servido por uma API edge com fallback estático e um CV gerado dos mesmos dados.",
impactMetric: "<N> testes Playwright · layout validado em 4 larguras · bundle inicial de <KB> KB",
highlights: [
  "Linter de design tokens no CI: valores de layout fora de tokens.css bloqueiam o build",
  "Testes de layout (1440/1280/1024/768), teclado/foco, reduced motion e snapshots de pixel do índice",
  "Cloudflare Worker + D1 com timeout de 3,5 s e fallback para o arquivo TypeScript estático",
  "Loop orbital escrito direto no DOM via refs — zero renders React por frame",
  "Three.js carregado sob demanda: só baixa quando um planeta é aberto",
],
challenges: "Manter uma cena 3D e uma metáfora espacial sem esconder o conteúdo: recrutadores precisam chegar a um case em um clique, e o site tem que funcionar se a API cair.",
impact: "Site estático no GitHub Pages com conteúdo atualizável via D1 sem novo deploy, acessível por teclado e com movimento reduzido, protegido por gates de CI.",
architecture: ["React 19 + Vite (GitHub Pages)", "Cloudflare Worker", "D1", "Fallback estático em TypeScript"],
decisions: [
  { decision: "Conteúdo em D1 com o arquivo TypeScript como fonte de verdade e fallback",
    why: "O site nunca fica vazio: se o Worker falhar, o visitante vê o mesmo conteúdo estático.",
    tradeoff: "Duas cópias do conteúdo para manter sincronizadas (resolvido com um gerador de seed)." },
  { decision: "Testes visuais e de layout em vez de testes unitários de componente",
    why: "Os bugs reais deste projeto são de layout, foco e teclado, não de lógica pura.",
    tradeoff: "Suite mais lenta e snapshots sensíveis ao sistema operacional (pixels só localmente)." },
  { decision: "Tokens obrigatórios via linter próprio",
    why: "Consistência visual garantida pela máquina, não por revisão manual.",
    tradeoff: "Toda dimensão nova exige criar um token antes de usar." },
],
```
Keep `id`, `title`, `year`, `planetIds`, `technologies`, `external_links`,
`imageUrl`, `aiWorkflow`, `tier` as they are. Add to `technologies` only
`"Playwright"` and `"GitHub Actions"` if they are not already present (check
`src/components/Planetary/data/technologies.ts` has them as canonical names;
if not, STOP — adding canonical techs is out of scope).

Regenerate the seed and bump `DATA_VERSION`.

**Verify**: typecheck exit 0; `grep -n "<N>\|<KB>" src/components/Planetary/data/MissionData.ts` → no matches.

### Step 3: Tests

`npm run test:visual` → all pass. If SALTO snapshots change because the
portfolio card text changed, update them and inspect that only that card differs.

## Done criteria

- [ ] All numbers in the entry were measured in Step 1 (listed in the report)
- [ ] No placeholder remains
- [ ] Typecheck exit 0, `npm run test:visual` passes
- [ ] `plans/README.md` status row updated

## STOP conditions

- Plans 002/006 are not DONE and their claims cannot be made truthfully — remove those two highlights and continue only if at least three highlights remain; otherwise STOP.
- "Playwright" / "GitHub Actions" are not canonical techs.

## Maintenance notes

- Re-measure `impactMetric` numbers whenever tests or bundle change significantly; a stale number is worse than none.
- This case is the natural target for a future "engineering notes" write-up (e.g. how the token linter works).
