# Artillery load test case study

## Goal

Compare three short, capped load profiles against the repository's local demo API and publish measured results in the portfolio.

## Target and workload

The CI starts the demo API on `127.0.0.1:3000`. Each virtual user requests `GET /health`, waits one second, and requests `GET /api/items`. The load profiles run for 10 seconds at 1, 5, and 10 new virtual users per second, with VU caps of 5, 20, and 40. The smoke run and profiles use the same local service.

## Latest measured run

Run #7 on 2026-12-22 completed successfully. The local API returned 20, 100, and 200 successful responses across the profiles. Average HTTP request rates were 2, 10, and 20 requests per second. p95 response times were 4, 1, and 1 ms; no virtual users failed.

The values are recorded in [artillery-load-matrix.json](../data/artillery-load-matrix.json). They describe one CI execution on a hosted runner against a tiny loopback service. They are not production capacity, an SLO, or a performance claim about another application. Runner scheduling and the demo's simplicity limit comparisons.

## Reproduce

In one terminal:

```sh
npm ci
npm run demo
```

In a second terminal:

```sh
npm run test:smoke
npm run test:load:matrix
```

GitHub Actions runs the same smoke test and matrix and retains the raw Artillery reports plus the generated JSON summary as an artifact.
