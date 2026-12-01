import { expect, test, type Page, type Request, type Route } from "@playwright/test";
import { API_PATTERN, openPlanet, openSalto } from "./helpers";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "content-type, accept",
  "access-control-allow-methods": "GET, POST, OPTIONS",
};

type ApiHandler = (route: Route, request: Request) => Promise<void> | void;

/**
 * Same boot as `bootstrap()` in helpers.ts, except the content API is mocked
 * instead of aborted. The Worker is cross-origin, so every fulfilled response
 * carries CORS headers and every OPTIONS preflight is answered.
 */
async function bootstrapWithApi(page: Page, handler: ApiHandler): Promise<void> {
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem("hasSeenOnboarding:v2", "true");
    } catch {
      // Storage can be unavailable; the onboarding is dismissed below anyway.
    }
  });

  await page.route(API_PATTERN, async (route, request) => {
    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: CORS });
      return;
    }
    await handler(route, request);
  });

  await page.goto("/");
  await expect(page.locator(".console")).toBeVisible();
  await expect(page.locator(".console__header")).toContainText("Escolha uma área", {
    timeout: 15_000,
  });
}

async function fulfillJson(route: Route, json: unknown): Promise<void> {
  await route.fulfill({ json, headers: CORS });
}

function isMissionRequest(url: string): boolean {
  return url.includes("/v1/missions") && !url.includes("belt=1");
}

function remoteMission(title: string) {
  return {
    id: title.toLowerCase().replace(/\s+/g, "-"),
    title,
    year: "2026",
    role: "Desenvolvedor Full Stack",
    summary: "Remote mission",
    planetIds: ["interactron"],
    highlights: [],
    challenges: "",
    impact: "",
    technologies: ["React"],
  };
}

test.describe("D1 content API", () => {
  test("drops malformed rows instead of crashing the screen", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await bootstrapWithApi(page, async (route, request) => {
      const url = request.url();
      if (url.includes("/v1/visits")) return fulfillJson(route, { total: 1 });
      if (url.includes("/v1/stats")) return fulfillJson(route, { visits: 1 });
      if (isMissionRequest(url)) {
        return fulfillJson(route, {
          missions: [
            {
              id: "x",
              title: "Valid Remote",
              technologies: null,
              planetIds: ["interactron"],
            },
            { title: "no id" },
            null,
          ],
        });
      }
      return fulfillJson(route, { missions: [] });
    });

    await page.locator(".orbit__salto").click();
    await expect(page.locator(".salto")).toBeVisible();
    await expect(page.getByText("Valid Remote")).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("retries the API after a failed request", async ({ page }) => {
    let missionRequests = 0;

    await bootstrapWithApi(page, async (route, request) => {
      const url = request.url();
      if (url.includes("/v1/visits")) return fulfillJson(route, { total: 1 });
      if (url.includes("/v1/stats")) return fulfillJson(route, { visits: 1 });
      if (isMissionRequest(url)) {
        missionRequests += 1;
        if (missionRequests === 1) return route.abort();
        return fulfillJson(route, { missions: [remoteMission("Second Try")] });
      }
      return fulfillJson(route, { missions: [] });
    });

    await openSalto(page);
    await expect(page.getByText("SmartKitchen", { exact: false }).first()).toBeVisible();

    await page.getByRole("button", { name: "Baixar CV" }).click();
    const dialog = page.getByRole("dialog", { name: /Currículo de/ });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);

    // Before plan 003 one Escape also closed SALTO; after it the screen stays
    // open. Handle both so this test keeps covering the API retry.
    if ((await page.locator(".salto").count()) > 0) {
      await page.keyboard.press("Escape");
      await expect(page.locator(".salto")).toHaveCount(0);
    }
    await page.locator(".orbit__salto").click();

    await expect(page.getByText("Second Try")).toBeVisible();
  });

  test("the HUD tech index follows the D1-backed mission list", async ({ page }) => {
    await bootstrapWithApi(page, async (route, request) => {
      const url = request.url();
      if (url.includes("/v1/visits")) return fulfillJson(route, { total: 1 });
      if (url.includes("/v1/stats")) return fulfillJson(route, { visits: 1 });
      if (isMissionRequest(url)) {
        return fulfillJson(route, {
          missions: [
            {
              id: "remote-stack",
              title: "Remote Stack",
              year: "2026",
              role: "Desenvolvedor Full Stack",
              summary: "Remote mission",
              planetIds: ["interactron"],
              technologies: ["Framer Motion"],
            },
          ],
        });
      }
      return fulfillJson(route, { missions: [] });
    });

    await openPlanet(page, "FRONT-END");
    await expect(
      page.locator(".planet-core__tool--button", { hasText: "Framer Motion" }),
    ).toHaveCount(1);
  });

  test("a failed force-reload keeps the good payload", async ({ page }) => {
    let missionRequests = 0;

    await bootstrapWithApi(page, async (route, request) => {
      const url = request.url();
      if (url.includes("/v1/visits")) return fulfillJson(route, { total: 1 });
      if (url.includes("/v1/stats")) return fulfillJson(route, { visits: 1 });
      if (isMissionRequest(url)) {
        missionRequests += 1;
        if (missionRequests === 1) {
          return fulfillJson(route, { missions: [remoteMission("Good Remote")] });
        }
        return route.abort();
      }
      return fulfillJson(route, { missions: [] });
    });

    await openSalto(page);
    await expect(page.getByText("Good Remote")).toBeVisible();

    await page.getByRole("button", { name: "Baixar CV" }).click();
    const dialog = page.getByRole("dialog", { name: /Currículo de/ });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);

    if ((await page.locator(".salto").count()) > 0) {
      await page.keyboard.press("Escape");
      await expect(page.locator(".salto")).toHaveCount(0);
    }
    await page.locator(".orbit__salto").click();

    await expect(page.getByText("Good Remote")).toBeVisible();
  });
});
