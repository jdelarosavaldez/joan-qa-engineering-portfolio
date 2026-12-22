import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";

const repository = process.env.GITHUB_REPOSITORY;
const token = process.env.GITHUB_TOKEN;
const currentRunId = String(process.env.QA_WORKFLOW_RUN_ID || "");
const summaryPath = "qa-artifacts/qa-summary/qa-summary.json";
const testyardSummaryUrl = "https://raw.githubusercontent.com/jdelarosavaldez/qa-practice-testyard/qa-evidence/data/latest-testyard.json";
const safeCount = (value) => Number.isInteger(value) && value >= 0 ? value : null;
if (!repository || !token) throw new Error("Missing required workflow context.");

let summary = null;
try {
  const candidate = JSON.parse(await readFile(summaryPath, "utf8"));
  if (String(candidate?.latestRun?.runId) === currentRunId) summary = candidate.latestRun;
} catch {
  // The workflow may fail before generating a summary artifact; the run metadata still gives a truthful failure state.
}

let history = [];
try {
  const response = await fetch(`https://api.github.com/repos/${repository}/actions/workflows/portfolio-quality.yml/runs?branch=main&status=completed&per_page=20`, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!response.ok) throw new Error(`GitHub Actions history request returned HTTP ${response.status}.`);
  const result = await response.json();
  const allowedEvents = new Set(["push", "workflow_dispatch"]);
  history = (result.workflow_runs || [])
    .filter((run) => run.head_branch === "main" && allowedEvents.has(run.event) && ["success", "failure"].includes(run.conclusion))
    .slice(0, 10)
    .map((run) => ({
      runId: String(run.id),
      runNumber: Number(run.run_number),
      status: run.conclusion,
      completedAt: run.updated_at,
      durationMs: run.run_started_at ? Math.max(0, Date.parse(run.updated_at) - Date.parse(run.run_started_at)) : null,
      commit: String(run.head_sha || "").slice(0, 7) || null,
      actionsUrl: run.html_url,
      cases: [],
      casesTruncated: false,
    }));
} catch {
  // Preserve the static site deploy even if the optional history request is unavailable.
}

let previousFeed = null;
if (!currentRunId) {
  const [owner, name] = repository.split("/");
  try {
    const response = await fetch(`https://${owner}.github.io/${name}/data/qa-lab-results.json`, { cache: "no-store" });
    if (response.ok) previousFeed = await response.json();
  } catch {
    // Keep publishing the project feed when the previous Pages deployment cannot be read.
  }
}

let testyard = { latestRun: null, history: [] };
try {
  let latestTestyardSummary = null;
  try {
    const summaryResponse = await fetch(testyardSummaryUrl, { cache: "no-store" });
    if (summaryResponse.ok) latestTestyardSummary = await summaryResponse.json();
  } catch {
    // A missing optional summary must not prevent status and history from publishing.
  }
  const testyardBranches = ["main", "develop"];
  const branchResults = await Promise.all(testyardBranches.map(async (branch) => {
    const response = await fetch(`https://api.github.com/repos/jdelarosavaldez/qa-practice-testyard/actions/workflows/playwright.yml/runs?branch=${branch}&status=completed&per_page=20`, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });
    if (!response.ok) throw new Error(`TestYard Actions history request for ${branch} returned HTTP ${response.status}.`);
    const result = await response.json();
    return result.workflow_runs || [];
  }));
  const uniqueRuns = [...new Map(branchResults.flat().map((run) => [String(run.id), run])).values()];
  testyard.history = uniqueRuns
    .filter((run) => ["main", "develop"].includes(run.head_branch) && ["push", "workflow_dispatch"].includes(run.event) && ["success", "failure"].includes(run.conclusion))
    .sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at))
    .slice(0, 10)
    .map((run) => {
      const runId = String(run.id);
      const summary = String(latestTestyardSummary?.runId) === runId ? latestTestyardSummary : null;
      const cases = Array.isArray(summary?.cases) ? summary.cases.filter((item) =>
        item &&
        (item.caseId === null || (typeof item.caseId === "string" && /^TC-(?:UI|API)-\d{3}$/.test(item.caseId))) &&
        typeof item.title === "string" &&
        ["passed", "failed", "skipped", "flaky"].includes(item.status) &&
        Number.isFinite(item.durationMs) && item.durationMs >= 0
      ).map((item) => ({
        caseId: item.caseId,
        title: item.title.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, 180),
        status: item.status,
        durationMs: Math.round(item.durationMs),
      })).filter((item) => item.title.length > 0).slice(0, 100) : [];
      return {
        runId,
        runNumber: Number(run.run_number),
        status: run.conclusion,
        completedAt: run.updated_at,
        commit: String(run.head_sha || "").slice(0, 7) || null,
        actionsUrl: run.html_url,
        passed: safeCount(summary?.passed),
        failed: safeCount(summary?.failed),
        skipped: safeCount(summary?.skipped),
        flaky: safeCount(summary?.flaky),
        total: safeCount(summary?.total),
        durationMs: Number.isFinite(summary?.durationMs) && summary.durationMs >= 0 ? Math.round(summary.durationMs) : null,
        cases,
        casesTruncated: summary?.casesTruncated === true || (Array.isArray(summary?.cases) && summary.cases.length > 100),
      };
    });
  testyard.latestRun = testyard.history[0] || null;
} catch {
  // TestYard is an optional feed; never prevent the portfolio deployment.
}

const conclusion = process.env.QA_WORKFLOW_CONCLUSION;
const normalizeCaseTitle = (value) => value
  .replace(/[\u0000-\u001F\u007F]/g, " ")
  .replace(/\s+/g, " ")
  .trim()
  .slice(0, 180);
const normalizedCases = Array.isArray(summary?.cases) ? summary.cases.filter((item) =>
  item &&
  (item.caseId === null || typeof item.caseId === "string") &&
  typeof item.title === "string" &&
  ["passed", "failed", "skipped", "flaky"].includes(item.status) &&
  Number.isFinite(item.durationMs) &&
  item.durationMs >= 0
).map((item) => ({
  caseId: typeof item.caseId === "string" ? item.caseId.slice(0, 48) : null,
  title: normalizeCaseTitle(item.title),
  status: item.status,
  durationMs: Math.round(item.durationMs),
})).filter((item) => item.title.length > 0) : [];
const currentEvent = ["success", "failure"].includes(conclusion) ? {
  runId: currentRunId,
  runNumber: Number(process.env.QA_WORKFLOW_RUN_NUMBER) || null,
  status: conclusion,
  completedAt: process.env.QA_WORKFLOW_COMPLETED_AT || new Date().toISOString(),
  commit: String(process.env.QA_WORKFLOW_SHA || "").slice(0, 7) || null,
  passed: safeCount(summary?.passed),
  failed: safeCount(summary?.failed),
  skipped: safeCount(summary?.skipped),
  flaky: safeCount(summary?.flaky),
  total: safeCount(summary?.total),
  durationMs: Number.isFinite(summary?.durationMs) && summary.durationMs >= 0 ? summary.durationMs : null,
  actionsUrl: process.env.QA_WORKFLOW_URL,
  cases: normalizedCases.slice(0, 100),
  casesTruncated: summary?.casesTruncated === true || normalizedCases.length > 100,
} : null;
const previousRuns = history.filter((run) => run.runId !== currentRunId);
const withCurrent = currentEvent ? [currentEvent, ...previousRuns].slice(0, 10) : previousRuns.slice(0, 10);
const latestRun = currentEvent || previousFeed?.latestRun || withCurrent[0] || null;
const portfolioHistory = currentEvent ? withCurrent : previousFeed?.history || withCurrent;
const output = { schemaVersion: 3, latestRun, history: portfolioHistory, testyard };

await mkdir("dist/data", { recursive: true });
await copyFile("data/artillery-load-matrix.json", "dist/data/artillery-load-matrix.json");
await writeFile("dist/data/qa-lab-results.json", JSON.stringify(output, null, 2) + "\n", "utf8");
