import type { MissionType } from "./MissionData";

const TIER_RANK = { flagship: 0, selected: 1, archive: 2 } as const;

export type MissionTier = keyof typeof TIER_RANK;

/**
 * Explicit tier wins; projects without one fall back to the legacy `featured`
 * flag (flagship) or to the "selected" middle tier.
 */
export function tierOf(m: { tier?: string; featured?: boolean }): MissionTier {
  return (
    (m.tier as MissionTier | undefined) ??
    (m.featured ? "flagship" : "selected")
  );
}

/** Flagship first, then recency, then title. Ranged years use their first year. */
export function compareMissions(a: MissionType, b: MissionType): number {
  return (
    TIER_RANK[tierOf(a)] - TIER_RANK[tierOf(b)] ||
    (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0) ||
    a.title.localeCompare(b.title)
  );
}

export function flagshipIds(missions: MissionType[]): string[] {
  return missions
    .filter((mission) => tierOf(mission) === "flagship")
    .map((mission) => mission.id);
}
