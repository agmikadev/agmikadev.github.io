import { describe, expect, it } from "vitest";
import { buildSeedSql, sqlString } from "./generate-d1-seed";
import { MISSION_ARCHIVE } from "../src/components/Planetary/data/MissionData";

describe("generate-d1-seed", () => {
  it("emits one mission row per archive mission", () => {
    const sql = buildSeedSql();
    const inserts = sql.match(/INSERT OR REPLACE INTO missions/g) ?? [];

    expect(inserts).toHaveLength(MISSION_ARCHIVE.length);
  });

  it("escapes quotes and nulls", () => {
    expect(sqlString("O'Neil")).toBe("'O''Neil'");
    expect(sqlString(null)).toBe("NULL");
    expect(sqlString(undefined)).toBe("NULL");
  });
});
