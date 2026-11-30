# Plan 020: Read name, location and contact links from `cvProfile` everywhere

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: `git diff --stat 23309ea..HEAD -- src/components/SideStrip/ src/components/Onboarding/ src/components/Cv/data/profile.ts`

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
- **Depends on**: 001, 003, 008 (same files). Must run **before** 011 (English), which then only translates one source.
- **Category**: tech-debt
- **Planned at**: commit `23309ea`, 2026-11-30

## Why this matters

`src/components/Cv/data/profile.ts` (`cvProfile`) is described as the canonical
profile, but the sidebar and onboarding hardcode the same facts. Changing the
email, a handle or the city means editing 3–4 files, and the CV and the site can
silently disagree. A reviewer reading the repo sees copy-pasted identity data.

## Current state

- `src/components/Cv/data/profile.ts` — `cvProfile.name` ("Mikael Ângelo"),
  `cvProfile.contact`: `location` ("S.G. Amarante, CE"), `email`,
  `linkedin: { label, href }`, `github: { label, href }`, `site`, `phone`.
- `src/components/SideStrip/SubComponents/FooterInfo.tsx`:
  - `:7-23` `SOCIALS` array: `{ id: "github", url: "https://github.com/angelomikaa", icon: "<svg path>" }`,
    `{ id: "linkedin", url: "https://linkedin.com/in/angelomikaa", icon }`,
    `{ id: "email", url: "mailto:<email>", icon }`.
  - location row: `<span className="value">S.G. Amarante, CE</span>`.
  - the social links compute `aria-label` with "(abre em nova aba)" for `http` URLs.
- `src/components/SideStrip/SubComponents/AstronautHeader.tsx` — `alt="Mikael Angelo"`,
  `<h2 className="profile-name">MIKAEL ANGELO</h2>`, role `FULL STACK DEVELOPER` (English, intentionally different from `cvProfile.title`).
- `src/components/Onboarding/OnboardingOverlay.tsx` — after plan 008 the kicker is `MIKAEL ANGELO // FULL STACK`.

## Commands you will need

| Purpose | Command | Expected |
|---|---|---|
| Typecheck | `npx tsc --noEmit -p tsconfig.app.json` (or `npm run typecheck` after 016) | exit 0 |
| Lint | `npm run lint` | exit 0 |
| Visual | `npm run test:visual` | all pass |

## Scope

**In scope**: `FooterInfo.tsx`, `AstronautHeader.tsx`, `OnboardingOverlay.tsx`; SALTO snapshots (Step 3 only).
**Out of scope**: `profile.ts` values; the role text (it is English in the sidebar on purpose; plan 011 handles languages); icon SVG paths (stay local).

## Git workflow

- Branch: `advisor/020-identity-source`; commit `refactor: read identity and contacts from the CV profile`.

## Steps

### Step 1: Footer
- Build `SOCIALS` from `cvProfile.contact`: github → `contact.github.href`,
  linkedin → `contact.linkedin.href`, email → `` `mailto:${contact.email}` ``; keep the icon paths and ids.
- Location row → `{cvProfile.contact.location}`.

**Verify**: `grep -n "angelomikaa\|S.G. Amarante\|mailto:ag" src/components/SideStrip/SubComponents/FooterInfo.tsx` → no matches.

### Step 2: Name
- `AstronautHeader.tsx`: `alt={cvProfile.name}`, `<h2>` → `{cvProfile.name.toLocaleUpperCase("pt-BR")}`
  (renders "MIKAEL ÂNGELO" — the accent is correct per the CV).
- `OnboardingOverlay.tsx` kicker: `` `${cvProfile.name.toLocaleUpperCase("pt-BR")} // FULL STACK` ``.

**Verify**: `grep -rn "MIKAEL ANGELO\|Mikael Angelo" src/components` → no matches. Typecheck + lint exit 0.

### Step 3: Tests
`npm run test:visual`. The sidebar name gains an accent, so SALTO snapshots change:
update with `npx playwright test tests/visual/salto.spec.ts --update-snapshots`
and confirm only the sidebar name pixels differ. Any test asserting the text
"MIKAEL ANGELO" must be updated to the new value — list them in the report.

## Done criteria

- [ ] Greps in Steps 1–2 clean; typecheck/lint exit 0; visual suite passes
- [ ] `plans/README.md` status row updated

## STOP conditions

- The maintainer-facing name should not show the accent (if `cvProfile.name` is ever changed to drop it, follow the data — do not hardcode).
- More than the sidebar name changes in snapshots.

## Maintenance notes

- `cvProfile` is now the single identity source; plan 011's `cvProfileEn` must spread `cvProfile.contact` (it does).
