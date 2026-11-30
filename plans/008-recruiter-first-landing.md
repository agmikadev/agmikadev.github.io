# Plan 008: Lead with a pitch and three featured cases instead of the metaphor

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- src/components/SideStrip/ src/components/Onboarding/ src/components/ConsoleShell.tsx src/components/Salto/ src/components/Projects/ProjectCollection.tsx tests/visual/helpers.ts`
> Expected: plan 001 edits `SideStrip/SubComponents/AstronautHeader.tsx`; plan
> 003 changes Escape handling and the SALTO focus effect in `ConsoleShell.tsx`,
> `OnboardingOverlay.tsx` and `ProjectCollection.tsx`.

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
- **Risk**: MED (layout + pixel snapshots change)
- **Depends on**: 003 (same files), 007 (cases show the impact line this plan links to)
- **Category**: direction (presentation)
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

Recruiters and hiring managers decide in seconds whether to keep reading. Strong
engineer portfolios answer *who is this, what do they build, where is the
proof* before any interaction. Here:

- The onboarding card (`OnboardingOverlay.tsx`) — shown only on the **first**
  visit — spends its copy explaining planets and the SALTO button, not the person.
- The always-visible sidebar block (`SideStrip.tsx`, `.data-cycler`) auto-rotates
  between a generic "SOBRE" sentence and a tag list. Nothing on the default
  screen links straight to the best projects.
- Reaching a case takes 3 interactions (SALTO → find card → VER CASE COMPLETO).

After this plan: the sidebar carries a fixed one-line pitch and three
"featured case" buttons that open the case directly in SALTO, and the
onboarding card leads with the pitch and a primary "VER PROJETOS" action.

## Current state

- `src/components/SideStrip/SideStrip.tsx` — renders `<AstronautHeader />`, then
  the `.data-cycler` block (tabs "SOBRE"/"STACK", auto-advancing via a CSS
  progress bar `onAnimationEnd`, paused on hover), then `<FooterInfo />`
  (location, OPEN TO WORK, visit counter, GitHub/LinkedIn/email, CV button).
  The "SOBRE" text (`:46-50`): *"Full stack com base em design. Gosto de
  resolver o mesmo problema por dois caminhos..."*.
- `src/components/SideStrip/SideStrip.css:173+` — `.data-cycler`, `.cycler-*` styles.
- `src/components/Onboarding/OnboardingOverlay.tsx:51-67` — kicker
  "MISSION CONTROL // BEM-VINDO", `<h2>` "MIKAEL ANGELO", role
  "Full Stack Developer", copy about orbit/planets/SALTO, single button
  "ENTRAR EM ÓRBITA", hint "Tab navega · Enter seleciona · Esc volta".
  Shown when `localStorage["hasSeenOnboarding:v2"]` is absent.
- `src/components/Salto/SaltoNavigationContext.ts` —
  `interface SaltoNavigation { openSalto: (technology?: string) => void }`.
- `src/components/ConsoleShell.tsx`:
  - `:22-27` `interface ConsoleHistoryState { source; screen; planetId; tech? }`
  - `:113-122` `openSalto(technology = 'all')` pushes history
    `{ screen: 'salto', planetId, tech }`, sets `saltoTech`, bumps `saltoKey`, sets screen.
  - `:57-76` `applyHistoryState` restores `tech` on popstate.
  - `:190-194` renders `<SaltoScreen key={saltoKey} initialTech={saltoTech} onBack={closeSalto} />`.
- `src/components/Salto/SaltoScreen.tsx:17-41` — props `{ initialTech?, onBack }`;
  renders `<ProjectCollection ...>` at `:273`.
- `src/components/Projects/ProjectCollection.tsx:36-50` — case state:
  `const [caseState, setCaseState] = useState<ProjectData | null>(null);` and
  `caseTriggerId` ref used to restore focus on close.
- Tests: `tests/visual/helpers.ts` `dynamicMasks()` masks `.data-cycler` in
  pixel snapshots; `bootstrap()` pre-dismisses onboarding;
  `tests/visual/a11y.spec.ts:100-116` tests onboarding Escape dismissal.
- Featured missions (ids): `hellz-dashboard-01`, `smartkitchen-01`, `footscout-01`
  (and `uimaga-01`). Titles live in `src/components/Planetary/data/MissionData.ts`.

Conventions: BEM per block (new block: `sidebar-brief__*`); CSS sizes only from
`src/styles/tokens.css` tokens (`npm run check:tokens` enforces); state via
`aria-*`/`data-*`, not modifier classes; Portuguese UI copy (English comes in plan 011).

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` | exit 0 |
| Lint | `npm run lint`, `npm run lint:css` | exit 0 |
| Tokens | `npm run check:tokens` | exit 0 |
| Visual | `npm run test:visual` | all pass (snapshot update allowed in Step 6 only) |

## Scope

**In scope**:
- `src/components/SideStrip/SideStrip.tsx`, `SideStrip.css`
- `src/components/SideStrip/SubComponents/SidebarBrief.tsx` (create)
- `src/components/Onboarding/OnboardingOverlay.tsx`, `OnboardingOverlay.css`
- `src/components/Salto/SaltoNavigationContext.ts`, `SaltoScreen.tsx`
- `src/components/ConsoleShell.tsx` (`openSalto`, history state, SaltoScreen props)
- `src/components/Projects/ProjectCollection.tsx` (initial case)
- `tests/visual/helpers.ts` (`dynamicMasks`), `tests/visual/a11y.spec.ts`, `tests/visual/salto.spec.ts`, snapshots

**Out of scope**:
- `FooterInfo.tsx` (contacts, visit counter) — the visit counter decision is the maintainer's (see Maintenance notes).
- Orbit/planet visuals, HUD, the 3D.
- Translating anything (plan 011).

## Git workflow

- Branch: `advisor/008-recruiter-landing`
- Commits: `feat: open a case directly from SALTO navigation`,
  `feat: lead the sidebar with a pitch and featured cases`, `copy: lead onboarding with the pitch`.
- Do NOT push or open a PR unless instructed.

## Steps

### Step 1: Open a case directly

- `SaltoNavigationContext.ts`: `openSalto: (technology?: string, options?: { caseId?: string }) => void`.
- `ConsoleShell.tsx`: add `caseId?: string` to `ConsoleHistoryState` and a
  `const [saltoCaseId, setSaltoCaseId] = useState<string | undefined>()`.
  In `openSalto(technology = 'all', options?)` **always** call
  `setSaltoCaseId(options?.caseId)` (so a later `openSalto(tech)` from a tech tag
  never re-opens an old case), and include `caseId` in the pushed history state
  only when it is defined. In `applyHistoryState`, inside the `state.screen === 'salto'`
  branch, call `setSaltoCaseId(state.caseId)` (undefined when absent).
  Pass `initialCaseId={saltoCaseId}` to `<SaltoScreen>`.
  Existing callers (`openSalto(tech)`) keep working because `options` is optional.
- `SaltoScreen.tsx`: accept `initialCaseId?: string` and pass it to its `<ProjectCollection>`.
- `ProjectCollection.tsx`: accept `initialCaseId?: string`; initialize
  `useState<ProjectData | null>(() => missions.find(m => m.id === initialCaseId) ?? null)`
  and set `caseTriggerId.current = initialCaseId ?? null`. `useAllMissions`
  starts from the static archive, so the id is normally found on first render;
  if D1 later replaces the list and the id is missing, the grid shows instead
  (no error). Do not add effects to re-open cases.
- Focus on close: when SALTO was opened from a sidebar case button, closing SALTO
  should focus that button. Add `data-case-id={c.id}` to each sidebar button
  (Step 2) and, in the SALTO focus-restore effect in `ConsoleShell.tsx`, if the
  last `openSalto` call had a `caseId` and no planet is selected, focus
  `.sidebar-brief__case[data-case-id="<id>"]` (use `CSS.escape`), else keep the
  existing targets (`.planet-hud__back` / `.orbit__salto`). Store the id in a ref
  set inside `openSalto`.

**Verify**: typecheck + lint exit 0; `npm run test:visual` still passes (no visual change yet).

### Step 2: SidebarBrief component

Create `src/components/SideStrip/SubComponents/SidebarBrief.tsx`:
```tsx
const FEATURED_CASES = [
  { id: "hellz-dashboard-01", label: "Hellz", hint: "OCR + Postgres RLS · em uso" },
  { id: "smartkitchen-01", label: "SmartKitchen", hint: "Next.js + Worker/D1 · em produção" },
  { id: "footscout-01", label: "FootScout", hint: "SSR + scoring explicável" },
] as const;
```
Markup:
```tsx
<section className="sidebar-brief" aria-labelledby="sidebar-brief-title">
  <p className="sidebar-brief__pitch" id="sidebar-brief-title">
    Full stack com base em design: entrego produtos de ponta a ponta — do design
    system ao deploy — com testes, CI e IA no fluxo.
  </p>
  <h2 className="sidebar-brief__label">CASES EM DESTAQUE</h2>
  <ul className="sidebar-brief__cases">
    {FEATURED_CASES.map((c) => (
      <li key={c.id}>
        <button type="button" className="sidebar-brief__case" data-case-id={c.id}
          onClick={() => navigation?.openSalto("all", { caseId: c.id })}
          aria-label={`Abrir case ${c.label}`}>
          <span className="sidebar-brief__case-title">{c.label}</span>
          <span className="sidebar-brief__case-hint">{c.hint}</span>
        </button>
      </li>
    ))}
  </ul>
</section>
```
`navigation` comes from `useSaltoNavigation()` (`../../Salto/SaltoNavigationContext`).
If `navigation` is null (component rendered outside the provider), render the
pitch only. Confirm `SideStrip` is rendered inside `SaltoNavigationContext.Provider`
in `ConsoleShell.tsx`; if it is not, see STOP conditions.

### Step 3: Replace the data cycler

In `SideStrip.tsx`, remove the `.data-cycler` block, its `activeTab`/`isHovered`
state and `handleAnimationEnd`, and render `<SidebarBrief />` between
`<AstronautHeader />` and `<FooterInfo />`. Remove the now-unused `.data-cycler`
/ `.cycler-*` rules from `SideStrip.css` — including the now-orphaned
`.content-pane p`, `.tags-container`, `.tag`, `.fade-in` and the mobile
`.data-cycler` rule (verify each is unused with `grep -rn "<class>" src` first);
keep the `--sidebar-cycler-*` tokens in `tokens.css` (removing tokens is out of
scope). Note the cycler's `min-height` currently fixes the sidebar height, so its
removal is the likely cause of any 768/1024 layout change. Then add `.sidebar-brief*` rules using
only existing tokens (copy font/colour/spacing tokens from the removed
`.cycler-*` and `.content-pane` rules; buttons reuse the border/hover treatment
of `.resume-download-btn` in the same CSS file). The stack tags removed here are
still shown in each planet's CORE index.

**Verify**: typecheck, lint, lint:css, check:tokens exit 0; `grep -rn "data-cycler" src` → no matches.

### Step 4: Onboarding leads with the pitch

In `OnboardingOverlay.tsx`:
- Kicker: `MIKAEL ANGELO // FULL STACK`.
- `<h2>`: the same pitch sentence as the sidebar (keep `id="onboarding-title"`).
- Copy (one sentence): `Comece pelos projetos ou explore a órbita: cada planeta é uma área e o cinturão é a camada de IA.`
- In `OnboardingOverlay.css`, the title was styled for a short name: set
  `#onboarding-title` (or its class) to `font-size: var(--text-lg)` and remove any
  `text-transform: uppercase` on it.
- Actions: primary button `VER PROJETOS` → `navigation?.openSalto()` then `dismiss()`;
  secondary button `EXPLORAR ÓRBITA` → `dismiss()` (style it like a ghost button
  with existing tokens). Keep the close ✕ and the keyboard hint.

**Verify**: typecheck + lint exit 0.

### Step 5: Tests

- `tests/visual/helpers.ts`: remove `.data-cycler` from `dynamicMasks()`.
- `tests/visual/salto.spec.ts`: new test — `bootstrap(page)`, click
  `getByRole("button", { name: "Abrir case Hellz" })` → `.salto` visible,
  `.project-case` visible containing "Hellz", `.project-case__back` focused.
  Press Escape → case closes, SALTO grid remains (plan 003 behavior).
  Then `page.evaluate(() => history.back())` → `.salto` count 0 and `.orbit__salto` visible.
- `tests/visual/salto.spec.ts`: second new test (focus) — `bootstrap(page)`, click
  `Abrir case Hellz`, press Escape (case closes), press Escape again (SALTO closes)
  → `.sidebar-brief__case[data-case-id="hellz-dashboard-01"]` is focused.
- `tests/visual/a11y.spec.ts`: new test — `page.route(API_PATTERN, r => r.abort())`
  like the existing onboarding test, `goto("/")`, clear `hasSeenOnboarding:v2`, reload,
  click `VER PROJETOS` → `.salto` visible and `.onboarding-overlay` count 0.

**Verify**: `npx playwright test tests/visual/salto.spec.ts tests/visual/a11y.spec.ts` → new tests pass.

### Step 6: Layout and snapshots

Run `npm run test:visual`. Layout specs check 1440/1280/1024/768 for overflow;
they must pass without changes. SALTO pixel snapshots include the sidebar and
**will** change: run `npx playwright test tests/visual/salto.spec.ts --update-snapshots`,
then inspect each updated PNG — only pixels inside `aside.console__sidebar` may differ.

**Verify**: `npm run test:visual` → all pass.

## Test plan

Two new tests (Step 5). Existing layout tests guard overflow at four widths;
existing onboarding Escape test must still pass.

## Done criteria

- [ ] `openSalto(tech, { caseId })` opens SALTO with that case
- [ ] Sidebar shows the pitch and three case buttons; `.data-cycler` gone
- [ ] Onboarding has `VER PROJETOS` (primary) and `EXPLORAR ÓRBITA`
- [ ] Typecheck, lint, lint:css, check:tokens exit 0
- [ ] `npm run test:visual` passes; updated snapshots differ only in the sidebar
- [ ] `plans/README.md` status row updated

## STOP conditions

- `SideStrip` is not inside the SALTO navigation provider and wrapping it would
  require restructuring `ConsoleShell` beyond moving one provider boundary.
- Layout tests fail at 768 or 1024 due to sidebar height and a token-only fix
  does not resolve it.
- Any snapshot changes outside the sidebar.

## Maintenance notes

- `FEATURED_CASES` duplicates editorial choice with the `featured` flag in
  `MissionData.ts`; plan 009 introduces tiers — when it lands, derive this list
  from the top tier instead of hardcoding ids.
- **Decision for the maintainer (not in scope):** the public `VISITAS` counter in
  `FooterInfo.tsx` shows a small number to recruiters, which can read as weak
  social proof. Consider hiding it in the UI while keeping the D1 counter.
- Copy is in Portuguese; plan 011 adds English and must translate the pitch, labels and hints.
