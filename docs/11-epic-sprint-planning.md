# Stage 10 Supplement — Epic, Task, Dependency, Milestone and Sprint Planning

**Status:** Complete — awaiting approval · **Prepared:** 2026-11-30

This supplement expands `docs/10-execution-plan.md` using the same approved documentation baseline. It contains planning only: no application code, tests or configuration are written or run, and no existing document is modified.

**Status key:** [C] Confirmed from approved documentation · [A] Assumption derived by analysis · [O] Open question.

## 1. Planning Baseline and Assumptions

- **Source of truth:** approved Overview, Functional Requirements, SRS, NFR, Roles, UX, Domain Model and Architecture; completed design baselines for DB, API, Testing, Security and Use Case Acceptance Criteria.
- **Story set:** the 17 SRS user stories US-001–US-017. No duplicate stories are created.
- **Blocked stories:** US-016 and US-017 remain unassigned to delivery sprints until D-02 and FR-006 are resolved.
- **Solo-developer capacity:** 24 focused hours/week; 2-week sprint = 48 hours, with 44 hours planned and 4 hours reserved for debugging/integration variance [A].
- **Effort unit:** person-hours. Estimates are planning estimates, not commitments, and are re-estimated at sprint planning.
- **Priority:** P0 = correctness/security/MVP blocker; P1 = required MVP capability; P2 = future enhancement.

## 2. Epic Planning

### 2.1 Epic register

| Epic ID | Title | Objective | Scope | Priority | Type | Related requirements |
|---|---|---|---|---|---|---|
| E-01 | Foundation and Deployment Topology | Provide two independent Next.js/TypeScript deployables with safe configuration | Client/server apps, shared types, environment secrets, Atlas/Vercel setup, origin strategy | P0 | MVP | SA-02, SA-03, SA-04, NFR-008, NFR-011, SEC-02 |
| E-02 | Identity, Sessions and Authorization | Establish trusted users, sessions and server-side roles | Better Auth, registration/login/logout, role assignment, ownership guards, admin account method | P0 | MVP | FR-001–FR-006, US-002, US-003, AU-01–AU-12 |
| E-03 | Operational Catalog and Scheduling | Let admins define the operational network and generate dated journeys | Stations, routes, trains, travel class, schedule templates, 30-day journey generation | P0 | MVP | FR-007–FR-012, FR-049, US-011, DM E2–E6 |
| E-04 | Fare Configuration and Pricing | Calculate server-owned, snapshot-safe fares | Slabs, service charge, multiplier 1, selected-stop distance sum, fare display hook | P0 | MVP | D-01, D-04, FR-018–FR-022, US-004, US-012 |
| E-05 | Public Search and Availability | Show accurate, live journey options without login | Search inputs, route/template/journey reads, live counters, sold-out state, journey detail | P0 | MVP | FR-013, FR-023–FR-026, FR-050, US-001 |
| E-06 | Booking and Inventory Lifecycle | Reserve one seat safely and expose only owned booking data | Atomic hold, unique reference, fare/passenger snapshots, expiry, capacity edits, history, ticket lookup | P0 | MVP | FR-013–FR-017, FR-027–FR-033, US-005, US-006, US-010, US-013 |
| E-07 | Payment Verification and Idempotency | Confirm bookings only from verified sandbox callbacks | SSLCOMMERZ hosted checkout, IPN signature, amount check, return status, replay guards, counter swap | P0 | MVP | FR-034–FR-038, US-007, US-008, CP-01–CP-10 |
| E-08 | Ticketing and Email Delivery | Deliver one e-ticket only after verified payment | Ticket value object, provider-agnostic email interface, Resend adapter, send-once, failure logging | P1 | MVP | FR-031, FR-039–FR-042, US-009 |
| E-09 | Admin Console and Oversight | Provide role-gated admin navigation and read-only booking oversight | Admin shell/menu, read-only booking list/detail, audit view gated by U-12 | P1 | MVP | FR-047, FR-048, US-014, UX J-08–J-10 |
| E-10 | Audit, Security and Resilience | Protect the system and record material actions | Append-only audit, redacted logs, rate limits, CORS/CSRF, secrets, dependency scan, alerts | P0 | MVP | FR-043–FR-048, NFR-004, NFR-009, NFR-015, US-015 |
| E-11 | Quality, Testing and Release Readiness | Prove acceptance criteria and release guarantees | Unit/integration/API/E2E/security/concurrency tests, release gate, deployment handover | P0 | MVP | Testing Strategy, Use Case Acceptance Criteria, BR-001–BR-010 |
| F-01 | Operator Access Enablement | Add approved Operator capabilities after D-02 | Operator permission set, screens/APIs and tests after decision | P2 | Future | D-02, FR-046, US-016 |
| F-02 | Account Recovery and Verification | Add approved reset/verification flow after FR-006 | Email verification, password reset, tests after decision | P2 | Future | FR-006, US-017 |
| F-03 | Booking Changes | Add cancellation/refund/rescheduling only if product scope changes | New states, entities and APIs; explicitly outside MVP | P2 | Future | FR-033, BR-009 |
| F-04 | Advanced Inventory | Add seat-level or quota-based inventory only if product scope changes | Seat numbers, RAC/waitlist, quotas, PNR | P2 | Future | AS-002, BR-009 |
| F-05 | Extended Operations | Add scale/admin features outside MVP | Extra classes, reports, SMS, QR scanning, real money, multi-operator, i18n, loyalty, dynamic pricing, native app, separate admin portal | P2 | Future | Overview §5/§6 |

Functional CRUD screens for catalog, fares and capacity belong to E-03/E-04/E-06; E-09 owns only the admin shell and cross-cutting read-only oversight so work is not duplicated.

### 2.2 User story to epic mapping

| Story | Title | Parent epic | Status |
|---|---|---|---|
| US-001 | Public train search | E-05 | Defined |
| US-002 | Register as passenger | E-02 | Defined |
| US-003 | Log in and out | E-02 | Defined |
| US-004 | Understand the fare | E-04 | Defined |
| US-005 | Create a booking with a seat hold | E-06 | Defined |
| US-006 | No double booking | E-06 | Defined |
| US-007 | Pay with SSLCOMMERZ sandbox | E-07 | Defined |
| US-008 | Idempotent payment callbacks | E-07 | Defined |
| US-009 | Receive e-ticket by email | E-08 | Defined |
| US-010 | View booking history and look up a ticket | E-06 | Defined |
| US-011 | Admin manages operational catalog | E-03 | Defined |
| US-012 | Admin configures fares | E-04 | Defined |
| US-013 | Admin adjusts capacity | E-06 | Defined |
| US-014 | Admin views bookings | E-09 | Defined |
| US-015 | Audit trail | E-10 | Defined |
| US-016 | Operator access | F-01 | Blocked — D-02 |
| US-017 | Account recovery and verification | F-02 | Blocked — FR-006 |

### 2.3 Epic dependencies

| Epic | Prerequisites | Notes |
|---|---|---|
| E-01 | U-01, U-16 | Origin/cookie decision and Better Auth alignment must be closed |
| E-02 | E-01, U-02 | Admin creation method needed before admin login is complete |
| E-03 | E-02 | Admin role guard needed for catalog writes |
| E-04 | E-03 | Route stops supply distance input |
| E-05 | E-03, E-04 | Search needs journeys and active fare config |
| E-06 | E-02, E-03, E-04, E-05, U-05, U-08 | Booking needs identity, journeys, fare, availability and expiry trigger |
| E-07 | E-06, U-19 | Payment needs a booking and gateway configuration |
| E-08 | E-07, U-11 | Email needs verified payment and sender/domain |
| E-09 | E-02, E-06, U-12 for audit view | Booking oversight depends on booking data |
| E-10 | E-02–E-09 | Audit instrumentation follows implemented state changes |
| E-11 | E-01–E-10 | Acceptance tests need working increments |
| F-01 | D-02 | No MVP work |
| F-02 | FR-006 | No MVP work |
| F-03–F-05 | Product scope change | Explicitly outside MVP |

No circular dependency is introduced. Forward dependencies are only through published interfaces or mock contracts.

## 3. Task and Subtask Breakdown

Task IDs use `T-<story>-<task>`; cross-cutting IDs use `X-<number>`. Subtasks use a lowercase letter suffix when a task needs decomposition. Areas are the responsible development area, not separate teams.

### 3.1 Task register

| Task ID | Parent | Description | Area | Expected deliverable | Est. h |
|---|---|---|---|---|---:|
| X-00 | E-01 | Close approval gate and blocking decisions for current sprint | Planning | Signed decision record | 6 |
| X-01 | E-01 | Scaffold independent client/server Next.js TypeScript apps and shared type source | Full-stack / Deployment | Two buildable deployables; shared types | 12 |
| X-02 | E-01 | Resolve U-01 origin, cookie and CORS/CSRF strategy | Auth / Security | Decision record and config baseline | 6 |
| X-03 | E-01 | Configure Atlas cluster, network access, Vercel environments and secret inventory | Database / Deployment | Connected environments; no secrets in repo | 10 |
| T-001-01 | US-001 | Build route/template/journey read queries and indexes | Backend / Database | Query helpers for search | 6 |
| T-001-02 | US-001 | Implement `GET /search` and `GET /journeys/{id}` | Backend | Contract-compliant endpoints | 8 |
| T-001-03 | US-001 | Build search form, results list and journey detail UI | Frontend | Public search screens | 6 |
| T-001-04 | US-001 | Validate date/stop rules and verify AC-001 | Backend / QA | Validation logic and test evidence | 4 |
| T-002-01 | US-002 | Align Better Auth user/session storage with domain `users` | Auth / Database | Integration mapping | 6 |
| T-002-02 | US-002 | Implement registration API with server-assigned passenger role | Backend / Auth | Safe registration endpoint | 4 |
| T-002-03 | US-002 | Build registration UI and field errors | Frontend | Register screen | 4 |
| T-002-04 | US-002 | Verify AC-002 and AU-01–AU-03 | QA | Test evidence | 2 |
| T-003-01 | US-003 | Apply session cookie, `Secure`/`HttpOnly`, CORS and CSRF baseline | Auth / Security | Session configuration | 6 |
| T-003-02 | US-003 | Build login/logout UI and `/me` endpoint | Frontend / Backend | Working session screens/API | 8 |
| T-003-03 | US-003 | Add role and ownership guard helpers on protected routes | Backend / Auth | Reusable guards | 4 |
| T-003-04 | US-003 | Verify AU-04–AU-12 and AC-003 | QA | Test evidence | 2 |
| T-004-01 | US-004 | Define fare types and active configuration reader | Backend / Database | Typed fare domain reader | 6 |
| T-004-02 | US-004 | Implement selected-stop distance sum, slab and service-charge calculation | Backend | Fare engine | 8 |
| T-004-03 | US-004 | Display fare in search and expose booking snapshot hook | Frontend / Backend | Fare display and snapshot call | 6 |
| T-004-04 | US-004 | Verify AC-004 and CP-10 | QA | Test evidence | 4 |
| T-005-01 | US-005 | Create booking schema, indexes and unique reference service | Database / Backend | Booking persistence foundation | 6 |
| T-005-02 | US-005 | Implement atomic hold transaction with conditional counter update | Backend / Database | Safe booking creation | 10 |
| T-005-03 | US-005 | Implement booking create/list/detail APIs with ownership | Backend | Passenger booking endpoints | 8 |
| T-005-04 | US-005 | Build passenger-details, review and hold-countdown UI | Frontend | Booking flow screens | 8 |
| T-005-05 | US-005 | Implement expiry trigger and `holdReleased` guard | Backend / Integration | 10-minute release path | 6 |
| T-005-06 | US-005 | Verify AC-005 and CB-01–CB-10 booking cases | QA | Test evidence | 6 |
| T-006-01 | US-006 | Verify last-seat conditional update under concurrency | Backend / Database | Concurrency proof | 6 |
| T-006-02 | US-006 | Verify journey-wide capacity for overlapping stop pairs | Backend | Capacity-rule proof | 4 |
| T-006-03 | US-006 | Execute assigned CB scenarios and record defects | QA | Defect/test log | 6 |
| T-007-01 | US-007 | Configure SSLCOMMERZ sandbox adapter and hash secret | Payment / Integration | Gateway adapter | 8 |
| T-007-02 | US-007 | Implement checkout initiation and payment record | Backend / Payment | `POST /payments` | 8 |
| T-007-03 | US-007 | Build payment page and hosted-checkout redirect UX | Frontend | Payment screen | 8 |
| T-007-04 | US-007 | Implement return status display and verify AC-007 | Frontend / QA | Return screen and evidence | 8 |
| T-008-01 | US-008 | Implement IPN signature/hash and amount/transaction validation | Payment / Backend | Trusted callback validation | 10 |
| T-008-02 | US-008 | Add payment idempotency schema and `processedCallbacks` | Database / Backend | Replay-safe payment state | 8 |
| T-008-03 | US-008 | Implement guarded confirmation, counter swap and ticket trigger | Backend / Database | Safe confirmation transition | 8 |
| T-008-04 | US-008 | Verify CP-01–CP-10 and AU-16/17 | QA | Test evidence | 6 |
| T-009-01 | US-009 | Define provider-agnostic email interface and Resend adapter | Email / Integration | Email adapter | 8 |
| T-009-02 | US-009 | Render immutable ticket content for email and screen | Backend / Frontend | Ticket template | 6 |
| T-009-03 | US-009 | Add send-once guard and delivery status update | Backend / Database | One-email guarantee | 4 |
| T-009-04 | US-009 | Verify AC-009 and CP-09 | QA | Test evidence | 2 |
| T-010-01 | US-010 | Implement ownership-scoped booking/ticket APIs | Backend | Safe lookup endpoints | 8 |
| T-010-02 | US-010 | Build My Bookings and ticket view screens | Frontend | Passenger self-service UI | 8 |
| T-010-03 | US-010 | Verify AC-010 and AU-13–AU-15 | QA | Test evidence | 4 |
| T-011-01 | US-011 | Implement station/train CRUD APIs and validation | Backend / Database | Safe catalog endpoints | 8 |
| T-011-02 | US-011 | Implement route stop CRUD API and distance validation | Backend / Database | Route endpoints | 10 |
| T-011-03 | US-011 | Implement template CRUD and 30-day journey generation | Backend / Database | Journey generation path | 10 |
| T-011-04 | US-011 | Build admin catalog list/create/edit screens | Frontend | Admin catalog UI | 12 |
| T-011-05 | US-011 | Add catalog audit writes and verify AC-011 | Backend / QA | Audit/test evidence | 4 |
| T-012-01 | US-012 | Implement fare configuration schema and active-config API | Backend / Database | Fare config endpoints | 8 |
| T-012-02 | US-012 | Build admin fare slab/service-charge form | Frontend | Fare config UI | 6 |
| T-012-03 | US-012 | Validate overlaps/negatives and verify AC-012 | Backend / QA | Test evidence | 4 |
| T-013-01 | US-013 | Implement capacity update API with occupied-seat floor | Backend | Guarded capacity endpoint | 6 |
| T-013-02 | US-013 | Build admin journey capacity editor | Frontend | Capacity UI | 6 |
| T-013-03 | US-013 | Verify AC-013 and CB-07 | QA | Test evidence | 2 |
| T-014-01 | US-014 | Implement admin booking list/detail APIs | Backend | Read-only admin endpoints | 8 |
| T-014-02 | US-014 | Build admin booking list/detail screens | Frontend | Read-only admin UI | 6 |
| T-014-03 | US-014 | Verify AC-014 and AU-14 | QA | Test evidence | 2 |
| T-015-01 | US-015 | Implement append-only audit schema and writer helper | Database / Backend | Audit foundation | 8 |
| T-015-02 | US-015 | Instrument booking, payment and admin state changes | Backend | Material-action audit records | 8 |
| T-015-03 | US-015 | Build audit read endpoint/screen after U-12 | Backend / Frontend | Gated audit view | 6 |
| T-015-04 | US-015 | Verify redaction, append-only rule and AC-015 | QA | Test evidence | 4 |
| T-016-01 | US-016 | Close D-02 and record approved Operator permissions | Planning | Decision record | 1 |
| T-016-02 | US-016 | Implement approved Operator flows after decision | TBD | TBD after D-02 | TBD |
| T-017-01 | US-017 | Close FR-006 and record approved recovery/verification behaviour | Planning | Decision record | 1 |
| T-017-02 | US-017 | Implement approved recovery/verification flow | TBD | TBD after FR-006 | TBD |
| X-04 | E-10 | Apply security hardening pass and dependency scan | Security | Security checklist evidence | 18 |
| X-05 | E-11 | Set up unit/integration/API/E2E/security harnesses | QA / Tooling | Runnable test harnesses | 12 |
| X-06 | E-11 | Deploy final two-app release, smoke test and hand over runbook | Deployment / QA | Release evidence and handover | 12 |
| X-07 | E-11 | Run full integration regression and defect-fix pass | QA / Full-stack | Regression evidence | 6 |
| X-08 | E-11 | Compile release evidence and owner acceptance packet | Planning / QA | Sign-off packet | 14 |

### 3.2 Subtasks for decomposed tasks

| Subtask ID | Parent | Subtask description | Deliverable |
|---|---|---|---|
| T-002-01a | T-002-01 | Map Better Auth user fields to domain `users` | Field mapping |
| T-002-01b | T-002-01 | Keep provider session/account collections outside domain collections | Boundary note |
| T-003-01a | T-003-01 | Apply U-01 origin strategy | Origin decision applied |
| T-003-01b | T-003-01 | Set cookie flags and CORS allowlist | Config baseline |
| T-005-02a | T-005-02 | Conditional `heldCount` increment within journey counter guard | Atomic update |
| T-005-02b | T-005-02 | Insert booking and audit in same transaction | Transaction path |
| T-005-02c | T-005-02 | Roll back cleanly on write failure | Failure proof |
| T-005-05a | T-005-05 | Implement expiry scan/task mechanism from U-08 | Expiry trigger |
| T-005-05b | T-005-05 | Add `holdReleased` double-decrement guard | Guard logic |
| T-005-05c | T-005-05 | Prove 60-second transition target | Timing evidence |
| T-008-01a | T-008-01 | Store hash secret server-side only | Secret config |
| T-008-01b | T-008-01 | Verify gateway signature/hash | Validation logic |
| T-008-01c | T-008-01 | Match callback amount to `fareSnapshot` | Amount guard |
| T-008-03a | T-008-03 | Guard booking transition by status, hold deadline and `holdReleased` | State guard |
| T-008-03b | T-008-03 | Swap `heldCount` to `confirmedCount` exactly once | Counter transition |
| T-008-03c | T-008-03 | Trigger ticket creation and audit after confirmation | Side effects |
| T-011-03a | T-011-03 | Implement template CRUD and active flag | Template endpoints |
| T-011-03b | T-011-03 | Generate one journey per template/date in 30-day window | Journey generator |
| T-011-03c | T-011-03 | Enforce `(templateId, journeyDate)` uniqueness | Duplicate guard |
| T-015-02a | T-015-02 | Instrument booking created/expired | Booking audit events |
| T-015-02b | T-015-02 | Instrument payment verified/failed | Payment audit events |
| T-015-02c | T-015-02 | Instrument admin CRUD writes | Admin audit events |

## 4. Dependency Management

### 4.1 Story and task prerequisites

| Story / task group | Prerequisite | Blocking relationship |
|---|---|---|
| X-01, X-03 | X-00 | Foundation cannot be configured until approval/decisions are recorded |
| X-02 | X-00 | U-01 must be closed before cookie/CORS baseline |
| US-002, US-003 | X-01, X-02, X-03, U-16 | Better Auth cannot be safely integrated without origin and collection decisions |
| US-011 | T-003-03 | Admin catalog writes require admin guard |
| US-012 | T-011-02 | Fare distance depends on route stops |
| US-001 | T-011-03, T-012-01 | Real search needs generated journeys and active fare config; UI may use contract mocks earlier |
| US-004 | T-011-02, T-012-01 | Distance and config are required for calculation |
| US-005 | T-003-03, T-004-02, T-011-03, U-05, U-08 | Booking needs identity, fare, journeys and an agreed expiry trigger |
| US-006 | T-005-02 | Concurrency proof requires the transactional hold |
| US-007 | T-005-03 | Payment initiation needs a booking |
| US-008 | T-007-02, U-19 | Callback verification needs a payment record and credentials |
| US-009 | T-008-03, U-11 | Email must follow verified confirmation and a verified sender |
| US-010 | T-005-03 | History/ticket need booking APIs |
| US-013 | T-011-03, T-005-02 | Capacity floor depends on generated journeys and counters |
| US-014 | T-005-03 | Admin booking read needs booking records |
| US-015 | T-015-01 and each state-changing task | Audit instrumentation follows implemented events |
| X-04 | Feature tasks in S2–S11 | Final security pass needs the surface to exist |
| X-05 | X-01 and API contract baseline | Harnesses need deployable apps and stable contracts |
| X-06 | X-07, X-08 | Final deployment follows regression and sign-off evidence |

### 4.2 Parallelizable work

- UI screens can be built from API-contract mocks while backend endpoints are implemented.
- US-011 backend catalog work and US-012 fare configuration work can overlap after T-011-02.
- T-005-04 booking UI can overlap with T-005-02/03 backend work once the contract is agreed.
- T-009-02 ticket rendering can overlap with final payment tests after ticket fields are fixed.
- X-05 test harness setup can begin in S2 and be extended each sprint.
- Security checklist preparation can proceed throughout; the final pass X-04 remains after features.

### 4.3 Logical execution sequence

1. Approve decisions and establish two deployables (S1).
2. Establish identity, sessions and RBAC (S2).
3. Build catalog, routes, templates and journeys, then fare configuration (S3–S4).
4. Enable public search and fare display (S5–S6).
5. Implement booking hold, expiry and no-double-booking (S6–S7).
6. Add payment checkout and trusted callbacks (S8–S9).
7. Add ticketing, email and passenger self-service (S9–S10).
8. Add admin oversight, audit and security hardening (S11–S12).
9. Run regression, deploy two apps and hand over (S13).

### 4.4 Critical path

`X-00 → X-02/X-01/X-03 → T-003-03 → T-011-02/T-011-03 → T-004-02 → T-005-02/T-005-05 → T-008-01/T-008-03 → T-009-03 → T-015-02 → X-04/X-05/X-07 → X-08/X-06`

### 4.5 Critical dependencies that can delay the project

| Dependency | Why critical | Owner action |
|---|---|---|
| U-01 origin/cookie/CORS | Blocks reliable sessions in two deployments | Close in S1 |
| U-16 Better Auth alignment | Blocks data layer and identity integration | Close before S2 |
| U-02 admin creation | Blocks admin login/admin screens | Close before admin epic completion |
| U-05 capacity-only confirmation | Blocks booking shape | Confirm before S6 |
| U-08 expiry trigger | Blocks 60-second hold release | Decide before S6 |
| U-19 SSLCOMMERZ credentials/hash config | Blocks payment integration | Provide before S8 |
| U-11 Resend sender/domain | Blocks email test/launch | Provide before S9 |
| T-005-02 transaction correctness | Blocks payment and ticketing correctness | Prioritise review and tests |
| T-008-03 guarded confirmation | Blocks double-confirm prevention | Prioritise replay tests |
| X-04/X-07 | Blocks release confidence | Do not compress final sprint |

### 4.6 Cycle check

No task depends on a later task in the sequence. Forward dependencies are satisfied through interface contracts or mocks. US-016 and US-017 are excluded from the cycle because their implementation prerequisites D-02 and FR-006 are unresolved.

## 5. Milestone Planning

| Milestone | Objective | Epics / capabilities | Deliverables | Completion criteria | Sprints | Dependencies |
|---|---|---|---|---|---|---|
| M-01 Foundation Ready | Establish safe two-deployment base | E-01: independent apps, secrets, environment | Two buildable apps, shared types, env inventory, U-01/U-16 decisions | Both apps smoke-test; no secrets in repo | S1 | X-00, U-01, U-16 |
| M-02 Identity and Access Ready | Trusted registration, login and roles | E-02: passenger/admin sessions and RBAC | Better Auth integration, role guards, `/me` | AU-01–AU-12 and AC-002/AC-003 pass | S2 | M-01, U-02 |
| M-03 Catalog and Fare Config Ready | Admin can define operational data and prices | E-03, E-04: catalog, templates, fare config | Admin CRUD APIs/UI, journey generation, fare form | AC-011/AC-012 pass; 30-day generation verified | S3–S4 | M-02, T-011-02 |
| M-04 Searchable Inventory Ready | Public can see live journeys and fares | E-05: search, journey detail, sold-out | Search/results/detail screens and APIs | AC-001/AC-004 pass; counters never cached | S5–S6 | M-03 |
| M-05 Booking and Hold Correct | One seat held safely with reliable expiry | E-06: booking, hold, no double booking | Booking flow, expiry trigger, history/ticket APIs | CB-01–CB-10 and AC-005/AC-006 pass | S6–S7 | M-04, U-05, U-08 |
| M-06 Payment Verified | Only verified callbacks confirm bookings | E-07: checkout, IPN, idempotency | Checkout flow, IPN handler, return status | CP-01–CP-10 and AU-16/17 pass | S8–S9 | M-05, U-19 |
| M-07 Self-Service Ticketing Ready | Passenger can view ticket and receive one email | E-06, E-08: history, ticket, email | My Bookings, ticket view, Resend adapter | AC-009/AC-010 and CP-09 pass | S9–S10 | M-06, U-11 |
| M-08 Audit, Security and Admin Oversight Ready | Material actions recorded and surface hardened | E-09, E-10: admin reads, audit, security | Admin booking list, audit view, security evidence | AC-014/AC-015 pass; security checklist passes | S11–S12 | M-05, M-07, U-12, U-13 |
| M-09 MVP Feature Complete | All defined MVP stories accepted | All MVP epics | Complete increment ready for final regression | All US-001–US-015 criteria pass; US-016/017 excluded | S12 | M-01–M-08 |
| M-10 Release Candidate Deployed | Final two-app release handed over | E-01, E-11: deployment and release evidence | Production-like deployment, smoke evidence, runbook | X-06/X-08 complete; owner sign-off | S13 | M-09, U-14, U-20 |

## 6. Project Timeline

- **Estimated duration:** 26 relative weeks.
- **Sprint duration:** 2 weeks; 13 sprints.
- **Capacity assumption:** 24 focused hours/week, 48 hours/sprint; 44 hours planned, 4 hours variance buffer.
- **Planning estimates:** approximately 480 planned hours including cross-cutting work and release evidence.
- **MVP completion target:** end of Sprint 12 / Week 24.
- **Final deployment target:** end of Sprint 13 / Week 26.

| Sprint | Relative weeks | Main focus | Milestone | Critical path | Key dependencies |
|---|---|---|---|---|---|
| S1 | 1–2 | Decisions, foundation, two deployables | M-01 | Yes | U-01, U-16 |
| S2 | 3–4 | Identity, sessions, RBAC | M-02 | Yes | M-01, U-02 |
| S3 | 5–6 | Catalog and journey generation | M-03 partial | Yes | M-02 |
| S4 | 7–8 | Catalog UI and fare configuration | M-03 | No | T-011-02 |
| S5 | 9–10 | Public search and capacity admin | M-04 partial | Yes | M-03 |
| S6 | 11–12 | Fare engine and booking transaction start | M-04/M-05 | Yes | M-04, U-05, U-08 |
| S7 | 13–14 | Booking completion and concurrency | M-05 | Yes | T-005-02 |
| S8 | 15–16 | Payment checkout and IPN validation start | M-06 partial | Yes | M-05, U-19 |
| S9 | 17–18 | Callback idempotency and email adapter | M-06/M-07 | Yes | U-11 |
| S10 | 19–20 | Ticket, email and passenger self-service | M-07 | Yes | M-06 |
| S11 | 21–22 | Admin oversight and audit instrumentation | M-08 partial | Yes | M-07, U-12 |
| S12 | 23–24 | Security hardening, harnesses, regression | M-08/M-09 | Yes | U-13 |
| S13 | 25–26 | Release evidence and deployment | M-10 | Yes | M-09, U-14, U-20 |

## 7. Sprint Planning

| Sprint | Objective | Prioritised stories / tasks | Deliverable | Verification / exit | Dependencies |
|---|---|---|---|---|---|
| S1 | Establish approved, safe foundation | X-00, X-01, X-02, X-03 | Two buildable deployables; shared types; decision record | Smoke build; origin and Better Auth decisions recorded | Owner approvals |
| S2 | Make identity trustworthy | US-002, US-003 | Register/login/logout, `/me`, role and ownership guards | AU-01–AU-12; AC-002/AC-003 | S1, U-02 |
| S3 | Build operational data backend | T-011-01, T-011-02, T-011-03, T-011-05 | Catalog APIs, templates, 30-day journeys, audit writes | Route validation; journey generation proof | S2 |
| S4 | Finish admin catalog and pricing config | T-011-04, US-012 | Admin catalog/fare screens and APIs | AC-011, AC-012 | S3 |
| S5 | Enable public discovery and capacity edits | US-001, US-013 | Search, journey detail, capacity editor | AC-001, AC-013, CB-07 | S4 |
| S6 | Start safe booking with server-owned fare | US-004, T-005-01, T-005-02 | Fare engine, booking schema, atomic hold | AC-004, atomic transaction proof | S5, U-05, U-08 |
| S7 | Complete booking and prove no double booking | T-005-03–06, US-006 | Booking flow, expiry, history/ticket APIs, concurrency evidence | AC-005, AC-006, CB-01–CB-10 | S6 |
| S8 | Start trusted checkout | US-007, T-008-01 | Sandbox adapter, payment record, signature validation | AC-007; invalid signature rejected | S7, U-19 |
| S9 | Complete idempotent confirmation and email base | T-008-02–04, T-009-01, T-009-02 | Replay-safe payment, ticket template, email adapter | CP-01–CP-10, AU-16/17 | S8, U-11 |
| S10 | Deliver passenger self-service | T-009-03, T-009-04, US-010, T-015-01 | One-email guarantee, My Bookings, ticket view, audit base | AC-009, AC-010, CP-09 | S9 |
| S11 | Add admin oversight and audit visibility | US-014, T-015-02, T-015-03, T-015-04 | Read-only booking list, gated audit view, redaction proof | AC-014, AC-015 | S10, U-12 |
| S12 | Harden and prove the increment | X-04, X-05, X-07 | Security evidence, harnesses, regression evidence | Security checklist; release readiness | S11, U-13 |
| S13 | Release and hand over | X-06, X-08 | Deployed two-app release, smoke evidence, sign-off packet | M-10 completion criteria | S12, U-14, U-20 |

Blocked stories US-016 and US-017 are not assigned to any sprint. T-016-01 and T-017-01 are decision-gate tasks that can be scheduled only when the owner releases D-02 or FR-006; implementation remains TBD.

## Decision log

| ID | Topic | Decision | Status |
|---|---|---|---|
| SP-01 | Epic set | 11 MVP epics and 5 future epics identified from approved requirements; no duplicate stories | Approved 2026-11-30 |
| SP-02 | Task breakdown | All defined stories decomposed into independently verifiable tasks with effort estimates | Approved 2026-11-30 |
| SP-03 | Scheduling | 13 two-week sprints over 26 relative weeks at solo-developer capacity | Approved 2026-11-30 |
| SP-04 | Blocked work | US-016 and US-017 excluded from sprints until D-02/FR-006 are resolved | Approved 2026-11-30 |
| SP-05 | Document status | Complete — awaiting approval; no implementation started | Open |