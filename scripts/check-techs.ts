import { MISSION_ARCHIVE } from "../src/components/Planetary/data/MissionData";
import {
  MISSION_PERSPECTIVES,
  type MissionPerspective,
} from "../src/components/Planetary/data/perspectives";
import { beltDataModel } from "../src/components/Planetary/data/BeltData";
import {
  TECH_CATEGORY_BY_NAME,
  canonicalTechList,
} from "../src/components/Planetary/data/technologies";

const all = new Set<string>();

const add = (list?: string[]) => {
  if (list) canonicalTechList(list).forEach((tech) => all.add(tech));
};

MISSION_ARCHIVE.forEach((mission) => add(mission.technologies));
beltDataModel.missionReports.forEach((report) => add(report.technologies));
Object.values(MISSION_PERSPECTIVES).forEach((perspectives) =>
  Object.values(perspectives).forEach((perspective: MissionPerspective | undefined) =>
    add(perspective?.technologies),
  ),
);

const uncategorized = [...all]
  .filter((tech) => !(tech in TECH_CATEGORY_BY_NAME))
  .sort();

if (uncategorized.length > 0) {
  console.error(
    `Technologies without a category in TECH_CATEGORY_BY_NAME: ${uncategorized.join(" | ")}`,
  );
  process.exit(1);
}

console.log("All canonical technologies have a category.");
