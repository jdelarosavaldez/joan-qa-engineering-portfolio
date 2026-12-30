import { test, expect } from "../fixtures/portfolio.fixture";
import { PytestEvidence } from "../pages/components/PytestEvidence";
import { pytestEvidenceData, type PortfolioLanguage } from "../data/test-data";

test("[PF-PYTEST-001] should show verified Pytest metrics and evidence in both languages @regression", async ({ page, portfolio }) => {
  const evidence = new PytestEvidence(page);
  for (const language of ["en", "es"] as const satisfies readonly PortfolioLanguage[]) {
    await portfolio.language.select(language);
    const copy = pytestEvidenceData[language];
    await expect(evidence.heading(language)).toBeVisible();
    await expect(evidence.status).toHaveText(copy.status);
    for (const key of Object.keys(pytestEvidenceData.metrics) as (keyof typeof pytestEvidenceData.metrics)[]) {
      await expect(evidence.metric(key)).toHaveText(pytestEvidenceData.metrics[key]);
    }
    await expect(evidence.runLink(language)).toHaveAttribute("href", pytestEvidenceData.runUrl);
    await expect(evidence.projectStatus(language)).toHaveText(copy.projectStatus);
    await expect(evidence.details).not.toHaveAttribute("open", "");
    await expect(evidence.disclosure).toContainText(copy.details);
    await evidence.disclosure.focus();
    await evidence.disclosure.press("Space");
    await expect(evidence.details).toHaveAttribute("open", "");
    await expect(evidence.details.getByText(copy.snapshot, { exact: false })).toBeVisible();
    await evidence.disclosure.press("Space");
    await expect(evidence.details).not.toHaveAttribute("open", "");
  }
});
