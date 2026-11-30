import React, { useMemo } from "react";
import { type PlanetModel } from "../../../data/PlanetaryData";
import { useMissions } from "../../../data/hooks";
import { compareMissions } from "../../../data/ordering";
import { BeltMissionsTab } from "../Belt/BeltMissionsTab";
import { ProjectCollection } from "@/components/Projects";
import { useLocale } from "@/i18n/use-locale";

interface MissionsTabProps {
  planet?: PlanetModel;
  variant?: "planet" | "belt";
}

const PlanetMissions: React.FC<{ planet: PlanetModel }> = ({ planet }) => {
  const missions = useMissions(planet.id);
  const { t } = useLocale();
  const relevantMissions = useMemo(
    () => [...missions].sort(compareMissions),
    [missions],
  );

  return (
    <ProjectCollection
      missions={relevantMissions}
      perspectivePlanetId={planet.id}
      emptyMessage={t.projects.empty}
    />
  );
};

export const MissionsTab: React.FC<MissionsTabProps> = ({ planet, variant = "planet" }) => {
  if (variant === "belt") {
    return <BeltMissionsTab />;
  }

  if (!planet) return null;

  return <PlanetMissions planet={planet} />;
};
