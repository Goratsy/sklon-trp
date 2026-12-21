# FULL mode readiness

FULL is intentionally blocked until the test environment has safe, isolated authentication and booking data. Do not use the common phone approval code currently present in backend source for a mass test: `SendSmsPhoneApprovalJob.GetCode` returns the same value for every phone without an environment gate. Do not send real credentials over the HTTP test origin.

## Current backend facts

- `DemoDataDefaultService` seeds five demo clients, not 25. It also seeds 10 instructors, two schools, adult and child tariffs, and daily schedule items. The actual available slot count should be checked just before a FULL run.
- `POST /api/auth/clients/register` and `login` require a phone approval ID. `POST /api/auth/approvals/phoneApprovals/create` schedules a job that assigns the common code. This is not an isolated test-only authorization mechanism.
- The refresh token cookie is `Secure` and `SameSite=Strict`, while the test frontend currently uses HTTP. A saved access token expires after about 15 minutes; a long FULL run cannot rely on a pre-created storage state without a working refresh path.
- `POST /api/orders/preview` is read-only; `POST /api/orders` creates an order. There is no public order cancellation endpoint. Lesson deletion and cancel-pending endpoints exist, but should not be used as an unreviewed bulk cleanup method for orders.

## Minimum server work before FULL

1. Provide HTTPS for the test frontend and API, or an equivalent isolated test origin with working secure refresh cookies. Keep real user credentials off HTTP.
2. Gate any test authorization method to the test environment and to a reserved range of synthetic identities. Do not introduce a universal code in production. Create at least 25 distinct synthetic clients through that approved mechanism, without real SMS.
3. Create one independent Playwright storage state per client outside the repository. Prepare a JSON manifest of `{ "id": "opaque-test-user-1", "storageState": "/absolute/path/to/user-1.json" }`. Run `TEST_ACCOUNTS_FILE=/path/to/manifest.json npm run check:full-data`; this checks identity separation and token freshness without printing tokens. Then confirm backend identity and refresh behavior in a small control.
4. Reserve at least 20 non-overlapping instructor/date/time slots for the 100-user FULL plan. Check each with the existing preview API and record only synthetic slot identifiers, never customer data.
5. Take a test database snapshot before FULL. Record created order IDs and lesson IDs. Clean up using a reviewed server-side test-only job scoped to those exact IDs, or restore the isolated database snapshot after the run. Never delete by broad date or instructor filters.
6. Start with one S06 and one S07 control, verify `booking_created` and `lesson_details_viewed` in browser, network and Metrica reports, then run five and finally request approval for a mass FULL run.

`MODE=FULL` retains the original S01–S07 distribution. The runner requires `ALLOW_TEST_BOOKINGS=true`, `ISOLATED_BOOKING_DATA_CONFIRMED=true`, and `TEST_ACCOUNTS_FILE`. FULL traces are disabled until token-safe trace sanitization exists; masked screenshots and structured diagnostics remain available.
