# UI + API practice case study

## Status

**Initial CI checks verified; dashboard case details in progress.** The latest completed TestYard run (#5) passed all 8 UI/API checks in GitHub Actions using Docker Compose. The portfolio currently publishes run status/history; a follow-up is adding real counts and case rows from a sanitized summary. No results are simulated.

## Project

[Open the separate practice repository](https://github.com/jdelarosavaldez/qa-practice-testyard). It contains a local copy of the TestYard practice application and the automation suite, so core checks do not rely on a public demo being available.

## Approach

- **Target:** the local TestYard copy; the CI run starts it with Compose and checks UI behavior and API sandbox isolation.
- **Automation:** Playwright + TypeScript with Page Object Model (POM).
- **Scenario notes:** Gherkin `.feature` files document the scenarios only. They are not run with Cucumber and do not claim a BDD implementation.
- **CI:** Docker Compose starts the local app and runs the suite in GitHub Actions.
- **Dashboard:** the QA Lab already shows real status and run history. Sanitized counts and case results are being added; each displayed run links to its Actions evidence.

## Draft scenarios

The Gherkin files document the verified scenarios, including the shopping cart, shipping boundaries, and API sandbox isolation. They are not executed by Cucumber; Playwright + TypeScript POM is the test runner.

## Evidence

The latest completed [TestYard Actions run](https://github.com/jdelarosavaldez/qa-practice-testyard/actions/runs/46484609155) passed 8/8 checks. Its `playwright-report` artifact contains the HTML and JUnit output. Local Docker is not installed in the development environment, so Compose was validated in GitHub Actions. The dashboard will show per-case counts/output after the sanitized summary workflow is merged and produces a new run. The API sandbox is in-memory and is reset when its service restarts.
