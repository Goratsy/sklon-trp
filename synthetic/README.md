# SKLON synthetic user scenarios

`scripts/run-synthetic.cjs` performs real UI actions in seven scenarios. Every user has a separate `BrowserContext`; it never calls `reachGoal` itself. Results are written to `results/<run_id>.json` and include ClientID, expected and observed calls, observed network goal names, pageview, status and errors. `results/` is ignored by Git.

## Safety and configuration

- `BASE_URL` defaults to `http://45.130.171.211/`.
- `USERS` is `50` or `100` (default `100`); `PILOT_USERS=1` or `5` selects a small control run.
- `CONCURRENCY=5` by default, maximum 10; `HEADLESS=true` by default.
- `METRICA_COUNTER_ID=114995916` is approved for `http://45.130.171.211/` only. The first planned user verifies the deployed ID and synthetic traffic labels before more contexts start.
- `ALLOW_TEST_BOOKINGS=false` by default. S06/S07 can create a prebooking only with `ALLOW_TEST_BOOKINGS=true`, `ISOLATED_BOOKING_DATA_CONFIRMED=true`, and `TEST_ACCOUNTS_FILE`.
- Account file format is an array of distinct `{ "id": "opaque-test-user-1", "storageState": "/absolute/path/to/user-1.json" }`. It must contain at least 25 distinct accounts before booking scenarios can run. Each storage state is created ahead of time through a safe test login. Keep this file and storage states outside the repo; no SMS is sent by this runner.
- `RUN_ID` may be supplied for correlation. Only letters, digits, `_` and `-` are allowed.

## Commands

```sh
npm ci
npx playwright install chromium
PLAN_ONLY=1 USERS=100 npm run synthetic
PLAN_ONLY=1 USERS=50 npm run synthetic
METRICA_COUNTER_ID=114995916 PILOT_USERS=1 npm run synthetic
METRICA_COUNTER_ID=114995916 PILOT_USERS=5 npm run synthetic
METRICA_COUNTER_ID=114995916 USERS=50 CONCURRENCY=5 npm run synthetic
METRICA_COUNTER_ID=114995916 USERS=100 CONCURRENCY=5 npm run synthetic
```

For booking scenarios, add the three required booking variables above. If they are absent, S06/S07 are reported as BLOCKED, never as successful. Do not run booking scenarios against real instructor inventory.

## Distribution and expected unique users

| Scenario                   | 100 |  50 | Last goal               |
| -------------------------- | --: | --: | ----------------------- |
| S01 Visit only             |  10 |   5 | None                    |
| S02 Search and filter      |  20 |  10 | `search_started`        |
| S03 Compare instructors    |  20 |  10 | `search_started`        |
| S04 Select lesson and slot |  20 |  10 | `lesson_selected`       |
| S05 Start prebooking       |  10 |   5 | `booking_started`       |
| S06 Create prebooking      |  10 |   5 | `booking_created`       |
| S07 Create and view lesson |  10 |   5 | `lesson_details_viewed` |

Full completion implies 100/50 visits and goal user counts of 90/45, 50/25, 30/15, 20/10 and 10/5 in funnel order. These are checks, not forced outcomes. The report preserves actual failures and blockers. A browser call and a network request do not establish that the goal appears in Yandex Metrica reports; inspect the test counter separately.

The runner varies available sport, instructor, date, time, participant type and duration through the UI. It selects the third date chip after search so an expired current-day schedule does not block the pilot. The current lesson form disables resort selection and has no confirmed school selection, so it does not invent those options. On 2026-12-19 the test API returned 10 instructors and slots; current-day availability may already be exhausted.
