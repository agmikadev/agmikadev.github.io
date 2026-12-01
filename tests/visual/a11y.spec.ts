import { expect, test } from "@playwright/test";
import { API_PATTERN, bootstrap, openPlanet, openSalto } from "./helpers";

test.use({ reducedMotion: "no-preference" });

test.describe("keyboard navigation", () => {
  test("the AI belt is tabbable, opens with Enter and restores focus", async ({ page }) => {
    await bootstrap(page);

    const belt = page.locator(".orbit__belt-hitbox");
    await expect(belt).toHaveAttribute("tabindex", "0");
    await expect(belt).toHaveAttribute("role", "button");

    await belt.focus();
    await expect(belt).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(page.locator('.planet-hud[data-variant="belt"]')).toBeVisible();
    await expect(page.locator(".planet-hud__back")).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(page.locator(".planet-hud")).toHaveCount(0);
    await expect(belt).toBeFocused();
  });

  test("the AI belt lists the five AI-tagged missions", async ({ page }) => {
    await bootstrap(page);

    const belt = page.locator(".orbit__belt-hitbox");
    await belt.focus();
    await page.keyboard.press("Enter");

    await expect(page.locator('.planet-hud[data-variant="belt"]')).toBeVisible();
    await expect(page.locator(".planet-hud .project-card")).toHaveCount(5);
  });

  test("a planet opens with Enter and Escape restores focus", async ({ page }) => {
    await bootstrap(page);

    const planet = page.locator('.orbit__planet[data-planet-id="interactron"]');
    await expect(planet).toHaveAttribute("role", "button");

    await planet.focus();
    await page.keyboard.press("Enter");

    await expect(page.locator('.planet-hud[data-variant="planet"]')).toBeVisible();
    await expect(page.locator(".planet-hud__back")).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(page.locator(".planet-hud")).toHaveCount(0);
    await expect(planet).toBeFocused();
  });

  test("SALTO closes with Escape and restores focus to its trigger", async ({ page }) => {
    await bootstrap(page);

    const trigger = page.locator(".orbit__salto");
    await trigger.focus();
    await page.keyboard.press("Enter");

    await expect(page.locator(".salto")).toBeVisible();
    await expect(page.locator(".salto__back")).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(page.locator(".salto")).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test("Escape closes the CV before the project case behind it", async ({ page }) => {
    await bootstrap(page);
    await openSalto(page);

    await page.locator(".project-card__expand").first().click();
    await expect(page.locator(".project-case")).toBeVisible();

    await page.getByRole("button", { name: "Baixar CV" }).click();
    const dialog = page.getByRole("dialog", { name: /Currículo de/ });
    await expect(dialog).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(page.locator(".project-case")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.locator(".project-case")).toHaveCount(0);
    await expect(page.locator(".salto")).toBeVisible();
  });

  test("Escape closes the CV without closing the planet HUD", async ({ page }) => {
    await bootstrap(page);
    await openPlanet(page, "FRONT-END");

    await page.getByRole("button", { name: "Baixar CV" }).click();
    const dialog = page.getByRole("dialog", { name: /Currículo de/ });
    await expect(dialog).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(page.locator(".planet-hud")).toBeVisible();
  });

  test("Escape in a non-empty search box keeps SALTO open", async ({ page }) => {
    await bootstrap(page);
    await openSalto(page);

    const search = page.locator(".salto__search input");
    await search.fill("react");
    await page.keyboard.press("Escape");

    await expect(page.locator(".salto")).toBeVisible();
  });

  test("SALTO opened from a HUD restores focus to the HUD back control", async ({ page }) => {
    await bootstrap(page);
    await openPlanet(page, "FRONT-END");

    await page.locator(".planet-hud .project-card__tag--button").first().click();
    await expect(page.locator(".salto")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.locator(".planet-hud")).toBeVisible();
    await expect(page.locator(".planet-hud__back")).toBeFocused();
  });
});

test.describe("external link affordance", () => {
  test("external links show an arrow and announce the new tab", async ({ page }) => {
    await bootstrap(page);

    const socials = page.locator('.social-icon-btn[target="_blank"]');
    const socialCount = await socials.count();
    expect(socialCount).toBeGreaterThanOrEqual(2);

    for (let index = 0; index < socialCount; index += 1) {
      const link = socials.nth(index);
      const href = await link.getAttribute("href");
      if (!href?.startsWith("http")) continue;

      await expect(link.locator(".social-icon-btn__external")).toHaveCount(1);
      await expect(link).toHaveAttribute("aria-label", /abre em nova aba/);
    }

    const email = page.locator('.social-icon-btn[href^="mailto:"]');
    await expect(email.locator(".social-icon-btn__external")).toHaveCount(0);

    await openSalto(page);
    const projectLinks = page.locator(".salto .project-card__link, .salto .project-row__link");
    expect(await projectLinks.count()).toBeGreaterThan(0);
    await expect(projectLinks.first().locator(".external-link-icon")).toHaveCount(1);
    await expect(projectLinks.first()).toHaveAttribute("aria-label", /abre em nova aba/);
  });
});

test.describe("onboarding keyboard dismissal", () => {
  test("Escape hides the card and the choice persists after reload", async ({ page }) => {
    await page.route(API_PATTERN, (route) => route.abort());
    await page.goto("/");
    await page.evaluate(() => localStorage.removeItem("hasSeenOnboarding:v2"));
    await page.reload();

    await expect(page.locator(".onboarding-overlay")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".onboarding-overlay")).toHaveCount(0);

    await page.reload();
    await expect(page.locator(".onboarding-overlay")).toHaveCount(0);
  });

  test("VER PROJETOS opens SALTO and dismisses the card", async ({ page }) => {
    await page.route(API_PATTERN, (route) => route.abort());
    await page.goto("/");
    await page.evaluate(() => localStorage.removeItem("hasSeenOnboarding:v2"));
    await page.reload();

    await expect(page.locator(".onboarding-overlay")).toBeVisible();
    await page.getByRole("button", { name: "VER PROJETOS" }).click();

    await expect(page.locator(".salto")).toBeVisible();
    await expect(page.locator(".onboarding-overlay")).toHaveCount(0);
  });
});

test.describe("reduced motion", () => {
  test.describe("with reduce", () => {
    test.use({ reducedMotion: "reduce" });

    test("the orbit renders once and stops moving", async ({ page }) => {
      await bootstrap(page);

      expect(
        await page.evaluate(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches),
      ).toBe(true);

      const planet = page.locator('.orbit__planet[data-planet-id="interactron"]');
      const readTransform = () => planet.evaluate((element) => getComputedStyle(element).transform);

      await expect.poll(() => readTransform(), { timeout: 5000 }).not.toBe("none");
      const first = await readTransform();

      // Absence of change: the only deliberate fixed wait left (the orbit is
      // stopped by design under reduced motion).
      await page.waitForTimeout(500);
      const second = await readTransform();

      expect(second).toBe(first);
    });

    test("the AI belt renders its nodes under reduced motion", async ({ page }) => {
      const pageErrors: string[] = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));

      await bootstrap(page);

      const belt = page.locator(".orbit__belt-hitbox");
      await belt.focus();
      await page.keyboard.press("Enter");

      const container = page.locator(".planet-hud__planet-3d");
      await expect(page.locator(".planet-hud__planet canvas")).toBeAttached();

      // The component exposes the instance-buffer positions it actually wrote.
      await expect
        .poll(() => container.getAttribute("data-belt-node-positions"), {
          timeout: 5000,
        })
        .not.toBeNull();
      const nodeCount = Number(await container.getAttribute("data-belt-nodes"));
      const distinctPositions = Number(await container.getAttribute("data-belt-node-positions"));

      expect(nodeCount).toBeGreaterThan(2);
      expect(distinctPositions).toBeGreaterThan(1);
      expect(pageErrors).toEqual([]);
    });
  });
  test.describe("without reduce", () => {
    test.use({ reducedMotion: "no-preference" });

    test("the orbit keeps moving", async ({ page }) => {
      await bootstrap(page);

      const planet = page.locator('.orbit__planet[data-planet-id="interactron"]');
      const readTransform = () => planet.evaluate((element) => getComputedStyle(element).transform);

      const first = await readTransform();
      await expect.poll(readTransform, { timeout: 5000 }).not.toBe(first);
    });
  });
});
