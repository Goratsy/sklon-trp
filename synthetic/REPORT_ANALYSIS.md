# Analysis of first 50-user run

Source: `results/run_1797515364167.json` (local, ignored by Git). 50 users, 50 unique ClientIDs, 25 PASS, 22 BLOCKED, 3 FAIL. Goal calls: 28 `search_started`, 17 `lesson_selected`, 9 `booking_started`, zero booking creation or lesson detail goals.

| Old symptom                                  | Count | Cause and evidence                                                                                                                                                                                                                                                                             | Category                                                        |
| -------------------------------------------- | ----: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Search button unavailable                    |    16 | Runner inspected `isEnabled()` immediately after selecting sport. Frontend deliberately disables the action while `useInstructorsCount` awaits `/api/instructors/filterCount`. Parallel control showed search stage 8–17s versus about 2.6–2.8s serial, all API responses 200.                 | Asynchronous wait; backend latency under parallel load          |
| No sport filter values                       |     1 | Runner counted buttons before the asynchronous `/api/sports` dictionary was reflected in the drawer. Controls returned 200 with both sports and passed after waiting for actual options.                                                                                                       | Asynchronous wait / Playwright selector                         |
| FIO placeholder timeout                      |     3 | The form opens only after successful `/api/orders/preview`. Indices 35, 41 and 47 chose a 5-hour lesson. Reproduction of index 35 returned HTTP 400 with the UI message to choose another time. Demo tariffs provide only 1, 1.5, 2, 3 and 4 hours. The old timeout hid the preview rejection. | Test data/tariff mismatch; runner parameter choice and selector |
| Test booking disabled or account unavailable |     5 | S06/S07 were included in the old plan with `ALLOW_TEST_BOOKINGS=false` and no isolated account manifest. This is the intended safety gate.                                                                                                                                                     | Configuration / expected limitation                             |

No frontend analytics adapter change was needed. The runner now waits for actual UI readiness, checks the preview response before locating the form, chooses only demo-tariff durations, and uses an accessible label for the FIO field. Navigation checks no longer wait for unrelated resource loading. The report stores stage timings, API status, selected non-personal parameters, console/page errors, masked screenshots, a safe page snapshot and a READ_ONLY trace on failure.

## Small controls

| Run                                     | Scope                           | Result                             | Goals |
| --------------------------------------- | ------------------------------- | ---------------------------------- | ----- |
| `control_serial_fixed.json`             | S01–S05, concurrency 1, desktop | 5/5 PASS, 5 ClientIDs              | 4/2/1 |
| `control_parallel_fixed.json`           | S01–S05, concurrency 5, desktop | 5/5 PASS, 5 ClientIDs              | 4/2/1 |
| `control_mobile_fixed.json`             | S01–S05, concurrency 5, mobile  | 5/5 PASS, 5 ClientIDs              | 4/2/1 |
| `control_preview_parallel_fixed.json`   | Five S05, concurrency 5         | 5/5 PASS; preview HTTP 200 each    | 5/5/5 |
| `control_preview_original_indices.json` | Original index 35               | BLOCKED; preview HTTP 400, 5 hours | 1/1/0 |
| `control_preview_tariff_fixed.json`     | Original indices 35–39          | 5/5 PASS; preview HTTP 200 each    | 5/5/5 |

Goal columns are `search_started` / `lesson_selected` / `booking_started` as observed browser calls with network goal requests. The controls do not establish report attribution inside Yandex Metrica. In serial control, the five user durations totaled about 48 seconds; in parallel, the wall time was about 35 seconds but individual search stages slowed. This supports load-sensitive latency, not a deterministic backend error. Anonymous refresh 401 and some static-asset 404 / certificate console messages were observed; the key search and preview API calls were 200 in successful controls.

FULL remains blocked by lack of 25 safely authorized clients and isolated bookings; see `FULL_MODE.md`. No 50/100-user rerun has been performed. Changes here are local only: no commit, push or deploy.
