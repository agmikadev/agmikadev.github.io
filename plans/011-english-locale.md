# Plan 011: Add an English version (UI, project content and CV) with a PT/EN switch

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`. This is a large plan: commit after every step.
>
> **Drift check (run first)**: `git log --oneline 23309ea..HEAD` — plans 001–010
> should all appear as done in `plans/README.md`. If 007–010 are not DONE, STOP:
> this plan translates their final content.

> **Sequential-execution rule**: plans run in the order of `plans/README.md`.
> Changes to in-scope files made by plans listed *before* this one are expected
> and are not drift. Locate code by symbol/class names, not line numbers
> (line numbers are hints from commit `23309ea`). STOP only when the code a step
> targets is structurally different from the excerpt (renamed, removed, or
> rewritten by something other than an earlier plan). Never run remote D1
> migrations/seeds, Worker deploys, `git push` or PR creation.

## Status

- **Priority**: P1 (highest impact for a US/Silicon Valley audience; scheduled last because it translates final content)
- **Effort**: L
- **Risk**: MED (touches many UI files; Portuguese tests must stay green)
- **Depends on**: 007, 008, 009, 010, 020, 021, 022, 024. After plan 022 the belt
  reports, `BeltMissionReport` and `beltDataModel.name/area/description` no longer
  exist: skip `BELT_EN`/`BELT_MODEL_EN`, translate the `"ai-belt"` perspectives via
  `PERSPECTIVES_EN`, the belt planet via `PLANETS_EN["ai-belt"]`, and keep `BELT_TOOLS_EN`.
- **Category**: direction (presentation)
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

The portfolio targets hiring at big US tech companies, but every string is in
Portuguese: `index.html` has `lang="pt-BR"`; UI labels ("VOLTAR", "PROJETOS",
"O QUE FOI FEITO", "DESAFIO", "IMPACTO"); all project content in
`MissionData.ts`, `perspectives.ts`, `BeltData.ts`, `PlanetaryData.ts`; and the
printable CV (`src/components/Cv/data/profile.ts`). A US recruiter cannot read
the cases or the CV. Portuguese must remain for Brazilian visitors and for the
existing test suite.

## Current state

- UI strings are inline JSX in these files (find them with
  `grep -rln "[ãçéíóúâêõ]" src --include=*.tsx` plus non-accented words):
  `ConsoleHeader/ConsoleHeader.tsx`, `ConsoleShell.tsx`, `Cv/CvDocument.tsx`,
  `Cv/CvDownloadButton.tsx`, `Cv/CvPreview.tsx`, `Onboarding/OnboardingOverlay.tsx`,
  `Planetary/PlanetarySystem/Dashboard/Dashboard.tsx`, `.../Dashboard/PlanetCore.tsx`,
  `Planetary/PlanetarySystem/PlanetarySystem.tsx`, `Planetary/UI/Tabs/Analytics/AnalyticsTab.tsx`,
  `Projects/ProjectCase.tsx`, `Projects/ProjectCard.tsx`, `Projects/ProjectRow.tsx`,
  `Projects/ProjectViewToggle.tsx`, `Projects/ProjectCollection.tsx`,
  `Salto/SaltoScreen.tsx`, `SideStrip/SideStrip.tsx`,
  `SideStrip/SubComponents/{AstronautHeader,FooterInfo,SidebarBrief}.tsx`, `src/lib/ui-constants.ts`.
- Content data (Portuguese): `src/components/Planetary/data/MissionData.ts`
  (`MISSION_ARCHIVE`, fields `title, role, summary, highlights, challenges,
  impact, aiWorkflow, impactMetric, decisions, architecture`),
  `perspectives.ts` (`MISSION_PERSPECTIVES[missionId][planetId]`: `role, summary,
  highlights, challenges, impact, aiWorkflow`), `BeltData.ts` (belt reports +
  tool descriptions), `PlanetaryData.ts` (planet `area`, `type`, `description`,
  capability labels), `src/components/Cv/data/profile.ts` (`cvProfile`).
- Remote content: `src/lib/portfolio-api.ts` loads missions from D1 (Portuguese);
  `src/lib/mission-guards.ts` normalizes them; `src/components/Planetary/data/hooks.ts`
  exposes `useMissions`, `useAllMissions`, `useBeltMissions`.
- Accessibility rule (from `AGENTS.md`): external links have an `aria-label`
  ending in "(abre em nova aba)" — in English use "(opens in a new tab)".
- Tests (`playwright.config.ts`) run with `locale: "pt-BR"` and assert Portuguese
  text (e.g. `cv.spec.ts` expects "Desenvolvedor Full Stack", button "Baixar CV").

## Design decisions (already made — follow them)

1. **Locale detection** order: `?lang=en|pt` URL param → `localStorage["locale:v1"]`
   → `navigator.language` starting with `"pt"` ⇒ `pt`, otherwise `en`.
   So Brazilian browsers and the test suite (pt-BR) stay Portuguese; everyone else gets English.
2. **Strings**: a typed dictionary, no i18n library. In `src/i18n/strings.ts`:
   ```ts
   const pt = { salto: { searchPlaceholder: "Buscar projeto, tecnologia ou função..." }, /* ... */ };
   type Strings = typeof pt;          // do NOT use `as const` on pt (en would fail on literal types)
   const en: Strings = { salto: { searchPlaceholder: "Search projects, tech or role..." }, /* ... */ };
   export const strings = { pt, en } satisfies Record<Locale, Strings>;
   ```
   A missing `en` key is a type error. Strings with parameters are functions:
   `openCase: (title: string) => \`Abrir case ${title}\``.
3. **Content**: English lives in static overlay files keyed by id; D1 keeps
   serving Portuguese. `localizeMission(mission, locale)` merges the overlay on top
   of whatever source loaded (D1 or static). Trade-off (accepted): English content
   updates need a frontend deploy. Overlay fields missing ⇒ Portuguese falls through.
4. **Glossary** (use consistently): ÓRBITA → ORBIT; SALTO → LEAP (hint "PROJECT INDEX");
   ← SISTEMA → ← SYSTEM; O QUE FOI FEITO → WHAT I BUILT; DESAFIO → CHALLENGE;
   IMPACTO → IMPACT; DECISÕES & TRADE-OFFS → DECISIONS & TRADE-OFFS;
   ARQUITETURA → ARCHITECTURE; STACK COMPLETA → FULL STACK USED;
   VER CASE COMPLETO → VIEW FULL CASE; CASES EM DESTAQUE → FEATURED CASES;
   BAIXAR CV → DOWNLOAD CV; DESTAQUE → FEATURED; Por quê → Why; Custo → Cost;
   "Currículo de <name>" (CV dialog/article label) → "Resume of <name>";
   tech categories: Banco de dados → Databases, Ferramentas → Tooling, IA & Dados → AI & Data.
   CLI lines (in `ConsoleShell.tsx`, the `command` constant):
   `'❯ órbita --status=online // Escolha uma área ou dê um Salto'` → `'❯ orbit --status=online // Choose an area or take a Leap'`;
   `'❯ salto --indice=projetos --status=online'` → `'❯ leap --index=projects --status=online'`;
   `` `❯ órbita --area="${area}" --status=online` `` → `` `❯ orbit --area="${area}" --status=online` `` (area localized).
   Planet codenames (AESTHETICA, INTERACTRON, …) and technology names are not translated.
5. **Switch**: a `PT | EN` toggle in the sidebar footer (`FooterInfo.tsx`), using
   the shadcn `ToggleGroup` primitive already in `src/components/ui/toggle-group.tsx`
   (see how `ProjectViewToggle.tsx` uses it — match that). It persists to `locale:v1`
   and updates `document.documentElement.lang` (`pt-BR` / `en`). `setLocale` also
   removes a `lang` query param with `history.replaceState` (keeping the current
   `history.state` object intact — the console stores navigation state there), so
   a reload after toggling keeps the chosen language.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint`, `npm run lint:css`, `npm run check:tokens` | exit 0 |
| Visual (pt) | `npm run test:visual` | all pass; snapshot updates allowed **only** in Step 5 (footer toggle) |

## Scope

**In scope**: create `src/i18n/{locale.ts,LocaleProvider.tsx,strings.ts}`,
`src/components/Planetary/data/content.en.ts`, `src/components/Cv/data/profile.en.ts`;
edit the UI files listed above (string replacement only), `hooks.ts` (apply
`localizeMission`), `CvDownloadButton.tsx`/`CvDocument.tsx` (pick profile by locale),
`FooterInfo.tsx` (toggle), `App.tsx` or `main.tsx` (provider), `index.html`
(add `<link rel="alternate" hreflang>` only), new `tests/visual/i18n.spec.ts`,
`technologies.ts` (category labels only), the six direct data importers
(`ConsoleShell.tsx`, `PlanetarySystem.tsx`, `SaltoScreen.tsx`, `Dashboard.tsx`,
`PlanetCore.tsx`, `AnalyticsTab.tsx`), `scripts/check-en-content.ts` (create),
`package.json` (`check:en` script), SALTO pixel snapshots (Step 5 only).

**Out of scope**: D1 schema/Worker; URL routing per language; translating
technology names; changing layout/CSS beyond what longer English labels strictly need.

## Git workflow

- Branch: `advisor/011-english`; one commit per step, e.g. `feat(i18n): add locale detection and provider`,
  `feat(i18n): translate console UI strings`, `content(i18n): add English project content`, `feat(i18n): English CV`.
- Do NOT push or open a PR unless instructed.

## Steps

### Step 1: Locale infrastructure

- `src/i18n/locale.ts`: `export type Locale = "pt" | "en"; export function detectLocale(): Locale` (rules in Decision 1, all storage access in try/catch like `OnboardingOverlay.tsx:9-15`).
- `src/i18n/LocaleProvider.tsx`: context `{ locale, setLocale, t }`; `setLocale` persists and sets `document.documentElement.lang`; `t` returns `strings[locale]`.
- Wrap `<ConsoleShell />` **and** the CV portal tree (the CV renders via a portal but inside the React tree, so wrapping in `App.tsx` covers it).

**Verify**: typecheck + lint exit 0; `npm run test:visual` passes.

### Step 2: UI strings

Move every user-visible string (text, `aria-label`, `title`, `placeholder`,
`alt`) from the listed files into `strings.pt` verbatim, then add `strings.en`
using the glossary. Group keys by component (`strings.pt.salto.searchPlaceholder`).
Also cover:
- the CLI `command` constant in `ConsoleShell.tsx` (tests wait for "Escolha uma área"
  in pt — keep that exact pt text); `ConsoleHeader.tsx` only holds a default prop;
- `TECH_CATEGORY_LABELS` in `src/components/Planetary/data/technologies.ts`
  (rendered in the SALTO tech sidebar) — replace the constant's use sites with
  `t.techCategories[category]`, keep the constant for pt or delete it if unused;
- `src/lib/ui-constants.ts` strings.

**Verify**: typecheck exit 0 (missing en keys fail); `npm run test:visual` passes
unchanged (pt);
`grep -rnE "VOLTAR|PROJETOS|DESAFIO|IMPACTO|BAIXAR|Buscar|SINCRONIZANDO|Escolha|Abrir|Voltar|Fechar" src/components src/lib --include=*.tsx --include=*.ts | grep -v "src/i18n/"` →
no matches except inside `/* */` or `//` comments (list any remaining in the report).

### Step 3: English content overlay

Create `src/components/Planetary/data/content.en.ts` exporting:
```ts
export const MISSIONS_EN: Record<string, Partial<Pick<MissionType,
  "title"|"role"|"summary"|"highlights"|"challenges"|"impact"|"aiWorkflow"|"impactMetric"|"decisions"|"architecture">>>;
export const PERSPECTIVES_EN: Record<string, Record<string, Partial<MissionPerspective>>>;
export const BELT_EN: Record<string, Partial<BeltMissionReport>>;
export const BELT_TOOLS_EN: Record<string, { description?: string }>;          // BeltTool.description, shown in AnalyticsTab
export const BELT_MODEL_EN: { area?: string; codename?: string; description?: string };
export const PLANETS_EN: Record<string, {
  area?: string; type?: string; description?: string;
  stats?: Record<string, string>;            // TelemetryStat.label (pt label → en label)
  capabilities?: Record<string, string>;     // any other pt labels in PlanetaryData (e.g. capability `label`s)
}>;
```
Use **relative imports only** in `content.en.ts` (no `@/`), so tsx scripts can load it.
Translate **every** mission, perspective, belt report, belt tool, planet text and
the hints in `SidebarBrief.tsx` (after plan 009 the hints still live in that file,
keyed by mission id — move them to `strings`).
Translation rules: natural US English, active voice, keep numbers and proper
nouns exactly, keep sentence count. Do not add claims.

Localization functions (same file):
- `localizeMission(m, locale)`: shallow-merge `MISSIONS_EN[m.id]` over `m`
  (arrays such as `highlights`, `decisions`, `architecture` are replaced whole),
  **and** merge `PERSPECTIVES_EN[m.id]` into `m.perspectives` per planet key, so
  existing `resolveMissionPerspective` callers (`ProjectCard`, `ProjectRow`,
  `ProjectCase`) need no change. Note `resolveMissionPerspective` falls back to the
  static pt `MISSION_PERSPECTIVES` when `m.perspectives?.[planet]` is missing — the
  merge must therefore start from `{ ...MISSION_PERSPECTIVES[m.id], ...m.perspectives }`.
- `localizePlanet(p, locale)`, `localizeBeltModel(model, locale)`.

Where to apply:
- `hooks.ts`: `useMissions`, `useAllMissions`, `useBeltMissions` map through `localizeMission` using `useLocale()`.
- New hooks in `hooks.ts`: `usePlanets()` (localized `planets`) and `useBeltModel()` (localized `beltDataModel` incl. tools).
  Switch these direct importers to them: `ConsoleShell.tsx` (`planets`, and the
  CLI uses `selectedPlanet.area` — localize it), `PlanetarySystem.tsx` (`planets`),
  `SaltoScreen.tsx` (`planets`), `Dashboard.tsx`, `PlanetCore.tsx`, `AnalyticsTab.tsx` (`beltDataModel`).
  Keep ids and non-text fields untouched; `PlanetarySystem` uses module-level
  `PHYSICAL_PLANETS` for the orbit loop — keep that for geometry and only read
  localized text (area/aria-labels) from `usePlanets()`.

**Verify**: typecheck exit 0; create `scripts/check-en-content.ts` that imports
`MISSION_ARCHIVE`, `MISSION_PERSPECTIVES`, `beltDataModel`, `planets` (relative
paths) and the `*_EN` maps, and prints every id/planet key lacking an English
`summary` (missions, perspectives, belt reports), `description` (belt tools,
planets) — or `OK`. Add script `"check:en": "tsx scripts/check-en-content.ts"`.
`npm run check:en` → `OK`.

### Step 4: English CV

Create `src/components/Cv/data/profile.en.ts` exporting `cvProfileEn: CvProfile`
(translate summary, titles, experience highlights, education degree names —
"Bacharelado em Sistemas e Mídias Digitais" → "B.Sc. in Digital Systems and Media";
`languages` are objects `{ name, level }`: translate each field separately —
`{ name: "Português", level: "Nativo" }` → `{ name: "Portuguese", level: "Native" }`,
`{ name: "Inglês", level: "Avançado (C1)" }` → `{ name: "English", level: "Advanced (C1)" }`;
dates "jan 2025"/"atual" → "Jan 2025"/"Present"). Also translate the CV
section headings inside `CvDocument.tsx` via `strings`. Keep contact data identical by
spreading `cvProfile.contact`. `CvDownloadButton`/`CvDocument` choose the profile
by locale and localize the selected missions.

**Verify**: typecheck exit 0; `npx playwright test tests/visual/cv.spec.ts` passes (pt).

### Step 5: Toggle, html lang, hreflang

- `FooterInfo.tsx`: `PT | EN` ToggleGroup (aria-label "Idioma"/"Language").
- `index.html`: keep `lang="pt-BR"` as the static default (the provider updates it
  at runtime); add `<link rel="alternate" hreflang="en" href="https://agmikadev.github.io/?lang=en" />`
  and `hreflang="pt-BR"` with `?lang=pt`, plus `hreflang="x-default"` pointing to the bare URL.

The toggle sits in the sidebar, which appears in the SALTO pixel snapshots, so
the pt snapshots **will** change: run `npx playwright test tests/visual/salto.spec.ts --update-snapshots`
and confirm the diff is limited to the footer toggle area inside `aside.console__sidebar`.

**Verify**: lint, lint:css, check:tokens exit 0; `npm run test:visual` passes.

### Step 6: English tests

Create `tests/visual/i18n.spec.ts` with `test.use({ locale: "en-US" })`, routing
the API to abort (copy from `bootstrap` in `helpers.ts` but wait for the English
CLI text instead):
1. `.console__header` contains "Choose an area"; `document.documentElement.lang === "en"`.
2. Open LEAP (`.orbit__salto`), open the Hellz case → contains "WHAT I BUILT" and an English summary.
3. CV button (`getByRole("button", { name: "Download CV" })`) opens
   `getByRole("dialog", { name: /Resume of/ })` containing "Full Stack" and "Present".
4. Toggle to PT in the footer → "O QUE FOI FEITO" visible; reload → still PT (persisted).
5. Run the layout checks for 1024 and 768 from `layout.spec.ts` under en-US (import or duplicate the overflow assertion) — English labels must not overflow.

**Verify**: `npx playwright test tests/visual/i18n.spec.ts` → all pass; `npm run test:visual` → all pass.

## Done criteria

- [ ] `strings.en` complete (typecheck enforces)
- [ ] `npm run check:en` prints OK (missions, perspectives, belt reports, belt tools, planets); CV English profile exists
- [ ] pt suite unchanged and passing; new `i18n.spec.ts` passes
- [ ] Lint, lint:css, check:tokens exit 0
- [ ] `plans/README.md` status row updated

## STOP conditions

- Any existing pt test needs its expectations changed (pixel snapshot updates in Step 5 are the only allowed change).
- English labels overflow at 768/1024 and fixing it requires changing tokens in `src/styles/tokens.css`.
- You are unsure how to translate a domain term (guild/game terms in Hellz, football scouting terms in FootScout) — list them in the report with your proposal instead of guessing silently.

## Maintenance notes

- Every new mission needs an entry in `MISSIONS_EN`; add the Step 3 check to CI later (deferred).
- English content does not come from D1; if D1 editing of English becomes important, move the overlay into the `extras` column (plan 007) as `extras.en`.
- The maintainer should proofread the English cases — they are the first thing a US reviewer reads.

## Execution record (reconciled 2026-12-01)

Source: `plans/EXECUTION-NOTES.md`. Verified against HEAD `b98be8c`.

- **Stale after plan 022 (deviation, accepted):** `useBeltModel()` / `localizeBeltModel()` cannot exist once `beltDataModel` is gone; implemented as `useBeltTools()` / `localizeBeltTools()` (localizes `BELT_TOOLS` descriptions), with the belt planet localized via `usePlanets()` and the `"ai-belt"` perspectives via `PERSPECTIVES_EN` — as this plan's dependency note anticipated. (Note 21)
- **Lint constraint not anticipated:** `eslint-plugin-react-refresh` rejects a module exporting both a component and hooks, so the context lives in `src/i18n/locale-context.ts` and `useLocale()` in `src/i18n/use-locale.ts`; `LocaleProvider.tsx` exports only the component. (Note 22)
- **Plan error:** `PlanetCore.tsx` was listed as a direct data importer; its only data import is `MISSION_ARCHIVE` for the tech filter list, and tool names arrive localized via `Dashboard`. No hook switch needed. (Note 27)
- `check:en` is stricter than specified (also requires English telemetry `stats` labels; exits 1 on any gap). The `PT | EN` switch is a Radix `ToggleGroup type="single"`, which renders `role="radiogroup"`/`role="radio"` — tests select it with `getByRole("radio", { name: "Português" })`. Only the 1440 SALTO snapshot changed (all changed pixels inside `aside.console__sidebar`). (Notes 23–25)
- **Product decision for the maintainer:** "Portal dos Egressos PPGTE-UFC" is titled "PPGTE-UFC Alumni Portal" in English. (Note 26)
- Follow-up fix shipped after the plan: `fix(i18n): keep history.state stable when the locale changes` (`e791c62`).
- **Product term changed after reconciliation (2026-12-01):** the English name for SALTO is **LEAP**, not "Jump" (`leap` is the common sci-fi term for space travel). The glossary, CLI examples, tests, README and `content.en.ts` now use LEAP; the UI, aria labels and SALTO hint are unchanged otherwise.
