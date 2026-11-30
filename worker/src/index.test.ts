import { describe, expect, it } from "vitest";
import { corsHeaders, parseJsonArray, parseJsonObject, parseMission } from "./index";

const env = {
  DB: {} as D1Database,
  ALLOWED_ORIGINS: "https://example.com",
};

describe("parseJsonArray", () => {
  it("returns an empty array for invalid or non-array JSON", () => {
    expect(parseJsonArray("not json")).toEqual([]);
    expect(parseJsonArray("{}")).toEqual([]);
    expect(parseJsonArray(null)).toEqual([]);
  });

  it("parses a JSON array", () => {
    expect(parseJsonArray<string>('["React","D1"]')).toEqual(["React", "D1"]);
  });
});

describe("parseJsonObject", () => {
  it("returns undefined for invalid or non-object JSON", () => {
    expect(parseJsonObject("[1]")).toBeUndefined();
    expect(parseJsonObject("not json")).toBeUndefined();
    expect(parseJsonObject(null)).toBeUndefined();
  });

  it("parses a JSON object", () => {
    expect(parseJsonObject<{ a: number }>('{"a":1}')).toEqual({ a: 1 });
  });
});

describe("parseMission", () => {
  it("maps the featured flag and JSON columns", () => {
    const mission = parseMission({
      id: "x",
      title: "Title",
      year: "2026",
      role: "Dev",
      summary: "Summary",
      planet_ids: '["interactron"]',
      highlights: '["A"]',
      challenges: "",
      impact: "",
      ai_workflow: null,
      technologies: '["React"]',
      links: "[]",
      perspectives: "{}",
      image_url: null,
      featured: 1,
      is_belt: 0,
      sort_order: 0,
    });

    expect(mission.featured).toBe(true);
    expect(mission.planetIds).toEqual(["interactron"]);
    expect(mission.technologies).toEqual(["React"]);
    expect(mission.aiWorkflow).toBeUndefined();
  });
});

describe("corsHeaders", () => {
  it("echoes an allowed origin", () => {
    const headers = corsHeaders(
      new Request("https://api.example.com/v1/missions", {
        headers: { Origin: "https://example.com" },
      }),
      env,
    );

    expect(headers["Access-Control-Allow-Origin"]).toBe("https://example.com");
  });

  it("omits the allow-origin header for other origins", () => {
    const headers = corsHeaders(
      new Request("https://api.example.com/v1/missions", {
        headers: { Origin: "https://evil.example.com" },
      }),
      env,
    );

    expect(headers["Access-Control-Allow-Origin"]).toBeUndefined();
  });
});
