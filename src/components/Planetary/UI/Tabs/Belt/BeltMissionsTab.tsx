import React from "react";
import { useMissions } from "../../../data/hooks";
import { ProjectCollection } from "@/components/Projects";
import { NO_MISSIONS_ERROR } from "@/lib/ui-constants";

export const BeltMissionsTab: React.FC = () => {
  const missions = useMissions("ai-belt");

  return (
    <ProjectCollection
      missions={missions}
      perspectivePlanetId="ai-belt"
      emptyMessage={NO_MISSIONS_ERROR}
    />
  );
};
