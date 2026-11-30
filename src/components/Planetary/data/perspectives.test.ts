import { describe, expect, it } from "vitest";
import {
  MISSION_PERSPECTIVES,
  resolveMissionPerspective,
} from "./perspectives";
import { MISSION_ARCHIVE } from "./MissionData";
import { planets } from "./PlanetaryData";

const remotePerspective = {
  role: "Remote role",
  summary: "Remote summary",
  highlights: ["Remote highlight"],
};

describe("resolveMissionPerspective", () => {
  it("prefers the perspective that came from D1", () => {
    const mission = {
      id: "hellz-dashboard-01",
      perspectives: { interactron: remotePerspective },
    };

    expect(resolveMissionPerspective(mission, "interactron")).toEqual(
      remotePerspective,
    );
  });

  it("falls back to the static perspective when the remote one is missing", () => {
    const mission = { id: "hellz-dashboard-01" };

    expect(resolveMissionPerspective(mission, "interactron")).toBe(
      MISSION_PERSPECTIVES["hellz-dashboard-01"].interactron,
    );
  });

  it("returns undefined when neither source has the perspective", () => {
    expect(resolveMissionPerspective({ id: "unknown-mission" }, "interactron")).toBeUndefined();
    expect(resolveMissionPerspective({ id: "hellz-dashboard-01" })).toBeUndefined();
  });
});

describe("perspective integrity", () => {
  const missionIds = new Set(MISSION_ARCHIVE.map((mission) => mission.id));
  const planetIds = new Set(planets.map((planet) => planet.id));

  it("keys every perspective by a real mission id", () => {
    const unknownMissions = Object.keys(MISSION_PERSPECTIVES).filter(
      (id) => !missionIds.has(id),
    );
    expect(unknownMissions).toEqual([]);
  });

  it("keys every perspective by a real planet id", () => {
    const unknownPlanets = Object.values(MISSION_PERSPECTIVES).flatMap(
      (perspectives) =>
        Object.keys(perspectives).filter((planetId) => !planetIds.has(planetId)),
    );
    expect(unknownPlanets).toEqual([]);
  });
});
