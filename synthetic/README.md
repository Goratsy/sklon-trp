# SKLON synthetic user scenarios

The runner uses real UI actions and a separate BrowserContext for every user. It never calls `reachGoal` itself. `results/<run_id>.json` records observed goals, network evidence, API statuses, stage durations and failures. On READ_ONLY failures, `results/<run_id>/` also contains a masked screenshot and a Playwright trace. Results are ignored by Git.

## Modes and safety

- `MODE=READ_ONLY` is the default. It runs S01–S05 and does not create bookings or send SMS.
- `MODE=FULL` runs S01–S07 only with `ALLOW_TEST_BOOKINGS=true`, `ISOLATED_BOOKING_DATA_CONFIRMED=true` and `TEST_ACCOUNTS_FILE`. It requires at least 25 distinct account IDs and storage states. Do not use FULL until isolated authentication and slots are confirmed. FULL traces are disabled to avoid retaining access tokens.
- `BASE_URL` defaults to `http://45.130.171.211/`; `METRICA_COUNTER_ID=114995916` is the approved test counter. The first user checks the deployed counter and synthetic labels before further contexts start.
- `USERS` is 50 or 100; `CONCURRENCY` defaults to 5 and has a maximum of 10. `PILOT_USERS=1` runs S01; `PILOT_USERS=5` runs one each of S01–S05. For a focused five-user control, set `PILOT_SCENARIO=S05` (or another S01–S05). `PILOT_INDEX_OFFSET=35` reproduces the original u_036 parameter cycle in that focused control. `DEVICE_TYPE=mobile` uses a 390×844 viewport; desktop is 1280×720.
- `RUN_ID` accepts letters, digits, `_` and `-`. Keep account manifests and storage states outside the repository.

## Commands from `sklon-trp/synthetic`

```sh
npm ci
npx playwright install chromium
MODE=READ_ONLY PLAN_ONLY=1 USERS=50 npm run synthetic
MODE=READ_ONLY METRICA_COUNTER_ID=114995916 PILOT_USERS=5 CONCURRENCY=1 npm run synthetic
MODE=READ_ONLY METRICA_COUNTER_ID=114995916 PILOT_USERS=5 CONCURRENCY=5 npm run synthetic
MODE=READ_ONLY METRICA_COUNTER_ID=114995916 USERS=50 CONCURRENCY=5 npm run synthetic
MODE=READ_ONLY METRICA_COUNTER_ID=114995916 USERS=100 CONCURRENCY=5 npm run synthetic
```

The last two commands are for use after the control runs and separate approval. For FULL, supply the three safety variables above and an array of `{ "id": "opaque-test-user-1", "storageState": "/absolute/path/to/user-1.json" }` entries. The runner does not create accounts or send SMS.

## Distribution

| Scenario                   | READ_ONLY 50 | READ_ONLY 100 | FULL 50 | FULL 100 | Last expected goal      |
| -------------------------- | -----------: | ------------: | ------: | -------: | ----------------------- |
| S01 Visit only             |            5 |            10 |       5 |       10 | None                    |
| S02 Search and filter      |           10 |            20 |      10 |       20 | `search_started`        |
| S03 Compare instructors    |           10 |            20 |      10 |       20 | `search_started`        |
| S04 Select lesson and slot |           10 |            20 |      10 |       20 | `lesson_selected`       |
| S05 Start prebooking       |           15 |            30 |       5 |       10 | `booking_started`       |
| S06 Create prebooking      |            0 |             0 |       5 |       10 | `booking_created`       |
| S07 Create and view lesson |            0 |             0 |       5 |       10 | `lesson_details_viewed` |

Expected READ_ONLY unique goal users: 45/90 for `search_started`, 25/50 for `lesson_selected`, and 15/30 for `booking_started` at 50/100 users. These are checks, never forced outcomes. A browser call and a network request do not prove that a goal appears in Yandex Metrica reports; inspect the test counter separately.

The runner selects a future date through the UI so an expired current-day schedule does not block the test. It records errors and screenshots without input values. The current release has no verified test-only authorization mechanism for 25 clients, so FULL is a preparation mode until that blocker is resolved.
