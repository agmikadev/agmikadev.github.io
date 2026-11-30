import React from "react";
import { useSaltoNavigation } from "../../Salto/SaltoNavigationContext";
import { MISSION_ARCHIVE } from "../../Planetary/data/MissionData";
import { flagshipIds } from "../../Planetary/data/ordering";

const CASE_COPY: Record<string, { label: string; hint: string }> = {
  "hellz-dashboard-01": { label: "Hellz", hint: "OCR + Postgres RLS · em uso" },
  "smartkitchen-01": { label: "SmartKitchen", hint: "Next.js + Worker/D1 · em produção" },
  "footscout-01": { label: "FootScout", hint: "SSR + scoring explicável" },
};

// The sidebar follows the flagship tier, so a tier change moves the buttons.
const FEATURED_CASES = flagshipIds(MISSION_ARCHIVE).flatMap((id) => {
  const copy = CASE_COPY[id];
  return copy ? [{ id, ...copy }] : [];
});

/** Fixed identity pitch plus the three cases a recruiter should open first. */
export const SidebarBrief: React.FC = () => {
  const navigation = useSaltoNavigation();

  return (
    <section className="sidebar-brief" aria-labelledby="sidebar-brief-title">
      <p className="sidebar-brief__pitch" id="sidebar-brief-title">
        Full stack com base em design: entrego produtos de ponta a ponta — do
        design system ao deploy — com testes, CI e IA no fluxo.
      </p>

      {navigation && (
        <>
          <h2 className="sidebar-brief__label">CASES EM DESTAQUE</h2>
          <ul className="sidebar-brief__cases">
            {FEATURED_CASES.map((featuredCase) => (
              <li key={featuredCase.id}>
                <button
                  type="button"
                  className="sidebar-brief__case"
                  data-case-id={featuredCase.id}
                  onClick={() =>
                    navigation.openSalto("all", { caseId: featuredCase.id })
                  }
                  aria-label={`Abrir case ${featuredCase.label}`}
                >
                  <span className="sidebar-brief__case-title">
                    {featuredCase.label}
                  </span>
                  <span className="sidebar-brief__case-hint">
                    {featuredCase.hint}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
};
