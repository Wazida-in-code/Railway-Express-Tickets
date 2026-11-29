# Testing Strategy — Railway Ticket Booking System

**Status:** Complete — awaiting approval · **Started:** 2026-11-29

Derived from the approved Project Overview, SRS, Domain Model, Business Rules, System Architecture, Database Design and API Contracts. No application code will be written and no tests will be executed at this stage.

**Status key:** [C] Confirmed from approved documentation · [A] Assumption derived by analysis · [O] Open question.

## 1. Testing Scope

| Area | What must be tested |
|---|---|
| Frontend | Form validation feedback, search results rendering, hold countdown, booking/payment status, ticket view, admin screens, responsive layout, no client-side authorization reliance |
| Backend | All `/api/v1` contracts, request validation, role/ownership checks, business-rule enforcement, audit writes, error envelopes |
| Database | Schema/unique constraints, indexes, reference integrity in application logic, atomic counter updates, multi-document transactions, expiry scan |
| Authentication | Better Auth registration/login/logout, session validity, role storage, protected API access |
| Booking | Availability, one seat per booking, 10-minute hold, expiry, duplicate requests, fare snapshot immutability |
| Payment | SSLCOMMERZ sandbox initiation, IPN/return verification, idempotency, failure/late-callback paths, no card storage |
| Ticketing/Email | Ticket only after confirmation, one email per confirmed booking, delivery failure logging |
| Admin/Audit | Catalog/fare/capacity CRUD, read-only booking list, append-only audit records |

Explicitly out of scope: cancellation, refund, rescheduling, RAC/waitlist, quotas, PNR, Coach/Seat models and interactive seat selection.

## 2. Testing Levels

| Level | Purpose and scope |
|---|---|
| Unit [R] | Pure TypeScript rules: fare slab/distance calculation, route-stop ordering, 30-day date window, booking/payment state transitions, validation helpers. No database or network. |
| Integration [R] | API handlers with an isolated Atlas test database and stubbed external adapters. Covers transactional booking creation, counter updates, expiry, payment idempotency, email-failure logging and Better Auth session/role behaviour. |
| API [R] | Contract tests for every endpoint in `docs/08-api-contracts.md`: methods, paths, query/body validation, role rules, ownership, success examples, standard error codes and envelopes. |
| End-to-end [R] | Playwright browser journeys: public search → passenger registration/login → booking → sandbox checkout → verified payment → ticket; admin CRUD; responsive smoke checks. |
| Security [R] | Session tampering, role escalation, cross-user resource access, invalid IPN signature, amount mismatch, PII in responses/logs, no card data, rate-limit readiness. |
| Concurrency [R] | Parallel booking attempts and repeated callbacks against the test database to prove no oversell and no double confirmation. Treated as part of integration/API testing, not a separate framework. |

## 3. Test Scenarios

| Module | Positive | Negative | Boundary / edge |
|---|---|---|---|
| Identity & user | Register unique email; login/logout; `/me` returns server role | Duplicate email; wrong password; invalid session; client-supplied role ignored | Role enum values; missing passenger profile fields; session expiry |
| Stations & trains | Admin creates/renames/deactivates; public lists active only | Duplicate code/number; deactivated station used in new route | Uppercase code validation; `active=false` excluded from public search |
| Routes & stops | Create route with ≥2 ordered stops; fare distance between middle stops | Fewer than 2 stops; duplicate/discontinuous sequence; inactive station; negative distance | First stop distance = 0; origin/destination non-adjacent; same station twice |
| Schedules & journeys | Create template; generate one journey per date; capacity copied | Duplicate `(train, route, departureTime)`; past date; capacity ≤ 0 | 30-day window first/last day; 31st day rejected; overnight arrival unresolved `[O]` |
| Pricing | Slab + service charge; multiplier 1; snapshot on booking | Missing fare config; overlapping slabs; negative amounts | Exact slab boundaries; config changed after booking does not reprice |
| Search & availability | Public search returns train, times, seats, fare; sold-out shows 0 | Past date; same origin/destination; unknown station | Zero seats; last seat; route with origin after destination |
| Booking & hold | One seat held; 10-minute deadline; fare snapshot; ownership | Unauthenticated booking; non-passenger role; invalid passenger details | Hold at 09:59 vs 10:01; duplicate submit; journey sold out mid-request |
| Payment | Checkout initiated; verified IPN confirms; return displays status | Invalid signature; amount mismatch; failed transaction; return-only confirmation | Repeated IPN; delayed IPN after expiry; no IPN `[O]` |
| Ticket & email | Ticket after confirmation; one email; owner/admin lookup | Ticket before payment; cross-user lookup | Email failure logged; booking stays confirmed; print recommendation only |
| Admin & audit | CRUD writes audited; read-only booking list; capacity edit | Non-admin admin API; capacity below occupied seats | Audit before/after excludes PII; audit visibility open `[O]` |

**Ambiguous / untestable until decided [O]:** overnight arrival ordering, exact booking-reference format (test uniqueness only), IPN reconciliation policy, email retry policy, rate-limit thresholds, audit-log visibility, Operator permissions, client/server cookie origin, Resend domain verification.
## 4. Critical Booking Tests

### 4.1 Seat allocation and holds

| ID | Scenario | Expected result |
|---|---|---|
| CB-01 | Journey capacity 1; send 10 concurrent `POST /bookings` | Exactly one `201 pending_payment`; nine `409 SEAT_UNAVAILABLE`; `heldCount === 1` |
| CB-02 | Check `/search` then `/journeys/{id}` after a hold | Both show `capacity − confirmedCount − heldCount`; no cached value survives |
| CB-03 | Two bookings for overlapping pairs A→C and B→D on same journey | Both consume one journey-wide unit; no segment reuse |
| CB-04 | Hold created; advance time to 10:01 minutes | Booking `expired`; `heldCount` decremented once; audit `hold.expired` |
| CB-05 | Run expiry task twice for same booking | Second run is harmless; `holdReleased` prevents double decrement |
| CB-06 | Duplicate browser submit of same booking form | Capacity guard prevents oversell; strict request-idempotency key remains open `[O]` |
| CB-07 | Admin sets `capacity` below `confirmedCount + heldCount` | `409 INVALID_STATE`; counters unchanged |
| CB-08 | Booking creation fails after counter increment (simulated DB error) | Transaction aborts; no booking and no leaked hold |
| CB-09 | One confirmed + one held + two free on capacity 4 | `availableSeats === 2`; sold-out flag false |
| CB-10 | Sold-out journey receives booking | `409 SEAT_UNAVAILABLE`; no booking document created |

### 4.2 Booking and payment consistency

| ID | Scenario | Expected result |
|---|---|---|
| CP-01 | Valid IPN + valid return for active hold | Payment `verified`; booking `confirmed`; `heldCount--`, `confirmedCount++`; ticket created; one email |
| CP-02 | Same IPN delivered twice | Stored result returned; no second confirm, counter change or email |
| CP-03 | Delayed valid IPN after hold expiry | Payment recorded `verified`, `bookingApplied: false`; audit written; booking stays `expired`; no counter change |
| CP-04 | Invalid signature or hash mismatch | `401 INVALID_SIGNATURE`; no payment/booking state change |
| CP-05 | Amount in IPN differs from fare snapshot | `400 VALIDATION_ERROR`; no confirmation |
| CP-06 | Failed gateway transaction | Payment `failed`; booking `payment_failed`; hold released once |
| CP-07 | No callback before 10-minute expiry | Payment `abandoned`; booking `expired`; hold released; reconciliation policy open `[O]` |
| CP-08 | Browser return only, no IPN | Status remains `pending_payment`; never confirmed |
| CP-09 | Email adapter fails after confirmation | Booking remains `confirmed`; `emailDeliveryStatus: delivery_failed`; failure logged; retry policy open `[O]` |
| CP-10 | Fare configuration changed after booking creation | Existing `fareSnapshot` unchanged; ticket uses original fare |
## 5. Authentication and Authorization Tests

| ID | Scenario | Expected result |
|---|---|---|
| AU-01 | Register with unique email and password | User created with server-assigned `passenger` role |
| AU-02 | Register duplicate email | `409`/`400 VALIDATION_ERROR`; no second user |
| AU-03 | Client sends `role: "admin"` in registration body | Role ignored; server assigns `passenger` |
| AU-04 | Login with valid credentials; call `/me` | Session cookie set; `/me` returns correct identity and role |
| AU-05 | Login with wrong password | `401 UNAUTHENTICATED`; no session |
| AU-06 | Logout then call protected endpoint | `401 UNAUTHENTICATED` |
| AU-07 | Tampered/expired session cookie | `401 UNAUTHENTICATED` |
| AU-08 | Public catalog/search endpoints without session | `200` |
| AU-09 | Passenger calls `POST /bookings` | `201` when input valid |
| AU-10 | Unauthenticated or admin calls `POST /bookings` | `401`/`403 FORBIDDEN` |
| AU-11 | Passenger calls `/admin/*` | `403 FORBIDDEN` |
| AU-12 | Operator calls `/admin/*` | `403 FORBIDDEN` until D-02 is resolved |
| AU-13 | Passenger A requests Passenger B's booking/ticket | `403 NOT_OWNER` |
| AU-14 | Admin requests any booking detail/ticket | `200`; admin read-only |
| AU-15 | Passenger A initiates payment for B's booking | `403 NOT_OWNER` |
| AU-16 | IPN POST without signature | `401 INVALID_SIGNATURE` |
| AU-17 | IPN POST with valid signature but no user session | Accepted; gateway authentication is sufficient |
| AU-18 | Error response for invalid token or cross-user access | No PII, stack trace or internal identifier leak beyond safe `requestId` |
## 6. Test Data and Environments

### 6.1 Required test data [R]

| Data set | Purpose |
|---|---|
| Stations: active and inactive | Public filtering and validation of inactive references |
| Routes with ordered stops and known segment distances | Fare-distance and origin/destination ordering tests |
| Trains: active and inactive | Catalog filtering and schedule validation |
| One active `travelClasses` record with multiplier 1 | Fare calculation and schema uniqueness |
| Fare configuration with slab boundaries and service charge | Boundary tests and snapshot immutability |
| Schedule templates and generated journeys inside/outside 30-day window | Date-window and journey generation tests |
| Users for `passenger`, `admin` and `operator` roles | RBAC and ownership tests |
| Bookings in every status: `pending_payment`, `confirmed`, `payment_failed`, `expired` | State/lifecycle and history tests |
| Payments in `initiated`, `verified`, `failed`, `abandoned` | Callback and recovery tests |

No real passenger PII is used. Booking references are format-agnostic in tests; only uniqueness is asserted until FR-030 is resolved.

### 6.2 Environments [R]

| Environment | Scope |
|---|---|
| Local | Unit and fast integration tests; isolated Atlas database or local stub where schema-safe |
| CI | Same integration/API suites against a dedicated Atlas test database with transactions enabled |
| Staging / Vercel preview | End-to-end flows using SSLCOMMERZ **sandbox** and a fake/test Resend adapter |
| Production | No test data or destructive cleanup; monitoring/audit only |

### 6.3 Payment sandbox usage [R]

- Use only SSLCOMMERZ sandbox credentials and test store hash secret.
- A local callback simulator sends signed IPN payloads for success, failure, replay, delay and amount mismatch cases.
- Browser return is simulated separately to prove it never confirms a booking.
- Real money and real card data are never used.

### 6.4 Cleanup strategy [R]

- Use a dedicated test database name per suite or per CI run; never point tests at the production database.
- Seed a known baseline, then reset collections after each suite; audit records may be cleared in test databases only.
- Use fake timers for 10-minute expiry in unit/integration tests; run one real-time expiry check in staging.
- Remove generated test emails/messages and reset payment simulator state between scenarios.
## 7. Automation and Tools

| Tool / approach | Purpose | Why / constraint |
|---|---|---|
| **Vitest** | Unit and integration tests, V8 coverage | TypeScript-native and light; fits Next.js/TypeScript stack |
| **React Testing Library** | Critical client form/status components | Only where UI validation feedback matters; not a full UI snapshot suite |
| **Playwright** | End-to-end browser journeys and responsive smoke tests | One browser tool covers booking, payment redirect and admin flows |
| **Node built-in `fetch`** | API contract and concurrency scripts | Avoids an extra HTTP-test dependency; supports parallel booking attempts |
| **Dedicated MongoDB Atlas test database** | Integration tests needing real transactions, indexes and counters | Do not substitute an in-memory database; Atlas behaviour is part of the design |
| **Better Auth test users/session helpers** | Auth and RBAC tests | Use provider facilities and seeded users, not a custom auth simulator |
| **SSLCOMMERZ sandbox + local signed callback simulator** | IPN/return scenarios | No real money; deterministic replay/delay/failure testing |
| **Fake Resend adapter** | Email success/failure logging | Avoid sending real emails in automated tests |
| **axe-core via Playwright** *(optional [R])* | WCAG 2.1 AA basics proposed in NFR-007 | Add only if accessibility checks are approved; not a separate framework |
| **CI runner** | Execute unit/integration/API on each change; E2E on preview deploys | Uses existing CI capability; no new test service |

**Deliberately avoided:** separate BDD framework, heavyweight load-testing platform, in-memory MongoDB replacement, real payment gateway calls outside sandbox, real email delivery in automated tests.
## 8. Test Coverage and Acceptance

### 8.1 Coverage expectations [R]

| Area | Expectation |
|---|---|
| Unit | ≥85% line/branch coverage on fare, route-distance, date-window and state-transition helpers |
| API | 100% of endpoints have a happy-path test; 100% of protected endpoints have unauthenticated, wrong-role and ownership-negative tests |
| Integration | All critical CB-01–CB-10 and CP-01–CP-10 scenarios pass against Atlas test database |
| E2E | Core passenger journey and admin management journey pass on preview/staging |
| Security | All AU-01–AU-18 scenarios pass; no PII/card data appears in responses or logs |
| Concurrency | Zero oversell and zero double confirmation across repeated parallel runs |

### 8.2 Test completion criteria [R]

- All planned tests are committed and passing in CI.
- Test data setup and cleanup are repeatable without touching production data.
- Sandbox IPN signatures are generated with the test hash secret; no real payments are used.
- Failures are triaged; no unresolved Critical or High defects remain.
- Ambiguous requirements are asserted only to the extent currently defined; open items remain visible in the decision log.

### 8.3 Release readiness [R]

Release is ready when the Must Have SRS acceptance criteria pass and the following guarantees are demonstrated:

- BR-002: no confirmed booking exceeds capacity.
- BR-004: payment is confirmed only by verified sandbox callback.
- BR-005: e-ticket and email occur only after verified payment, once per booking.
- BR-006: roles are server-enforced and material actions are audit logged.
- NFR-002/NFR-003: availability is live, booking references unique, callbacks idempotent.
- NFR-014: hold expiry transition observed within the approved timeliness target.

Residual open business decisions (overnight journeys, IPN reconciliation, email retry, rate limits, audit visibility, Operator permissions and auth origin) must be accepted by the product owner before sign-off.

## Decision log

| ID | Topic | Decision | Status |
|---|---|---|---|
| QA-01 | Testing levels and critical scenarios | Five levels plus concurrency; seat and payment correctness prioritised | Approved 2026-11-29 |
| QA-02 | Deferred test decisions | Overnight journeys, booking-reference format, IPN reconciliation, email retry, rate limits, audit visibility, Operator permissions, auth origin, accessibility check adoption | Open |
