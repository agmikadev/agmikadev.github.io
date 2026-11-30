import React from "react";
import { useMissions } from "../../../data/hooks";
import { ProjectCollection } from "@/components/Projects";
import { useLocale } from "@/i18n/use-locale";

export const BeltMissionsTab: React.FC = () => {
  const missions = useMissions("ai-belt");
  const { t } = useLocale();

  return (
    <ProjectCollection
      missions={missions}
      perspectivePlanetId="ai-belt"
      emptyMessage={t.projects.empty}
    />
  );
};
