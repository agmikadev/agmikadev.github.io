// Fails when content exists in Portuguese without an English counterpart.
// Run with `npm run check:en`.
import { MISSION_ARCHIVE } from "../src/components/Planetary/data/MissionData";
import { MISSION_PERSPECTIVES } from "../src/components/Planetary/data/perspectives";
import { BELT_TOOLS } from "../src/components/Planetary/data/BeltData";
import { planets } from "../src/components/Planetary/data/PlanetaryData";
import {
  BELT_TOOLS_EN,
  MISSIONS_EN,
  PERSPECTIVES_EN,
  PLANETS_EN,
} from "../src/components/Planetary/data/content.en";

const missing: string[] = [];

for (const mission of MISSION_ARCHIVE) {
  if (!MISSIONS_EN[mission.id]?.summary) {
    missing.push(`mission ${mission.id}: summary`);
  }
}

for (const [missionId, perspectives] of Object.entries(MISSION_PERSPECTIVES)) {
  for (const planetId of Object.keys(perspectives)) {
    if (!PERSPECTIVES_EN[missionId]?.[planetId]?.summary) {
      missing.push(`perspective ${missionId}/${planetId}: summary`);
    }
  }
}

for (const tool of BELT_TOOLS) {
  if (!BELT_TOOLS_EN[tool.id]?.description) {
    missing.push(`belt tool ${tool.id}: description`);
  }
}

for (const planet of planets) {
  if (!PLANETS_EN[planet.id]?.description) {
    missing.push(`planet ${planet.id}: description`);
  }

  for (const stat of planet.stats) {
    if (!PLANETS_EN[planet.id]?.stats?.[stat.label]) {
      missing.push(`planet ${planet.id}: stat "${stat.label}"`);
    }
  }
}

if (missing.length > 0) {
  console.error(`Missing English content (${missing.length}):`);
  for (const entry of missing) console.error(`  ${entry}`);
  process.exit(1);
}

console.log("OK");
