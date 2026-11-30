import { expect, test } from "@playwright/test";
import { bootstrap, openPlanet, openSalto } from "./helpers";

test.describe("in-app history navigation", () => {
  test("browser back closes SALTO instead of leaving the site", async ({
    page,
  }) => {
    await bootstrap(page);
    await openSalto(page);

    await page.evaluate(() => history.back());

    await expect(page.locator(".salto")).toHaveCount(0);
    await expect(page.locator(".orbit__salto")).toBeVisible();
    await expect(page.locator(".orbit__salto")).toBeFocused();
  });

  test("browser back closes the planet HUD", async ({ page }) => {
    await bootstrap(page);
    await openPlanet(page, "FRONT-END");

    await page.evaluate(() => history.back());

    await expect(page.locator(".planet-hud")).toHaveCount(0);
    await expect(page.locator(".orbit__salto")).toBeVisible();
    await expect(
      page.locator('.orbit__planet[data-planet-id="interactron"]'),
    ).toBeFocused();
  });

  test("back from SALTO opened inside the HUD returns to the HUD", async ({
    page,
  }) => {
    await bootstrap(page);
    await openPlanet(page, "FRONT-END");

    await page.locator(".planet-hud .project-card__tag--button").first().click();
    await expect(page.locator(".salto")).toBeVisible();

    await page.evaluate(() => history.back());

    await expect(page.locator(".planet-hud")).toBeVisible();
    await expect(page.locator(".salto")).toHaveCount(0);
  });

  test("a CORE chip opens SALTO filtered by that technology", async ({
    page,
  }) => {
    await bootstrap(page);
    await openPlanet(page, "FRONT-END");

    const chip = page.locator(".planet-core__tool--button").first();
    const technology = (await chip.textContent())?.trim() ?? "";
    expect(technology.length).toBeGreaterThan(0);

    await chip.click();
    await expect(page.locator(".salto")).toBeVisible();
    await expect(page.locator(".salto__filter-chip")).toContainText(technology);

    await page.evaluate(() => history.back());
    await expect(page.locator(".planet-hud")).toBeVisible();
    await expect(page.locator(".salto")).toHaveCount(0);
  });

  test("planets keep their positions after closing the HUD under reduced motion", async ({
    page,
  }) => {
    await bootstrap(page);

    const firstPlanet = page.locator(".orbit__planet").first();
    await firstPlanet.focus();
    await firstPlanet.press("Enter");
    await expect(page.locator(".planet-hud")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.locator(".planet-hud")).toHaveCount(0);

    await expect
      .poll(() =>
        page.$$eval(".orbit__planet", (elements) =>
          elements.every((element) =>
            (element as HTMLElement).style.transform.includes("translate3d"),
          ),
        ),
      )
      .toBe(true);

    const centers = await page.$$eval(".orbit__planet", (elements) =>
      elements.map((element) => {
        const rect = element.getBoundingClientRect();
        return Math.round(rect.x + rect.width / 2);
      }),
    );
    expect(new Set(centers).size).toBeGreaterThan(1);

    const hitboxPath = await page
      .locator(".orbit__belt-hitbox")
      .getAttribute("d");
    expect(hitboxPath?.length ?? 0).toBeGreaterThan(0);
  });

  test("the planet HUD loads the 3D without a third-party HDR", async ({
    page,
  }) => {
    await bootstrap(page);

    const urls: string[] = [];
    page.on("request", (request) => urls.push(request.url()));

    await openPlanet(page, "FRONT-END");
    await expect(page.locator(".planet-hud__planet canvas")).toBeAttached();

    expect(urls.some((url) => url.includes("githack"))).toBe(false);
  });
});
