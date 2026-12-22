import { test, expect } from "../fixtures/portfolio.fixture";

test("[PF-ART-001] should show the measured Artillery load comparison and completed projects @smoke", async ({ portfolio, page }) => {
  await expect(page.getByRole("heading", { name: "Projects", level: 2 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Artillery · local API load test", level: 3 })).toBeVisible();
  await expect(page.locator("#artillery-run-meta")).toContainText("CI #7");
  await expect(page.locator("#artillery-load-chart")).toBeVisible();
  await expect(page.locator("#artillery-chart-bars rect")).toHaveCount(3);
  await expect(page.locator("#artillery-metrics-body tr")).toHaveCount(3);
  await expect(page.locator("#artillery-metrics-body")).toContainText("Low");
  await expect(page.locator("#artillery-metrics-body")).toContainText("4");
  await expect(page.locator("#artillery-metrics-body")).toContainText("20");
  await expect(page.locator("#artillery-metrics-body")).toContainText("0");
  await expect(page.locator("#artillery-data-empty")).toBeHidden();

  const projectStatuses = page.locator("#projects .project-status");
  await expect(projectStatuses).toHaveText(["Complete", "Complete", "In progress", "Planned"]);
  await expect(portfolio.title).toBeVisible();
});

test("[PF-ART-002] should localize Artillery chart and project statuses @regression", async ({ portfolio, page }) => {
  await portfolio.language.option("es").click();
  await expect(page.getByRole("heading", { name: "Proyectos", level: 2 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Artillery · carga sobre API local", level: 3 })).toBeVisible();
  await expect(page.locator("#artillery-load-chart")).toHaveAttribute("aria-label", "Solicitudes HTTP promedio por segundo por perfil de carga");
  await expect(page.locator("#artillery-metrics-body tr").nth(0)).toContainText("Baja");
  await expect(page.locator("#artillery-metrics-body tr").nth(1)).toContainText("Media");
  await expect(page.locator("#artillery-metrics-body tr").nth(2)).toContainText("Alta");
  await expect(page.locator("#projects .project-status")).toHaveText(["Completado", "Completado", "En progreso", "Planificado"]);
  await expect(page.getByRole("columnheader", { name: "VUs nuevos/s" })).toBeVisible();
});

test("[PF-ART-003] should handle unavailable Artillery data without rendering invalid results @regression", async ({ portfolio, page }) => {
  let dataRequestIntercepted = false;
  await page.route(/artillery-load-matrix\\.json$/, async (route) => {
    dataRequestIntercepted = true;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ schemaVersion: 1, profiles: [{ id: "unexpected", requestsPerSecond: "<svg>" }] }),
    });
  });
  await portfolio.open();
  expect(dataRequestIntercepted).toBe(true);
  await expect(page.locator("#artillery-data-empty")).toBeVisible();
  await expect(page.locator("#artillery-load-chart")).toBeHidden();
  await expect(page.locator("#artillery-metrics-body tr")).toHaveCount(0);
});
