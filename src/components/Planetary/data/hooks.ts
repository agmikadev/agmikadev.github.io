import { useEffect, useMemo, useState } from "react";
import { MISSION_ARCHIVE, type MissionType } from "./MissionData";
import { planets, type PlanetModel } from "./PlanetaryData";
import { BELT_TOOLS, type BeltTool } from "./BeltData";
import { loadMissions, loadVisitCount, trackVisit } from "@/lib/portfolio-api";
import { useLocale } from "@/i18n/use-locale";
import {
  localizeBeltTools,
  localizeMission,
  localizePlanet,
} from "./content.en";

export function useMissions(planetId: string): MissionType[] {
  const { locale } = useLocale();
  const fallback = useMemo(
    () => MISSION_ARCHIVE.filter((mission) => mission.planetIds.includes(planetId)),
    [planetId],
  );
  const [remoteMissions, setRemoteMissions] = useState<MissionType[] | null>(null);

  useEffect(() => {
    let alive = true;
    loadMissions().then((remote) => {
      if (alive && remote) setRemoteMissions(remote);
    });

    return () => {
      alive = false;
    };
  }, []);

  return useMemo(() => {
    const source = remoteMissions
      ? remoteMissions.filter((mission) =>
          mission.planetIds?.includes(planetId),
        )
      : fallback;

    return source.map((mission) => localizeMission(mission, locale));
  }, [fallback, locale, planetId, remoteMissions]);
}

export function useAllMissions() {
  const { locale } = useLocale();
  const [missions, setMissions] = useState<MissionType[]>(MISSION_ARCHIVE);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    loadMissions()
      .then((remote) => {
        if (alive && remote && remote.length > 0) setMissions(remote);
      })
      .finally(() => {
        if (alive) setIsLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const localizedMissions = useMemo(
    () => missions.map((mission) => localizeMission(mission, locale)),
    [locale, missions],
  );

  return { missions: localizedMissions, isLoading };
}

/** Planet text for the orbit, the HUD and SALTO, localized by the active locale. */
export function usePlanets(): PlanetModel[] {
  const { locale } = useLocale();

  return useMemo(
    () => planets.map((planet) => localizePlanet(planet, locale)),
    [locale],
  );
}

/** AI-belt tools with localized descriptions (proficiency/ids untouched). */
export function useBeltTools(): BeltTool[] {
  const { locale } = useLocale();

  return useMemo(() => localizeBeltTools(BELT_TOOLS, locale), [locale]);
}

export function useVisitCount(): number | null {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;

    const run = async () => {
      let sessionKeyStored = false;
      try {
        sessionKeyStored = sessionStorage.getItem("portfolio:visit-tracked") === "1";
        if (!sessionKeyStored) sessionStorage.setItem("portfolio:visit-tracked", "1");
      } catch {
        // Storage can be unavailable in private mode; the request is still safe.
      }

      const total = sessionKeyStored ? await loadVisitCount() : await trackVisit();
      if (alive) setCount(total ?? (await loadVisitCount()));
    };

    run();

    return () => {
      alive = false;
    };
  }, []);

  return count;
}
