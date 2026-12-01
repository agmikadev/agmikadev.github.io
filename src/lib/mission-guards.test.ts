import { describe, expect, it } from "vitest";
import { normalizeMission, normalizeObjectPosition } from "./mission-guards";

describe("normalizeObjectPosition", () => {
  it("accepts keywords and percentages", () => {
    expect(normalizeObjectPosition("center 80%")).toBe("center 80%");
    expect(normalizeObjectPosition("top")).toBe("top");
    expect(normalizeObjectPosition(" left 12.5% ")).toBe("left 12.5%");
  });

  it("rejects anything that is not a plain object-position", () => {
    expect(normalizeObjectPosition("center 80%; background: red")).toBeUndefined();
    expect(normalizeObjectPosition("url(x)")).toBeUndefined();
    expect(normalizeObjectPosition("10px 20px")).toBeUndefined();
    expect(normalizeObjectPosition("left top center")).toBeUndefined();
    expect(normalizeObjectPosition("")).toBeUndefined();
    expect(normalizeObjectPosition(42)).toBeUndefined();
  });
});

describe("normalizeMission caseImagePosition", () => {
  const base = { id: "m1", title: "Mission" };

  it("keeps a valid position from the remote payload", () => {
    expect(normalizeMission({ ...base, caseImagePosition: "center 80%" })?.caseImagePosition).toBe(
      "center 80%",
    );
  });

  it("drops an invalid position", () => {
    expect(
      normalizeMission({ ...base, caseImagePosition: "expression(alert(1))" })?.caseImagePosition,
    ).toBeUndefined();
  });
});
