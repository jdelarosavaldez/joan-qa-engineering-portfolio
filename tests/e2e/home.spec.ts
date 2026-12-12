import { test, expect } from "../fixtures/portfolio.fixture";
import { portfolioTestData } from "../data/test-data";

test("[PF-HOME-001] should show Joan and the English portfolio introduction by default @smoke", async ({ portfolio, page }) => {
  await expect(page).toHaveTitle(portfolioTestData.en.title);
  await expect(portfolio.title).toBeVisible();
  await expect(portfolio.role).toHaveText(portfolioTestData.en.role);
  await expect(portfolio.introduction).toContainText(portfolioTestData.en.intro);
  await expect(portfolio.language.option("en")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("main")).toBeVisible();
});

test("[PF-NAV-001] should open the Experience section when activated with Enter @regression", async ({ portfolio, page }) => {
  await portfolio.experienceLink().focus();
  await expect(portfolio.experienceLink()).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/#cv$/);
  await expect(portfolio.experience.heading(portfolioTestData.en.experienceHeading)).toBeVisible();
});
