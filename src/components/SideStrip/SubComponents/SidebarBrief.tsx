import React from "react";
import { useSaltoNavigation } from "../../Salto/SaltoNavigationContext";
import { MISSION_ARCHIVE } from "../../Planetary/data/MissionData";
import { flagshipIds } from "../../Planetary/data/ordering";
import { useLocale } from "@/i18n/use-locale";
import type { FeaturedCaseId } from "@/i18n/strings";

const CASE_LABELS: Record<FeaturedCaseId, string> = {
  "hellz-dashboard-01": "Hellz",
  "smartkitchen-01": "SmartKitchen",
  "footscout-01": "FootScout",
};

// The sidebar follows the flagship tier, so a tier change moves the buttons.
const FEATURED_CASES = flagshipIds(MISSION_ARCHIVE).flatMap((id) => {
  const label = CASE_LABELS[id as FeaturedCaseId];
  return label ? [{ id: id as FeaturedCaseId, label }] : [];
});

/** Fixed identity pitch plus the three cases a recruiter should open first. */
export const SidebarBrief: React.FC = () => {
  const navigation = useSaltoNavigation();
  const { t } = useLocale();

  return (
    <section className="sidebar-brief" aria-labelledby="sidebar-brief-title">
      <p className="sidebar-brief__pitch" id="sidebar-brief-title">
        {t.pitch}
      </p>

      {navigation && (
        <>
          <h2 className="sidebar-brief__label">{t.sidebarBrief.label}</h2>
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
                  aria-label={t.sidebarBrief.openCase(featuredCase.label)}
                >
                  <span className="sidebar-brief__case-title">
                    {featuredCase.label}
                  </span>
                  <span className="sidebar-brief__case-hint">
                    {t.sidebarBrief.caseHints[featuredCase.id]}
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
