import { describe, expect, it } from "vitest";
import {
  TECH_CATEGORY_BY_NAME,
  canonicalTech,
  canonicalTechList,
  techCategory,
} from "./technologies";
import { MISSION_ARCHIVE } from "./MissionData";
import { beltDataModel } from "./BeltData";
import { MISSION_PERSPECTIVES } from "./perspectives";

describe("canonicalTech", () => {
  it("folds aliases into canonical names", () => {
    expect(canonicalTech("React.js")).toBe("React");
    expect(canonicalTech("react")).toBe("React");
  });

  it("hides generic labels and empty values", () => {
    expect(canonicalTech("Git")).toBeNull();
    expect(canonicalTech("Responsive Design")).toBeNull();
    expect(canonicalTech("")).toBeNull();
    expect(canonicalTech("   ")).toBeNull();
  });
});

describe("canonicalTechList", () => {
  it("dedupes, hides and preserves order", () => {
    expect(canonicalTechList(["React", "react", "Git"])).toEqual(["React"]);
  });
});

describe("techCategory", () => {
  it("maps known technologies and falls back to tooling", () => {
    expect(techCategory("React")).toBe("frontend");
    expect(techCategory("Unknown made-up tech")).toBe("tooling");
  });
});

describe("technology taxonomy integrity", () => {
  it("categorizes every canonical tech used in missions, belt reports and perspectives", () => {
    const all = new Set<string>();
    const add = (list?: string[]) => {
      if (list) canonicalTechList(list).forEach((tech) => all.add(tech));
    };

    MISSION_ARCHIVE.forEach((mission) => add(mission.technologies));
    beltDataModel.missionReports.forEach((report) => add(report.technologies));
    Object.values(MISSION_PERSPECTIVES).forEach((perspectives) =>
      Object.values(perspectives).forEach((perspective) =>
        add(perspective?.technologies),
      ),
    );

    expect(all.size).toBeGreaterThan(0);
    const uncategorized = [...all].filter(
      (tech) => !(tech in TECH_CATEGORY_BY_NAME),
    );
    expect(uncategorized).toEqual([]);
  });
});
