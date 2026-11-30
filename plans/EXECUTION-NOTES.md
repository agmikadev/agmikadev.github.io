# Execution notes — gaps and ambiguities found while applying `plans/`

Written during execution on 2026-11-30. The plans were applied in the order of
`plans/README.md`. Items below were **not** silently "fixed" by widening scope;
where a minimal deviation was unavoidable to run the plan at all, it is marked
**Deviation** and the reason is recorded. Status rows in `plans/README.md` were
updated as each plan finished.

## Cross-plan

1. **Branches (Deviation).** Every plan names its own branch
   (`advisor/001-...`, `advisor/002-...`, …) while the README mandates a strict
   sequential order with dependencies. 24 stacked branches would each need the
   previous one merged to honour the order. I ran the plans serially on `main`
   with one atomic commit per plan (two/three where the plan asked for them) and
   did not push.
2. **Node pin vs. local runtime.** Plan 016 pins `.nvmrc` to `22` and
   `engines.node >=22`; the machine runs Node 24.13. Plan 016 explicitly says
   not to change the machine's Node, so the repo targets 22 (LTS) while local
   verification ran on 24.
3. **Plan 004 test vs. plan 003 ordering (Deviation).** Plan 004's retry test
   assumes one Escape closes the CV *and* SALTO (the pre-003 behavior). Plan 003
   later changes Escape to close one layer only, which would break that step.
   The test was written to handle both outcomes (press Escape again only if
   SALTO is still open) so it keeps covering the API retry after 003 lands.
4. **Plan 001 maintenance note mislabels a plan.** It says "Plan 006
   (recruiter-first landing) may reuse this avatar"; the recruiter-first
   landing is plan 008, plan 006 is lazy-loading. No code impact.
5. **`plans/README.md` execution-order numbering.** Foundations list
   `001 · 012 · 016 · 004 · 005 · 014`, but the dependency notes say 014 must
   land before 010 and 016 before 017 — consistent. No action needed; recorded
   because the numbering is not chronological.

## Plan 006 (lazy 3D)

6. **Barrel re-exports kept Three in the entry chunk (Deviation).** After
   making `Planet3D` lazy, the entry chunk was still 1.31 MB and the "Planet3D"
   chunk was a 62-byte re-export: `src/components/Planetary/PlanetarySystem/index.ts`
   and `.../Dashboard/index.ts` still had `export { Planet3D } from ...`, and
   `src/components/Planetary/index.ts` does `export *` from that barrel. Nothing
   imported `Planet3D` from the barrels, so the two re-export lines were
   removed, which produced the expected split (entry 374.9 kB, Planet3D
   938.3 kB, CvPreview 11.2 kB). The plan only mentioned `import { Planet3D }`,
   not `export … from`.
7. **Planet 006 depends on plan 002 only "to avoid edits around the HUD"**;
   no conflict was found, but `Dashboard.tsx` is also edited by plan 022. That
   remains a later concern.

## Plan 016 / 017 (seed generator)

8. **`buildSeedSql` still writes when imported (resolved for 017, Deviation).**
   Plan 016 wraps the SQL in `buildSeedSql()` but keeps the write/check block at
   module top level, so importing the module executes it. Plan 017 requires the
   opposite ("the module must not write files on import — if it does, STOP").
   Because 018 depends on 017, the generator was given a standard entry-point
   guard (`import.meta.url === pathToFileURL(process.argv[1]).href`) so that
   `npm run d1:seed:generate` / `d1:seed:check` behave exactly as before while
   importing `buildSeedSql` from the unit test has no side effect. `sqlString`
   is also exported, as plan 017 Step 5 allows.

## Plan 013 (AI-belt 3D)
9. **`toDataURL` fallback used as the plan allows.** Step 4 asks to compare
   `canvas.toDataURL()` length before/after; a WebGL canvas without
   `preserveDrawingBuffer` reads back a blank buffer, so the plan's fallback was
   applied: the test is a "canvas mounts without errors" smoke test and the
   visual check was done with a Playwright element screenshot of the belt canvas
   under reduced motion (nodes and halos are drawn at the icosahedron vertices,
   not at the centre).

## Plan 015 (self-hosted fonts)

10. **Space Grotesk has no 800 file (Deviation).** The plan imports
    `@fontsource/space-grotesk/800.css`, but the package (and Space Grotesk
    itself) ships weights 300–700; `800.css` does not exist and the build fails
    on the unresolved import. The old Google Fonts stylesheet requested
    `wght@400;700;800`, and the API silently returns only `400` and `700` for
    this family, so the browser was already synthesizing the 800 usage from
    the 700 face. Only the 400/700 imports are used; the six other planned
    imports are unchanged. Visual snapshots confirm identical rendering.

## Plan 022 (unified AI belt)

11. **Belt report → mission mapping** (all content moved verbatim; no existing
    text was overwritten):

    | Report id | Mission | Fields copied |
    |---|---|---|
    | `report-smartkitchen-design-to-code` | `smartkitchen-01` | whole `ai-belt` perspective (new) |
    | `report-hellz-ocr` | `hellz-dashboard-01` | `aiWorkflow` (perspective already existed) |
    | `report-portfolio-ai` | `portfolio-01` | `aiWorkflow` (perspective already existed) |
    | `report-maxvidro-algorithm` | `maxvidro-01` | `aiWorkflow` (perspective already existed) |
    | `report-portal-egressos` | `portal-egressos-01` | whole `ai-belt` perspective (new) |

12. **Belt description text was not replaced.** The `beltDataModel` description
    and area are byte-identical to the `planets` `ai-belt` entry, so removing
    the duplicated model lost nothing. `beltDataModel` is gone; only
    `BELT_TOOLS` remains, and the belt planet comes from `planets`.

## Plan 021 (dead code)

13. **`project-collection--cards` / `--list` are not dead (plan error).**
    The plan lists them as unreferenced, but `ProjectCollection.tsx` builds the
    class with `project-collection--${mode}` and the layout tests query
    `.project-collection--cards`. They were kept. No pixel snapshot differed, so
    nothing else claimed "dead" proved live.
14. **Token pruning is iterative.** The first pass removed 51 unreferenced
    tokens; three more (`--shadow-card`, `--glow-lg`, `--glow-text`) were only
    referenced by the removed tokens, so a second pass removed them. The final
    check reports 0 unused definitions.
15. **AGENTS.md followed the `Button` removal.** Removing `src/components/ui/button.tsx`
    made the "shadcn scope" line list a component that no longer exists; it now
    reads `Input`, `ToggleGroup` (a factual correction consistent with plan 019).

## Plan 024 (colour tokens)

16. **`--color-ai` is not an alias of `--hud-glow` (plan error).** The plan
    asserts `--hud-glow: 73 98% 50%` is "the same green" as `#a9fc03`. It is not:
    `#a9fc03` is `hsl(80 98% 50%)`, while `--hud-glow` renders `#c6fc03`.
    Aliasing would have shifted every AI accent and the belt colour, so
    `--color-ai` is defined with the exact `80 98% 50%` value instead.
17. **The two TS fallback literals are intentional.** `BeltNetwork`'s default
    prop and `Planet3D`'s `AI_COLOR_FALLBACK` keep `"#a9fc03"` as the fallback
    the plan itself asks for when the CSS token cannot be read (SSR/tests).
    Everything else in `src/**.{ts,tsx}` uses tokens or planet data.
18. **Colour conversion rounding.** Surface triplets use the nearest whole
    percentage (`#030305` → `240 25% 2%`); snapshots and the full suite stayed
    unchanged, so no exact-decimals correction was needed.



