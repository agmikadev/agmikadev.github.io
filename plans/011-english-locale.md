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

## Status

- **Priority**: P1 (highest impact for a US/Silicon Valley audience; scheduled last because it translates final content)
- **Effort**: L
- **Risk**: MED (touches many UI files; Portuguese tests must stay green)
- **Depends on**: 007, 008, 009, 010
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
2. **Strings**: a typed dictionary, no i18n library. `src/i18n/strings.ts` exports
   `const strings = { pt: {...}, en: {...} } satisfies Record<Locale, Strings>` where
   `type Strings` is inferred from the `pt` object so a missing `en` key is a type error.
3. **Content**: English lives in static overlay files keyed by id; D1 keeps
   serving Portuguese. `localizeMission(mission, locale)` merges the overlay on top
   of whatever source loaded (D1 or static). Trade-off (accepted): English content
   updates need a frontend deploy. Overlay fields missing ⇒ Portuguese falls through.
4. **Glossary** (use consistently): ÓRBITA → ORBIT; SALTO → JUMP (hint "PROJECT INDEX");
   ← SISTEMA → ← SYSTEM; O QUE FOI FEITO → WHAT I BUILT; DESAFIO → CHALLENGE;
   IMPACTO → IMPACT; DECISÕES & TRADE-OFFS → DECISIONS & TRADE-OFFS;
   ARQUITETURA → ARCHITECTURE; STACK COMPLETA → FULL STACK USED;
   VER CASE COMPLETO → VIEW FULL CASE; CASES EM DESTAQUE → FEATURED CASES;
   BAIXAR CV → DOWNLOAD CV; DESTAQUE → FEATURED; Por quê → Why; Custo → Cost.
   Planet codenames (AESTHETICA, INTERACTRON, …) and technology names are not translated.
5. **Switch**: a `PT | EN` toggle in the sidebar footer (`FooterInfo.tsx`), using
   the shadcn `ToggleGroup` primitive already in `src/components/ui/toggle-group.tsx`
   (see how `ProjectViewToggle.tsx` uses it — match that). It persists to `locale:v1`
   and updates `document.documentElement.lang` (`pt-BR` / `en`).

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint`, `npm run lint:css`, `npm run check:tokens` | exit 0 |
| Visual (pt) | `npm run test:visual` | all pass, **no snapshot updates** except Step 6 |

## Scope

**In scope**: create `src/i18n/{locale.ts,LocaleProvider.tsx,strings.ts}`,
`src/components/Planetary/data/content.en.ts`, `src/components/Cv/data/profile.en.ts`;
edit the UI files listed above (string replacement only), `hooks.ts` (apply
`localizeMission`), `CvDownloadButton.tsx`/`CvDocument.tsx` (pick profile by locale),
`FooterInfo.tsx` (toggle), `App.tsx` or `main.tsx` (provider), `index.html`
(add `<link rel="alternate" hreflang>` only), new `tests/visual/i18n.spec.ts`.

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
The CLI line in `ConsoleHeader.tsx` must translate too (tests wait for
"Escolha uma área" in pt — keep that exact pt text).

**Verify**: typecheck exit 0 (missing en keys fail); `npm run test:visual` passes
unchanged (pt). `grep -rn "[ãçéíóúâêõ]" src/components --include=*.tsx` → matches
only inside data files or comments.

### Step 3: English content overlay

Create `src/components/Planetary/data/content.en.ts` exporting:
```ts
export const MISSIONS_EN: Record<string, Partial<Pick<MissionType,
  "title"|"role"|"summary"|"highlights"|"challenges"|"impact"|"aiWorkflow"|"impactMetric"|"decisions"|"architecture">>>;
export const PERSPECTIVES_EN: Record<string, Record<string, Partial<MissionPerspective>>>;
export const BELT_EN: Record<string, Partial<BeltMissionReport>>;
export const PLANETS_EN: Record<string, { area?: string; type?: string; description?: string }>;
```
Translate **every** mission, perspective, belt report and planet text.
Translation rules: natural US English, active voice, keep numbers and proper
nouns exactly, keep sentence count. Do not add claims.

Add `localizeMission(m, locale)`, `localizePerspectives`, `localizePlanet` in the
same file. Apply them in `hooks.ts` (`useMissions`, `useAllMissions`,
`useBeltMissions`, `usePlanetData`) using `useLocale()`, and wherever
`resolveMissionPerspective` is called (`ProjectCard`, `ProjectRow`, `ProjectCase`) pass the localized perspective.

**Verify**: typecheck exit 0; a check script:
`npx tsx -e "import {MISSIONS_EN} from './src/components/Planetary/data/content.en.ts'; import {MISSION_ARCHIVE} from './src/components/Planetary/data/MissionData.ts'; const miss = MISSION_ARCHIVE.filter(m => !MISSIONS_EN[m.id]?.summary).map(m=>m.id); console.log(miss.length ? 'MISSING '+miss : 'OK');"` → `OK`.

### Step 4: English CV

Create `src/components/Cv/data/profile.en.ts` exporting `cvProfileEn: CvProfile`
(translate summary, titles, experience highlights, education degree names —
"Bacharelado em Sistemas e Mídias Digitais" → "B.Sc. in Digital Systems and Media",
languages "Português: Nativo" → "Portuguese: Native", "Inglês: Avançado (C1)" → "English: Advanced (C1)",
dates "jan 2025"/"atual" → "Jan 2025"/"Present"). Keep contact data identical by
spreading `cvProfile.contact`. `CvDownloadButton`/`CvDocument` choose the profile
by locale and localize the selected missions.

**Verify**: typecheck exit 0; `npx playwright test tests/visual/cv.spec.ts` passes (pt).

### Step 5: Toggle, html lang, hreflang

- `FooterInfo.tsx`: `PT | EN` ToggleGroup (aria-label "Idioma"/"Language").
- `index.html`: keep `lang="pt-BR"` as the static default (the provider updates it
  at runtime); add `<link rel="alternate" hreflang="en" href="https://agmikadev.github.io/?lang=en" />`
  and `hreflang="pt-BR"` with `?lang=pt`.

**Verify**: lint, lint:css, check:tokens exit 0.

### Step 6: English tests

Create `tests/visual/i18n.spec.ts` with `test.use({ locale: "en-US" })`, routing
the API to abort (copy from `bootstrap` in `helpers.ts` but wait for the English
CLI text instead):
1. Orbit shows the English CLI line; `document.documentElement.lang === "en"`.
2. Open JUMP (`.orbit__salto`), open the Hellz case → contains "WHAT I BUILT" and an English summary.
3. CV button "Download CV" opens a dialog containing "Full Stack" and "Present".
4. Toggle to PT in the footer → "O QUE FOI FEITO" visible; reload → still PT (persisted).
5. Run the layout checks for 1024 and 768 from `layout.spec.ts` under en-US (import or duplicate the overflow assertion) — English labels must not overflow.

**Verify**: `npx playwright test tests/visual/i18n.spec.ts` → all pass; `npm run test:visual` → all pass.

## Done criteria

- [ ] `strings.en` complete (typecheck enforces)
- [ ] Every mission, perspective, belt report, planet and the CV have English text (Step 3 script prints OK)
- [ ] pt suite unchanged and passing; new `i18n.spec.ts` passes
- [ ] Lint, lint:css, check:tokens exit 0
- [ ] `plans/README.md` status row updated

## STOP conditions

- Any existing pt test needs its expectations changed.
- English labels overflow at 768/1024 and fixing it requires changing tokens in `src/styles/tokens.css`.
- You are unsure how to translate a domain term (guild/game terms in Hellz, football scouting terms in FootScout) — list them in the report with your proposal instead of guessing silently.

## Maintenance notes

- Every new mission needs an entry in `MISSIONS_EN`; add the Step 3 check to CI later (deferred).
- English content does not come from D1; if D1 editing of English becomes important, move the overlay into the `extras` column (plan 007) as `extras.en`.
- The maintainer should proofread the English cases — they are the first thing a US reviewer reads.
