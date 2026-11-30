import { test, expect } from "../fixtures/portfolio.fixture";
import { type Page } from "@playwright/test";

const successfulFeed = {
  schemaVersion: 2,
  latestRun: {
    runId: "9001", runNumber: 21, status: "success", completedAt: "2026-11-24T21:20:17.000Z",
    commit: "b9bac30", passed: 3, failed: 0, skipped: 0, flaky: 0, total: 3, durationMs: 42000,
    actionsUrl: "https://github.com/jdelarosavaldez/joan-qa-engineering-portfolio/actions/runs/9001",
    cases: [
      { caseId: "PF-HOME-001", title: "loads the portfolio", status: "passed", durationMs: 1200 },
      { caseId: "PF-QA-001", title: "shows a pending empty state", status: "passed", durationMs: 600 },
      { caseId: "PF-A11Y-001", title: "passes the English accessibility scan", status: "passed", durationMs: 900 },
    ],
  },
  history: [
    { runId: "9001", runNumber: 21, status: "success", completedAt: "2026-11-24T21:20:17.000Z", actionsUrl: "https://github.com/jdelarosavaldez/joan-qa-engineering-portfolio/actions/runs/9001" },
    { runId: "9000", runNumber: 20, status: "failure", completedAt: "2026-11-24T20:20:17.000Z", actionsUrl: "https://github.com/jdelarosavaldez/joan-qa-engineering-portfolio/actions/runs/9000" },
  ],
};
const mixedStatusFeed = {
  ...successfulFeed,
  latestRun: {
    ...successfulFeed.latestRun, status: "failure", passed: 1, failed: 1, skipped: 1, flaky: 1, total: 4,
    cases: [
      { caseId: "PF-QA-011", title: "keeps a successful case", status: "passed", durationMs: 100 },
      { caseId: "PF-QA-012", title: "reports a failed case", status: "failed", durationMs: 220 },
      { caseId: "PF-QA-013", title: "reports a skipped case", status: "skipped", durationMs: 0 },
      { caseId: "PF-QA-014", title: "reports a flaky retry", status: "flaky", durationMs: 500 },
    ],
  },
};
async function publishFeed(page: Page, feed: unknown) {
  await page.route("**/data/qa-lab-results.json", (route) => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify(feed),
  }));
}

test("[PF-QA-001] should show Pending and em-dash metrics before CI evidence exists @smoke", async ({ portfolio, page, qaLab }) => {
  await publishFeed(page, { schemaVersion: 2, latestRun: null, history: [] });
  await qaLab.reload();
  await expect(qaLab.heading).toBeVisible();
  await expect(qaLab.status).toHaveText("Pending");
  await expect(qaLab.runDetails).toBeHidden();
  await expect(qaLab.runMeta).toBeVisible();
  await expect(qaLab.runMeta).toHaveText("Waiting for a published CI result.");
  await expect(qaLab.passed).toBeVisible();
  await expect(qaLab.passed).toHaveText("—");
  await expect(qaLab.failed).toHaveText("—");
  await expect(qaLab.skipped).toHaveText("—");
  await expect(qaLab.flaky).toHaveText("—");
  await expect(qaLab.duration).toHaveText("—");
  await expect(qaLab.runDetailsToggle).toBeHidden();
  await expect(qaLab.passed).toBeVisible();
  await expect(qaLab.passed).toHaveText("—");
  await expect(qaLab.failed).toHaveText("—");
  await expect(qaLab.skipped).toHaveText("—");
  await expect(qaLab.flaky).toHaveText("—");
  await expect(qaLab.duration).toHaveText("—");
  await expect(qaLab.chart).toBeHidden();
  await expect(qaLab.runAction).toHaveAttribute("href", /actions\/workflows\/portfolio-quality\.yml$/);
  await expect(portfolio.title).toBeVisible();
});

test("[PF-QA-002] should keep latest-run metrics visible and reveal execution details with the keyboard @regression", async ({ portfolio, page, qaLab }) => {
  await publishFeed(page, successfulFeed);
  await qaLab.reload();
  await expect(page.getByRole("heading", { name: "Portfolio Playwright · latest run", level: 3 })).toBeVisible();
  await expect(qaLab.status).toHaveAttribute("role", "status");
  await expect(qaLab.status.locator("xpath=ancestor::summary")).toHaveCount(0);
  await expect(qaLab.status).toHaveText("Passed");
  await expect(qaLab.runMeta).toContainText("#21");
  await expect(qaLab.runMeta).toContainText("Nov");
  await expect(qaLab.runDetailsToggle).toContainText("Show portfolio Playwright cases");
  await expect(qaLab.runDetails).not.toHaveAttribute("open", "");
  await expect(qaLab.passed).toBeVisible();
  await expect(qaLab.passed).toHaveText("3");
  await expect(qaLab.failed).toHaveText("0");
  await expect(qaLab.skipped).toHaveText("0");
  await expect(qaLab.flaky).toHaveText("0");
  await expect(qaLab.duration).toContainText("42");
  await expect(qaLab.chart).toBeHidden();
  await expect(qaLab.chart).toBeHidden();
  await qaLab.runDetailsToggle.focus();
  await qaLab.runDetailsToggle.press("Space");
  await expect(qaLab.runDetails).toHaveAttribute("open", "");
  await expect(qaLab.passed).toHaveText("3");
  await expect(qaLab.failed).toHaveText("0");
  await expect(qaLab.skipped).toHaveText("0");
  await expect(qaLab.flaky).toHaveText("0");
  await expect(qaLab.duration).toContainText("42");
  await expect(qaLab.chart).toBeVisible();
  await expect(qaLab.caseList.getByRole("listitem")).toHaveCount(3);
  await expect(qaLab.caseRow("PF-HOME-001")).toContainText("loads the portfolio");
  await qaLab.expandHistory();
  await expect(qaLab.historyPanel).toHaveAttribute("open", "");
  await expect(qaLab.history.getByRole("listitem")).toHaveCount(2);
  await portfolio.language.option("es").click();
  await expect(qaLab.status).toHaveText("Aprobado");
  await expect(qaLab.heading).toHaveText("Laboratorio de QA");
  await expect(page.getByRole("heading", { name: "Playwright del portafolio · última ejecución", level: 3 })).toBeVisible();
  await expect(qaLab.caseRow("PF-HOME-001")).toContainText("Aprobado");
  await expect(qaLab.chart).toHaveAttribute("aria-label", /Resultados de CI/);
  expect(await qaLab.chartAxisLabelsClearGridline()).toBe(true);
  await qaLab.runDetailsToggle.press("Space");
  await expect(qaLab.runDetails).not.toHaveAttribute("open", "");
  await expect(qaLab.passed).toBeVisible();
});

test("[PF-QA-003] should remain Pending until a completed CI run is published @regression", async ({ portfolio, page, qaLab }) => {
  const githubRequests: string[] = [];
  page.on("request", (request) => { if (request.url().startsWith("https://api.github.com/")) githubRequests.push(request.url()); });
  await publishFeed(page, { schemaVersion: 2, latestRun: null, history: [] });
  await qaLab.reload();
  await expect(qaLab.status).toHaveText("Pending");
  await expect(qaLab.runDetails).toBeHidden();
  await expect(qaLab.runMeta).toHaveText("Waiting for a published CI result.");
  await expect(qaLab.pendingMessage).toBeHidden();
  await expect(qaLab.caseEmpty).toBeHidden();
  expect(githubRequests).toEqual([]);
});

test("[PF-QA-004] should keep malformed public data out of displayed results @regression", async ({ portfolio, qaLab, page }) => {
  await page.route("**/data/qa-lab-results.json", (route) => route.fulfill({ status: 200, contentType: "application/json", body: "{malformed" }));
  await qaLab.reload();
  await expect(qaLab.status).toHaveText("Pending");
  await expect(qaLab.runDetails).toBeHidden();
  await expect(qaLab.runMeta).toHaveText("The published result is not available yet.");
  await expect(qaLab.chart).toBeHidden();
});

test("[PF-QA-005] should localize the empty published-feed state @regression", async ({ portfolio, page, qaLab }) => {
  await page.route("**/data/qa-lab-results.json", (route) => route.fulfill({ status: 404, body: "" }));
  await qaLab.reload();
  await expect(qaLab.status).toHaveText("Pending");
  await portfolio.language.option("es").click();
  await expect(qaLab.status).toHaveText("Pendiente");
  await expect(qaLab.runDetails).toBeHidden();
  await expect(qaLab.runMeta).toHaveText("Esperando un resultado publicado de CI.");
  await expect(qaLab.runEvidence).toBeHidden();
});

test("[PF-QA-006] should exclude unsafe links from recent CI history @regression", async ({ portfolio, page, qaLab }) => {
  await publishFeed(page, { ...successfulFeed, history: [successfulFeed.history[0],
    { runNumber: 99, status: "cancelled", actionsUrl: "https://github.com/jdelarosavaldez/joan-qa-engineering-portfolio/actions/runs/99" },
    { runNumber: 98, status: "failure", actionsUrl: "https://example.com/not-github" },
    { runNumber: 97, status: "success", actionsUrl: null },
  ] });
  await qaLab.reload();
  await qaLab.expandRunDetails();
  await qaLab.expandHistory();
  await expect(qaLab.history.getByRole("listitem")).toHaveCount(1);
  await expect(qaLab.history.getByRole("link")).toHaveAttribute("href", /9001$/);
});

test("[PF-QA-007] should pair semantic status colors with readable labels and metric values @regression", async ({ portfolio, page, qaLab }) => {
  await publishFeed(page, mixedStatusFeed);
  await qaLab.reload();
  await qaLab.expandRunDetails();
  await expect(qaLab.failed).toHaveCSS("color", "rgb(255, 187, 175)");
  await expect(qaLab.caseRow("PF-QA-011").locator(".qa-case-status")).toHaveText("Passed");
  await expect(qaLab.caseRow("PF-QA-012").locator(".qa-case-status")).toHaveText("Failed");
  await expect(qaLab.caseRow("PF-QA-013").locator(".qa-case-status")).toHaveText("Skipped");
  await expect(qaLab.caseRow("PF-QA-014").locator(".qa-case-status")).toHaveText("Flaky");
  await expect(qaLab.caseRow("PF-QA-011").locator(".qa-case-status")).toHaveCSS("color", "rgb(183, 228, 199)");
  await expect(qaLab.caseRow("PF-QA-012").locator(".qa-case-status")).toHaveCSS("color", "rgb(255, 187, 175)");
  await expect(qaLab.caseRow("PF-QA-013").locator(".qa-case-status")).toHaveCSS("color", "rgb(213, 215, 207)");
  await expect(qaLab.caseRow("PF-QA-014").locator(".qa-case-status")).toHaveCSS("color", "rgb(255, 224, 138)");
});

test("[PF-QA-008] should render markup-like titles as text without mobile overflow @regression", async ({ portfolio, page, qaLab }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const longTitle = "<img src=x onerror=alert(1)> " + "long case title ".repeat(15);
  const cases = Array.from({ length: 32 }, (_, index) => ({
    caseId: `PF-UI-${String(index + 1).padStart(3, "0")}`,
    title: index === 0 ? longTitle : `responsive test case ${index + 1}`,
    status: "passed", durationMs: 300 + index,
  }));
  await publishFeed(page, { ...successfulFeed, latestRun: { ...successfulFeed.latestRun, passed: 32, total: 32, cases } });
  await qaLab.reload();
  await qaLab.expandRunDetails();
  await expect(qaLab.caseList.getByRole("listitem")).toHaveCount(32);
  await expect(qaLab.caseRow("PF-UI-001")).toContainText(longTitle.slice(0, 180));
  await expect(qaLab.caseList.locator("img")).toHaveCount(0);
  const { viewportWidth, documentWidth } = await page.evaluate(() => ({ viewportWidth: document.documentElement.clientWidth, documentWidth: document.documentElement.scrollWidth }));
  expect(documentWidth).toBeLessThanOrEqual(viewportWidth + 1);
});

test("[PF-TY-001] should publish the latest completed TestYard run and link to its Actions evidence @smoke", async ({ portfolio, page, qaLab }) => {
  const testyardRun = {
    runNumber: 5, status: "success", completedAt: "2026-11-30T18:29:22.000Z", commit: "b65fcd3",
    actionsUrl: "https://github.com/jdelarosavaldez/qa-practice-testyard/actions/runs/46484609155",
    passed: 8, failed: 0, skipped: 0, flaky: 0, total: 8, durationMs: 4810,
    cases: [
      { caseId: "TC-UI-001", title: "Add an in-stock product to an empty cart and apply free shipping", status: "passed", durationMs: 900 },
      { caseId: "TC-UI-002", title: "Charge shipping below the free-shipping threshold", status: "passed", durationMs: 850 },
      { caseId: "TC-UI-003", title: "Apply free shipping at the threshold", status: "passed", durationMs: 820 },
      { caseId: "TC-UI-004", title: "Keep free shipping above the threshold", status: "passed", durationMs: 810 },
      { caseId: "TC-API-001", title: "Keep a created user visible only in its sandbox", status: "passed", durationMs: 430 },
      { caseId: "TC-API-002", title: "Accept a user name at the 100-character limit", status: "passed", durationMs: 400 },
      { caseId: "TC-API-003", title: "Reject a user name one character above the limit", status: "passed", durationMs: 380 },
      { caseId: "TC-API-004", title: "Reject a user request with required fields missing", status: "passed", durationMs: 220 },
    ],
  };
  const previousRun = {
    runNumber: 4, status: "success", completedAt: "2026-11-29T18:29:22.000Z",
    actionsUrl: "https://github.com/jdelarosavaldez/qa-practice-testyard/actions/runs/46484609154",
  };
  await publishFeed(page, { ...successfulFeed, schemaVersion: 3, testyard: { latestRun: testyardRun, history: [testyardRun, previousRun] } });
  await qaLab.reload();
  void portfolio;
  await expect(page.locator("#testyard-status")).toHaveText("Passed");
  await expect(page.locator("#testyard-meta")).toContainText("#5");
  await expect(page.locator("#testyard-meta")).toContainText("b65fcd3");
  await expect(page.locator("#testyard-metrics")).toBeVisible();
  await expect(page.locator("#testyard-passed")).toHaveText("8");
  await expect(page.locator("#testyard-failed")).toHaveText("0");
  await expect(page.locator("#testyard-total")).toHaveText("8");
  await expect(page.getByRole("heading", { name: "TestYard · UI + API latest run", level: 3 })).toBeVisible();
  await expect(page.locator("#testyard-run-details")).toBeVisible();
  await expect(page.locator("#testyard-run-details")).not.toHaveAttribute("open", "");
  await expect(page.locator("#testyard-run-link")).toHaveAttribute("href", testyardRun.actionsUrl);
  await expect(page.locator("#testyard-case-list")).toBeHidden();
  await page.locator("#testyard-run-details").locator("summary").click();
  await expect(page.locator("#testyard-case-list li")).toHaveCount(8);
  await expect(page.locator("#testyard-case-list")).toContainText("TC-UI-001");
  await expect(page.locator("#testyard-case-list")).toContainText("TC-API-001");
  await expect(page.locator(".testyard-links a")).toHaveCount(2);
  await expect(page.locator(".testyard-links a").nth(0)).toHaveAttribute("href", "https://github.com/jdelarosavaldez/qa-practice-testyard/blob/develop/docs/test-plan.md");
  await expect(page.locator(".testyard-links a").nth(1)).toHaveAttribute("href", "https://github.com/jdelarosavaldez/qa-practice-testyard/tree/develop/features");
  await page.locator("#testyard-history").locator("summary").click();
  await expect(page.locator("#testyard-history-list li")).toHaveCount(1);
  await expect(page.locator("#testyard-history-list a")).toContainText("Run #4");
  await expect(page.locator("#testyard-history-list a")).toHaveAttribute("href", previousRun.actionsUrl);
  await expect(page.locator("#testyard-history-list a")).not.toHaveAttribute("href", testyardRun.actionsUrl);
});

test("[PF-TY-002] should show failed TestYard runs and reject unsafe history links @regression", async ({ portfolio, page, qaLab }) => {
  const failed = {
    runNumber: 5, status: "failure", completedAt: "2026-11-30T19:00:00.000Z",
    actionsUrl: "https://github.com/jdelarosavaldez/qa-practice-testyard/actions/runs/555",
    passed: 1, failed: 1, skipped: 0, flaky: 0, total: 2, durationMs: 3000,
    cases: [
      { caseId: "TC-API-002", title: "Accept a user name at the 100-character limit", status: "passed", durationMs: 800 },
      { caseId: "TC-API-003", title: "Reject an over-limit user name", status: "failed", durationMs: 1200 },
    ],
  };
  await publishFeed(page, { ...successfulFeed, schemaVersion: 3, testyard: { latestRun: failed, history: [failed, {
    runNumber: 4, status: "failure", actionsUrl: "https://github.com/jdelarosavaldez/qa-practice-testyard/actions/runs/554",
  }, {
    runNumber: 6, status: "failure", actionsUrl: "https://example.com/not-github",
  }] } });
  await qaLab.reload();
  void portfolio;
  await expect(page.locator("#testyard-status")).toHaveText("Failed");
  await expect(page.locator("#testyard-failed")).toHaveText("1");
  await page.locator("#testyard-run-details").locator("summary").click();
  await expect(page.locator("#testyard-case-list .qa-case-status")).toHaveText(["Passed", "Failed"]);
  await page.locator("#testyard-history").locator("summary").click();
  await expect(page.locator("#testyard-history-list li")).toHaveCount(1);
});

test("[PF-TY-003] should keep TestYard pending when no completed run has been published @regression", async ({ portfolio, page, qaLab }) => {
  await publishFeed(page, { ...successfulFeed, schemaVersion: 3, testyard: { latestRun: null, history: [] } });
  await qaLab.reload();
  void portfolio;
  await expect(page.locator("#testyard-status")).toHaveText("Pending");
  await expect(page.locator("#testyard-meta")).toHaveText("Waiting for a published TestYard CI result.");
  await expect(page.locator("#testyard-metrics")).toBeHidden();
  await expect(page.locator("#testyard-case-list li")).toHaveCount(0);
  await expect(page.locator("#testyard-case-empty")).toHaveText("Case details will appear after a TestYard run completes.");
  await page.locator("#testyard-history").locator("summary").click();
  await expect(page.locator("#testyard-history-empty")).toHaveText("No earlier runs are available yet.");
});

test("[PF-TY-004] should render TestYard cases as sanitized text and reject malformed rows @regression", async ({ portfolio, page, qaLab }) => {
  const latestRun = {
    runNumber: 5, status: "success", actionsUrl: "https://github.com/jdelarosavaldez/qa-practice-testyard/actions/runs/555",
    passed: 3, failed: 0, skipped: 0, flaky: 0, total: 3,
    cases: [
      { caseId: "TC-UI-001", title: "<img src=x onerror=alert(1)>", status: "passed", durationMs: 10 },
      { caseId: "TC-BAD-001", title: "Bad case ID", status: "passed", durationMs: 10 },
      { caseId: "TC-UI-002", title: "Invalid status", status: "unknown", durationMs: 10 },
      { caseId: "TC-UI-003", title: "\u0000\u0001", status: "passed", durationMs: 10 },
    ],
  };
  await publishFeed(page, { ...successfulFeed, schemaVersion: 3, testyard: { latestRun, history: [latestRun] } });
  await qaLab.reload();
  void portfolio;
  await page.locator("#testyard-run-details").locator("summary").click();
  await expect(page.locator("#testyard-case-list li")).toHaveCount(1);
  await expect(page.locator("#testyard-case-list")).toContainText("<img src=x onerror=alert(1)>");
  await expect(page.locator("#testyard-case-list img")).toHaveCount(0);
});

test("[PF-TY-005] should explain when a completed TestYard run has no published case summary @regression", async ({ portfolio, page, qaLab }) => {
  const latestRun = {
    runNumber: 5, status: "success", actionsUrl: "https://github.com/jdelarosavaldez/qa-practice-testyard/actions/runs/555",
  };
  await publishFeed(page, { ...successfulFeed, schemaVersion: 3, testyard: { latestRun, history: [latestRun] } });
  await qaLab.reload();
  void portfolio;
  await expect(page.locator("#testyard-status")).toHaveText("Passed");
  await expect(page.locator("#testyard-metrics")).toBeHidden();
  await page.locator("#testyard-run-details").locator("summary").click();
  await expect(page.locator("#testyard-case-list li")).toHaveCount(0);
  await expect(page.locator("#testyard-case-empty")).toHaveText("Detailed case results have not been published for this run yet.");
});

test("[PF-QA-009] should show no sample rows when published case details are unavailable @regression", async ({ portfolio, page, qaLab }) => {
  await publishFeed(page, { ...successfulFeed, latestRun: { ...successfulFeed.latestRun, cases: [] } });
  await qaLab.reload();
  await qaLab.expandRunDetails();
  await expect(qaLab.caseList.getByRole("listitem")).toHaveCount(0);
  await expect(qaLab.caseList).toHaveAttribute("tabindex", "-1");
  await expect(qaLab.caseEmpty).toHaveText("No case details are included in this published run.");
});

test("[PF-QA-010] should reject malformed titles and render accepted titles as text @regression", async ({ portfolio, page, qaLab }) => {
  await publishFeed(page, { ...successfulFeed, latestRun: { ...successfulFeed.latestRun, cases: [
    { caseId: "<img>", title: "<script>alert(1)</script>", status: "running", durationMs: -4 },
    { caseId: "PF-QA-010-BLANK", title: "\u0001\u0002", status: "passed", durationMs: 1 },
    { caseId: "PF-QA-010", title: "<b>safe text</b>", status: "passed", durationMs: 5 },
  ] } });
  await qaLab.reload();
  await qaLab.expandRunDetails();
  await expect(qaLab.caseList.getByRole("listitem")).toHaveCount(1);
  await expect(qaLab.caseCount).toHaveText("1 test case");
  await expect(qaLab.caseRow("PF-QA-010")).toContainText("<b>safe text</b>");
  await expect(qaLab.caseList.locator("script, b, img")).toHaveCount(0);
});
test("[PF-QA-011] should report the displayed case count when published results are truncated @regression", async ({ portfolio, page, qaLab }) => {
  const cases = Array.from({ length: 100 }, (_, index) => ({
    caseId: `PF-LIMIT-${String(index + 1).padStart(3, "0")}`,
    title: `published test case ${index + 1}`,
    status: index < 2 ? "unknown" : "passed",
    durationMs: 100,
  }));
  await publishFeed(page, { ...successfulFeed, latestRun: { ...successfulFeed.latestRun, passed: 101, total: 101, cases, casesTruncated: true } });
  await qaLab.reload();
  await qaLab.expandRunDetails();
  await expect(qaLab.caseList.getByRole("listitem")).toHaveCount(98);
  await expect(qaLab.caseCount).toHaveText("Showing 98 cases · more were omitted.");
  await portfolio.language.option("es").click();
  await expect(qaLab.caseCount).toHaveText("Se muestran 98 casos · se omitieron más.");
});

test("[PF-QA-012] should limit oversized case feeds and allow keyboard scrolling @regression", async ({ portfolio, page, qaLab }) => {
  const cases = Array.from({ length: 101 }, (_, index) => ({
    caseId: `PF-LIMIT-${String(index + 1).padStart(3, "0")}`,
    title: `published test case ${index + 1}`,
    status: "passed",
    durationMs: 100,
  }));
  await publishFeed(page, { ...successfulFeed, latestRun: { ...successfulFeed.latestRun, passed: 101, total: 101, cases } });
  await qaLab.reload();
  await qaLab.expandRunDetails();
  await expect(qaLab.caseList.getByRole("listitem")).toHaveCount(100);
  await expect(qaLab.caseCount).toHaveText("Showing 100 cases · more were omitted.");
  await expect(qaLab.caseList).toHaveAttribute("tabindex", "0");
  await qaLab.caseList.focus();
  await expect(qaLab.caseList).toHaveCSS("outline-width", "3px");
  expect(await qaLab.scrollCasesToEndWithKeyboard()).toBeGreaterThan(0);
});
test("[PF-QA-013] should restore keyboard access when viewport reflow makes the case list scrollable @regression", async ({ portfolio, page, qaLab }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const cases = Array.from({ length: 4 }, (_, index) => ({
    caseId: "PF-REFLOW-" + String(index + 1).padStart(3, "0"),
    title: "responsive case detail ".repeat(5),
    status: "passed",
    durationMs: 100,
  }));
  await publishFeed(page, { ...successfulFeed, latestRun: { ...successfulFeed.latestRun, passed: 4, total: 4, cases } });
  await qaLab.reload();
  await page.evaluate(() => document.fonts.ready);
  await qaLab.expandRunDetails();
  await expect(qaLab.caseList.getByRole("listitem")).toHaveCount(4);
  await expect(qaLab.caseList).toHaveAttribute("tabindex", "-1");
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(qaLab.caseList).toHaveAttribute("tabindex", "0");
  await qaLab.caseList.focus();
  await expect(qaLab.caseList).toHaveCSS("outline-width", "3px");
  expect(await qaLab.scrollCasesToEndWithKeyboard()).toBeGreaterThan(0);
});
