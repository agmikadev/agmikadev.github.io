import { describe, expect, it } from "vitest";
import { selectCvProjects } from "./selectCvProjects";
import { MISSION_ARCHIVE, type MissionType } from "../Planetary/data/MissionData";
import { cvProfile } from "./data/profile";

function m(overrides: Partial<MissionType> & Pick<MissionType, "id">): MissionType {
  return {
    title: overrides.id,
    year: "2025",
    role: "Desenvolvedor",
    summary: "Resumo",
    planetIds: ["interactron"],
    highlights: [],
    challenges: "",
    impact: "",
    technologies: [],
    ...overrides,
  };
}

describe("selectCvProjects", () => {
  it("removes excluded ids", () => {
    const missions = [m({ id: "a" }), m({ id: "b" })];
    const result = selectCvProjects(missions, {
      broad: 5,
      niche: 0,
      others: 5,
      excludeIds: ["a"],
    });

    expect(result.all.map((mission) => mission.id)).not.toContain("a");
    expect(result.all.map((mission) => mission.id)).toContain("b");
  });

  it("ranks broad full-stack breadth and recency above a design-only mission", () => {
    const missions = [
      m({
        id: "design-only",
        year: "2026",
        technologies: ["Figma", "Adobe Illustrator", "Logo Design"],
      }),
      m({
        id: "full-stack",
        year: "2025",
        technologies: [
          "React",
          "Node.js",
          "PostgreSQL",
          "Cloudflare Workers",
        ],
      }),
    ];

    const result = selectCvProjects(missions, { broad: 1, niche: 1, others: 0 });

    expect(result.broad.map((mission) => mission.id)).toEqual(["full-stack"]);
    expect(result.broad).toHaveLength(1);
  });

  it("puts curated niche ids first in the niche list", () => {
    const missions = [
      m({ id: "broad", technologies: ["React", "Node.js", "PostgreSQL"] }),
      m({ id: "design", technologies: ["Figma"] }),
      m({ id: "ai", technologies: ["Python", "Machine Learning"] }),
    ];

    const result = selectCvProjects(missions, {
      broad: 1,
      niche: 2,
      others: 0,
      nicheIds: ["ai"],
    });

    expect(result.niche[0]?.id).toBe("ai");
  });

  it("never places the same mission in two of broad, niche and others", () => {
    const result = selectCvProjects(MISSION_ARCHIVE, cvProfile.projectSelection);
    const ids = [
      ...result.broad.map((mission) => mission.id),
      ...result.niche.map((mission) => mission.id),
      ...result.others.map((mission) => mission.id),
    ];

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("mirrors the CV selection counts for the real archive", () => {
    const result = selectCvProjects(MISSION_ARCHIVE, cvProfile.projectSelection);

    expect(result.broad.length + result.niche.length).toBe(4);
    expect(result.others.length).toBe(6);
    expect(result.all.map((mission) => mission.id)).not.toContain("portfolio-01");
  });
});
