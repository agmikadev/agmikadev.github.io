import { describe, expect, it } from "vitest";
import { buildSeedSql, sqlString } from "./generate-d1-seed";
import { MISSION_ARCHIVE } from "../src/components/Planetary/data/MissionData";
import { beltDataModel } from "../src/components/Planetary/data/BeltData";

describe("generate-d1-seed", () => {
  it("emits one mission row per archive mission and belt report", () => {
    const sql = buildSeedSql();
    const inserts = sql.match(/INSERT OR REPLACE INTO missions/g) ?? [];

    expect(inserts).toHaveLength(
      MISSION_ARCHIVE.length + beltDataModel.missionReports.length,
    );
  });

  it("escapes quotes and nulls", () => {
    expect(sqlString("O'Neil")).toBe("'O''Neil'");
    expect(sqlString(null)).toBe("NULL");
    expect(sqlString(undefined)).toBe("NULL");
  });
});
