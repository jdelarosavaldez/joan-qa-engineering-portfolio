# UI + API practice case study

## Status

The separate TestYard project runs its UI and API checks in GitHub Actions. The QA Lab reads a sanitized feed and displays the latest eligible run, its case results, and recent run history. This page does not pin a run number; open the QA Lab for the current result.

The feed includes completed pushes and manual runs on `main` and `develop`. Pull request checks still validate changes, but they are not published as TestYard dashboard runs. Only a summary with approved fields is published; each displayed run links to its Actions evidence.

## Project

[Open the separate practice repository](https://github.com/jdelarosavaldez/qa-practice-testyard). It contains a local copy of the TestYard practice application with its MIT license and upstream attribution. Core checks do not rely on the public demo.

## Approach

- **Target:** the local TestYard copy, started by Docker Compose in CI with a health check on `/api/health`.
- **Automation:** Playwright + TypeScript with Page Object Model (POM).
- **Scenario notes:** Gherkin `.feature` files document the scenarios. They are not run with Cucumber.
- **Coverage:** shopping cart and shipping boundaries in the UI; API sandbox isolation and input validation.
- **Data:** synthetic UI data and unique API sandbox identifiers. The API state is in memory and resets when the app restarts.
- **CI:** GitHub Actions runs type checks and Playwright in Chromium, preserves reports, and publishes an allowlisted summary to the `qa-evidence` branch.
- **Limits:** this initial suite covers Chromium and a small set of UI/API risks. It is not a comprehensive security, accessibility, performance, or cross-browser assessment.

## Evidence

Open the [live QA Lab](https://jdelarosavaldez.github.io/joan-qa-engineering-portfolio/#qa-lab) for the current TestYard status and recent eligible runs. Its case rows and counts come from the sanitized summary for the latest published run; older history entries link to their actual Actions runs.

The [TestYard Actions workflow](https://github.com/jdelarosavaldez/qa-practice-testyard/actions/workflows/playwright.yml) retains the detailed HTML and JUnit reports as run artifacts. Results shown on the portfolio are never simulated.
