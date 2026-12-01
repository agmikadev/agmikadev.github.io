import { expect, test, type Page } from "@playwright/test";
import {
  API_PATTERN,
  horizontalOverflow,
  measureBox,
  openPlanet,
} from "./helpers";

test.use({ locale: "en-US" });

/** Same deterministic boot as `bootstrap`, but the CLI speaks English. */
async function bootstrapEnglish(page: Page): Promise<void> {
  await page.addInitScript(() => {
    try {
      window.localStorage.setItem("hasSeenOnboarding:v2", "true");
    } catch {
      // Storage can be unavailable; the onboarding is dismissed below anyway.
    }
  });

  await page.route(API_PATTERN, (route) => route.abort());

  await page.goto("/");
  await expect(page.locator(".console")).toBeVisible();
  await expect(page.locator(".console__header")).toContainText(
    "Choose an area",
    { timeout: 15_000 },
  );
}

async function openJump(page: Page): Promise<void> {
  await page.locator(".orbit__salto").click();
  await expect(page.locator(".salto")).toBeVisible();
  await expect(page.locator(".salto__results-count")).toContainText(
    /PROJECTS|PROJETOS/,
  );
  await expect(page.locator(".project-card, .project-row").first()).toBeVisible();
}

test.describe("English locale", () => {
  test("boots in English and reports it on the html element", async ({
    page,
  }) => {
    await bootstrapEnglish(page);

    await expect(page.locator(".console__header")).toContainText(
      "Choose an area",
    );
    await expect
      .poll(() => page.evaluate(() => document.documentElement.lang))
      .toBe("en");
    await expect(page.locator(".orbit__salto")).toContainText("JUMP");
  });

  test("opens a full case with English sections and summary", async ({
    page,
  }) => {
    await bootstrapEnglish(page);
    await openJump(page);

    await page.locator('[data-case-trigger="hellz-dashboard-01"]').click();

    const caseView = page.locator(".project-case");
    await expect(caseView).toBeVisible();
    await expect(caseView).toContainText("WHAT I BUILT");
    await expect(caseView).toContainText("CHALLENGE");
    await expect(caseView).toContainText("IMPACT");
    await expect(caseView).toContainText("DECISIONS & TRADE-OFFS");
    await expect(caseView).toContainText(
      "Stats dashboard for a Ragnarok Origin guild",
    );
    await expect(caseView).toContainText(
      "In use by the guild: 160 players ranked by class and role",
    );
  });

  test("prints an English CV with translated experience", async ({ page }) => {
    await bootstrapEnglish(page);

    await page.getByRole("button", { name: "Download CV" }).click();

    const dialog = page.getByRole("dialog", { name: /Resume of/ });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Full Stack Developer");
    await expect(dialog).toContainText("Present");
    await expect(dialog).toContainText("Experience");
    await expect(dialog).toContainText(
      "B.Sc. in Digital Systems and Media",
    );
    await expect(page.getByRole("button", { name: "SAVE PDF" })).toBeEnabled();
  });

  test("switches back to Portuguese and persists the choice", async ({
    page,
  }) => {
    await bootstrapEnglish(page);

    await page.getByRole("radio", { name: "Português" }).click();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.lang))
      .toBe("pt-BR");

    await openJump(page);
    await page.locator('[data-case-trigger="hellz-dashboard-01"]').click();
    await expect(page.locator(".project-case")).toContainText("O QUE FOI FEITO");

    // The language change must not break the history stack behind the screen:
    // Escape closes the case, then JUMP (which pops history.state).
    await page.keyboard.press("Escape");
    await expect(page.locator(".project-case")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.locator(".salto")).toHaveCount(0);
    await expect(page.locator(".orbit__salto")).toBeVisible();

    await page.reload();
    await expect(page.locator(".console")).toBeVisible();
    await expect(page.locator(".console__header")).toContainText(
      "Escolha uma área",
      { timeout: 15_000 },
    );
    await expect
      .poll(() => page.evaluate(() => document.documentElement.lang))
      .toBe("pt-BR");
  });
});

for (const viewport of [
  { width: 1024, height: 800 },
  { width: 768, height: 900 },
]) {
  test.describe(`English layout @ ${viewport.width}`, () => {
    test.use({ viewport });

    test("English labels do not overflow the console, JUMP or the HUD", async ({
      page,
    }) => {
      await bootstrapEnglish(page);

      const stage = await measureBox(page, ".console__stage");
      expect(stage).not.toBeNull();
      expect(stage!.width).toBeGreaterThan(0);
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      expect(await horizontalOverflow(page, ".console__body")).toBeLessThanOrEqual(
        0,
      );

      await openJump(page);
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      expect(await horizontalOverflow(page, ".salto__list")).toBeLessThanOrEqual(
        0,
      );
      await expect(page.locator(".salto__area-filters")).toBeVisible();
      await expect(page.locator(".salto__search input")).toHaveAttribute(
        "placeholder",
        "Search projects, tech or role...",
      );

      await page.keyboard.press("Escape");
      await expect(page.locator(".salto")).toHaveCount(0);

      await openPlanet(page, "FRONT-END");
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      await expect(page.locator(".planet-hud__back")).toBeVisible();
      await expect(page.locator(".planet-core")).toBeVisible();
    });
  });
}
