import { type Locator, type Page } from "@playwright/test";
import { pytestEvidenceData, type PortfolioLanguage } from "../../data/test-data";

export class PytestEvidence {
  readonly root: Locator;
  readonly status: Locator;
  readonly details: Locator;
  readonly disclosure: Locator;
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.root = page.locator("#pytest-evidence");
    this.status = this.root.locator(".qa-status");
    this.details = this.root.locator("details");
    this.disclosure = this.details.locator("summary");
  }

  heading(language: PortfolioLanguage): Locator {
    return this.root.getByRole("heading", { name: pytestEvidenceData[language].heading });
  }

  runLink(language: PortfolioLanguage): Locator {
    return this.root.getByRole("link", { name: pytestEvidenceData[language].runLink });
  }

  metric(name: keyof typeof pytestEvidenceData.metrics): Locator {
    return this.root.locator(`#pytest-${name}`);
  }

  projectStatus(language: PortfolioLanguage): Locator {
    return this.page.locator(".pipeline-item").filter({
      has: this.page.getByRole("heading", { name: pytestEvidenceData[language].projectTitle }),
    }).locator(".project-status");
  }
}
