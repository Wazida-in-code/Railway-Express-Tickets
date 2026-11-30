# Stage 10 — Execution Plan: Railway Ticket Booking System

**Status:** Complete — awaiting approval · **Prepared:** 2026-11-30

This is an execution roadmap only. No application code, tests or configuration are written or run, and no existing planning document is modified. It is derived solely from the project documentation inspected for this stage.

**Status key:** [C] Confirmed from approved documentation · [A] Assumption derived by analysis · [O] Open question.

## 1. Documentation Audit — Source-of-Truth Status

### 1.1 Completed and approved planning documents

| Document | Status recorded | Use in this plan |
|---|---|---|
| `01-project-overview.md` | Approved with revisions | Product scope, roles, technology stack, in/out of scope |
| `02-functional-requirements.md` | Approved | Module-level MVP requirements FR-01–FR-11 |
| `02-SRS.md` | Approved | Authoritative requirements, user stories, business rules and decisions D-01–D-04; its change-control section states it is the single source of truth |
| `03-non-functional-requirements.md` | Approved | Performance, correctness, security, deployment and time-zone constraints |
| `04-user-roles-and-permissions.md` | Approved with pending role-definition item | Passenger/Operator/Admin matrix; Operator remains TBD |
| `04-ux-and-user-journey.md` | Approved | Sitemap, journeys J-01–J-10 and UX rules |
| `05-domain-model.md` | Approved | 11 entities, value objects, exclusions and domain rules |
| `05-system-architecture.md` | Approved | Module boundaries, client/server responsibilities, two-deployment topology |

### 1.2 Complete but not yet approved planning documents

| Document | Status recorded | How treated here |
|---|---|---|
| `07-database-design.md` | Complete — awaiting approval | Design baseline for collections, indexes and transactions; approval gate before implementation |
| `08-api-contracts.md` | Complete — awaiting approval | Design baseline for 29 endpoints and flows; approval gate before implementation |
| `09-testing-strategy.md` | Complete — awaiting approval | Design baseline for test levels and CB/CP/AU scenarios; approval gate before test execution |
| `09-security-design.md` | Complete — awaiting approval | Design baseline for threat controls and checklist; approval gate before implementation |
| `10-use-case-acceptance-criteria.md` | Complete — awaiting approval | Design baseline for 17 use cases and Given-When-Then criteria; approval gate before acceptance testing |

These five files are used as **finalized planning baselines** for this plan only. Their recorded status was not changed. Implementation must not start until the product owner approves them or confirms in writing that they are final.

### 1.3 Dependency map

```text
01 Overview
  → 02 Functional Requirements / 02 SRS / 03 NFR / 04 Roles
    → 04 UX Journeys + 05 Domain Model
      → 05 System Architecture
        → 07 Database Design + 08 API Contracts
          → 09 Testing Strategy + 09 Security Design + 10 Use Case Acceptance Criteria
            → Stage 10 Execution Plan
```

The approved SRS change-control rule is applied: where older documents still show an item as open but the SRS has an approved decision, the SRS decision is used and the older wording is recorded as documentation drift below. No approved document is silently edited.

## 2. Conflicts and Documentation Drift Identified

| ID | Documents | Finding | Treatment in this plan |
|---|---|---|---|
| C-01 | `01-project-overview.md` §8/§10 vs `02-SRS.md` D-01/D-03/D-04 and NFR-012 | Overview still calls fare formula, distance source, schedule recurrence and time zone open; SRS resolved them | Use SRS decisions. Flag for later owner-requested correction only |
| C-02 | `02-functional-requirements.md` FR-02-07, FR-03-06, FR-04-04 vs SRS/DM/DB | FR document marks recurrence, capacity basis and fare formula open; SRS/DM resolved them | Use SRS/DM/DB baseline; record drift |
| C-03 | `02-SRS.md` FR-017 vs `05-domain-model.md` AS-002 and DB design | SRS leaves seat numbering vs capacity-only open; domain and DB explicitly exclude Seat and use capacity-only | Do not invent seat numbers. Treat capacity-only as the design baseline, but require owner confirmation before implementation |
| C-04 | `01-project-overview.md` "same application" vs `05-system-architecture.md` SA-03 | Overview says admin screens are in the same application; SA-03 mandates two independent deployments | Apply SA-03: two Next.js deployments; admin screens live in the client application. This is a topology clarification, not a new portal |
| C-05 | `02-SRS.md` FR-010 vs FR-012 and domain/DB | FR-010 describes dated schedules; FR-012 describes daily recurring templates | Use the approved template → generated journey model from DM E5/E6 and `scheduleTemplates`/`journeys` |
| C-06 | `04-user-roles-and-permissions.md` payment view row vs `08-api-contracts.md` | Roles doc suggests admin may view payment details; API has only admin booking read, no payment-detail endpoint | Keep unresolved; do not create an endpoint until decided |
| C-07 | `05-system-architecture.md` open hold-expiry trigger vs DB/testing expiry assumptions | Architecture leaves trigger open; DB and testing require a guarded expiry scan/task | Blocking decision before implementation; no trigger mechanism is invented here |
| C-08 | `08-api-contracts.md` API-02 vs testing CB-06 | Strict request-level idempotency is open; capacity guard is defined but `Idempotency-Key` is not | Decide before public launch if duplicate submits need request-level idempotency |

No silent choice is made for genuinely unresolved items. Items in Section 3 remain owner decisions.

## 3. Unresolved Decisions Register

| ID | Decision | Source | Impact | Gate |
|---|---|---|---|---|
| U-01 | Client/server origin strategy, cookie `SameSite` and CORS/CSRF behaviour | SA-04, SEC-02 | Session reliability across two deployments | **Blocking before implementation/deployment** |
| U-02 | Admin account creation method | FR-005, AS-006 | Needed for admin login and role bootstrap | **Blocking before admin flows** |
| U-03 | Password reset and email verification behaviour | FR-006 | Not in MVP unless decided | Deferred |
| U-04 | Operator permissions | D-02, FR-046 | Operator access stays denied by default | Deferred; deny-by-default |
| U-05 | Confirm capacity-only inventory vs seat numbering | C-03 / FR-017 | Affects UI, DB and API shape | **Blocking confirmation** |
| U-06 | Exact booking reference format | FR-030, AS-007, DB-02 | Tests verify uniqueness only | Non-blocking if generated default accepted |
| U-07 | Overnight journeys / arrival before departure | DM §4.2, DB-02, QA-02 | Affects journey generation and validation | Blocking if overnight templates are enabled |
| U-08 | Hold-expiry trigger mechanism | Architecture §8, C-07 | Must meet 60-second expiry target | **Blocking before implementation** |
| U-09 | Missing-IPN reconciliation policy | FR-038, API-02 | Expired-booking path is defined; reconciliation is not | Non-blocking; record later |
| U-10 | Email retry/failure policy | FR-041, DB-02 | Failure logging is defined; retry is not | Non-blocking |
| U-11 | Resend domain and sender verification | FR-042, DE-002 | Email delivery testing and launch | **Blocking before email integration test/launch** |
| U-12 | Admin audit-log visibility and retention | FR-045, API-02 | Affects `/admin/audit-logs` endpoint | Blocking for that endpoint only |
| U-13 | Rate-limit thresholds | NFR-015, API-02, SEC-02 | Required before public exposure | **Blocking before public deployment** |
| U-14 | Backup and retention policy | NFR-010, SEC-02 | Production-like operation | Blocking before production-like launch |
| U-15 | Request-level `Idempotency-Key` | API-02, C-08 | Duplicate submit semantics | Blocking before launch if required |
| U-16 | Better Auth collection alignment with domain `users` | DB design §7 | Data-layer integration detail | **Blocking before data layer integration** |
| U-17 | Accessibility target adoption | NFR-007, QA-02 | WCAG 2.1 AA basics are proposed, not confirmed | Decide before accessibility sign-off |
| U-18 | Detailed Bangladesh Railway-inspired operational rules | Overview §10 | Not supplied; no rules invented | Provide if required; not consumed by current MVP plan |
| U-19 | SSLCOMMERZ sandbox credentials and hash/IPN configuration | DE-001 | Payment adapter and verification testing | **Blocking before payment integration** |
| U-20 | Formal incident-response process | Security §7.3 | Outline exists, formal process open | Non-blocking for MVP; required for production operation |

## 4. Execution Principles

1. **Approved first:** Phase 1 cannot start until Section 1.2 documents are approved and blocking U-items are resolved.
2. **SRS authority:** Use `02-SRS.md` decisions for conflicts; keep drift visible in Section 2.
3. **Two deployables:** Client and server are independent Next.js/TypeScript deployments (SA-03). Logical domain modules stay inside the server deployable.
4. **Server owns truth:** Availability, fare, roles, ownership, payment confirmation and state transitions are server-side only.
5. **Availability is live:** `availableSeats = capacity − confirmedCount − heldCount`; never cached.
6. **Correctness over optimisation:** Use transactions and guarded counters for booking/payment operations.
7. **Scope guard:** No cancellation, refund, rescheduling, RAC/waitlist, quotas, PNR, Coach, Seat, seat map or interactive seat selection.
8. **No silent scope expansion:** Operator stays denied until U-04 is resolved.
9. **Beginner-friendly database:** Keep the documented Atlas collection structure, indexes and typed data-access layer readable.
10. **No code in this stage:** This document schedules future work; it does not implement it.

## 5. Approval Gate Before Implementation

Product owner confirmation is required for:

- Approval of the five complete-but-awaiting-approval documents in Section 1.2.
- Blocking decisions U-01, U-02, U-05, U-07, U-08, U-11, U-12, U-13, U-14, U-16 and U-19 as applicable to the phase being started.
- Confirmation that the drift items C-01–C-05 are accepted as documentation issues, not scope changes.
- Acceptance of non-blocking deferred items U-03, U-04, U-06, U-09, U-10, U-17, U-18 and U-20.

## 6. Phase Plan

### 6.1 Phase overview

| Phase | Name | Depends on | Exit criterion |
|---|---|---|---|
| P0 | Decision closure and approval | Documentation audit | Blocking decisions and document approvals recorded |
| P1 | Two-deployment foundation | P0 | Client and server deployables build; origins/secrets resolved |
| P2 | Database foundation | P1 | 11 collections, indexes, validation and journey generation ready |
| P3 | Identity, sessions and RBAC | P1, P2, U-01/U-02/U-16 | AU-01–AU-12 pass where unblocked |
| P4 | Admin catalog and scheduling | P2, P3 | AC-011-01–05 pass |
| P5 | Pricing and public search | P2, P4 | AC-001 and AC-004 pass |
| P6 | Booking and inventory | P3, P5, U-05/U-08 | CB-01–CB-10 pass |
| P7 | Payment and callback | P6, U-19 | CP-01–CP-10 and AU-16/17 pass |
| P8 | Ticketing and email | P7, U-11 | AC-009 and CP-09 pass |
| P9 | Admin bookings, audit and observability | P3, P6, P7, U-12 for audit UI | AC-014/AC-015 pass |
| P10 | Security and resilience hardening | P1–P9, U-13 | Security checklist complete |
| P11 | Test execution and acceptance | P1–P10 | Release criteria in testing strategy pass |
| P12 | Deployment and handover | P11, U-14/U-20 for production | Owner sign-off |

Suggested order: **P0 → P1 → P2 → P3 → P4/P5 → P6 → P7 → P8/P9 → P10 → P11 → P12**. P4 and P5 may overlap after P2; P8 and P9 may overlap after P7.

### 6.2 Detailed phases

#### P0 — Decision closure and approval

- **Tasks:** Confirm approval of Section 1.2 documents; resolve blocking U-items; acknowledge C-01–C-08; record accepted defaults for non-blocking items.
- **Sources:** Sections 1–5 of this plan.
- **Exit:** No implementation starts while a blocking item for the next phase remains open.

#### P1 — Two-deployment foundation

- **Tasks:** Establish independent client and server Next.js/TypeScript deployables; define one shared source for role/booking/payment types; prepare Vercel environments; inventory secrets; configure Atlas project/network access; confirm HTTPS and environment separation.
- **Sources:** SA-02, SA-03, SA-04, NFR-011, Security §7.
- **Exit:** Both deployables build and smoke-test; U-01 and U-16 closed; no secret in source or client bundle.

#### P2 — Database foundation

- **Tasks:** Implement the 11 approved domain collections, embedded value objects, schema validation, unique indexes and typed module-scoped data access; generate journeys from daily templates for the rolling 30-day window; enforce referential checks in application logic.
- **Sources:** DM §1–4, DB design §1/§6, D-03.
- **Exit:** Unique indexes verified; one journey per template per date; no Coach/Seat/SeatReservation/Cancellation/Refund collection; U-05 confirmed.

#### P3 — Identity, sessions and RBAC

- **Tasks:** Wire Better Auth registration/login/logout; server-assign `passenger` role; implement admin creation method from U-02; resolve session cookie/CORS behaviour; add server-side role and ownership guards; deny Operator access by default.
- **Sources:** FR-001–FR-006, Roles matrix, API §1, Security §2–3.
- **Exit:** AU-01–AU-12 and AC-002/AC-003 pass where unblocked; client-supplied role never trusted.

#### P4 — Admin catalog and scheduling

- **Tasks:** Build admin APIs and client screens for stations, routes, trains, schedule templates and the single travel class; validate codes, ordered stops, segment distances, active flags and duplicate templates; write audit records for every admin write.
- **Sources:** US-011, AC-011, UX J-08, API admin catalog endpoints.
- **Exit:** AC-011-01–05 pass; deactivation uses `PATCH active=false`; no Delete endpoint.

#### P5 — Pricing and public search

- **Tasks:** Implement active fare configuration (slabs and service charge), distance sum between selected stops, class multiplier default 1, public station/train/route reads, search by origin/destination/date, journey detail and sold-out rendering.
- **Sources:** D-01, D-04, DM-02, US-001, US-004, API search endpoints.
- **Exit:** AC-001 and AC-004 pass; fare is server-computed and snapshotted at booking; availability reads live counters.

#### P6 — Booking and inventory

- **Tasks:** Implement booking creation transaction with conditional `heldCount` increment, unique reference, fare/passenger snapshots, `pending_payment`, 10-minute hold, guarded expiry trigger, booking history, ticket lookup with ownership and audit records.
- **Sources:** US-005, US-006, US-010, DB design §4, Testing §4.1.
- **Exit:** CB-01–CB-10 pass; `holdReleased` prevents double decrement; one seat per booking; no per-passenger cap.

#### P7 — Payment and callback

- **Tasks:** Implement hosted checkout initiation, `gatewayTransactionId`, SSLCOMMERZ hash/signature verification, amount match, read-only browser return, idempotent IPN handling, failed/expired/late paths, counter swap, ticket creation and audit records.
- **Sources:** US-007, US-008, DB design §5, API §5.1–5.2, Security §6.
- **Exit:** CP-01–CP-10 and AU-16/17 pass; browser return never confirms; no card data stored.

#### P8 — Ticketing and email

- **Tasks:** Render the immutable ticket value object; implement the provider-agnostic email interface with Resend as initial adapter; send one confirmation/e-ticket only after verified payment; record delivery status without changing booking status.
- **Sources:** US-009, FR-039–FR-042, DB design §5.5.
- **Exit:** AC-009-01–05 pass; no email before verification; replayed IPN causes no second email.

#### P9 — Admin bookings, audit and observability

- **Tasks:** Build the read-only admin booking list/detail; add audit-log read screen/endpoint only after U-12; add structured application logging, request IDs and alerts for role denials, invalid IPN signatures and database errors.
- **Sources:** US-014, US-015, FR-043–FR-048, Security §7.3.
- **Exit:** AC-014/AC-015 pass; audit is append-only; logs contain no PII, card data or secrets.

#### P10 — Security and resilience hardening

- **Tasks:** Apply rate limits after U-13; finalise CORS/CSRF and cookie strategy from U-01; enforce HTTPS/HSTS; use least-privilege Atlas users; reject NoSQL operator keys; scan dependencies; verify no debug output, PII or secrets in responses/logs.
- **Sources:** Security §4–8, NFR-004/NFR-015.
- **Exit:** Development and deployment checklists complete; all P0 threats in Security §1.3 mitigated and tested.

#### P11 — Test execution and acceptance

- **Tasks:** Execute unit, integration, API, end-to-end, security and concurrency tests; run CB-01–CB-10, CP-01–CP-10 and AU-01–AU-18; verify every Given-When-Then criterion in the use-case document; record defects against BR/NFR IDs.
- **Sources:** Testing strategy, use-case acceptance criteria, SRS acceptance criteria.
- **Exit:** All Must Have criteria pass; BR-002, BR-004, BR-005 and BR-006 demonstrated; residual O-items accepted by owner.

#### P12 — Deployment and handover

- **Tasks:** Deploy the two Vercel applications with separated environments; run production smoke journey; enable monitoring/alerts; verify backup/restore access after U-14; provide setup notes and an incident runbook after U-20; hand over owner-accepted decision log.
- **Sources:** Overview §7/§8, NFR-008/NFR-011, Security §7.
- **Exit:** Owner sign-off; no excluded feature present; documented open items handed over, not silently resolved.

## 7. Traceability from Business Rules to Execution

| Business rule | Phases | Primary verification |
|---|---|---|
| BR-001 Self-service booking | P1, P3, P5, P6 | US-001, US-005; AC-001, AC-005 |
| BR-002 Inventory correctness | P2, P6 | CB-01–CB-10; AC-005, AC-006, AC-013 |
| BR-003 Distance-based fares | P2, P5 | US-004, US-012; AC-004, AC-012; CP-10 |
| BR-004 Secure sandbox payment | P7 | US-007, US-008; CP-01–CP-10; AU-16/17 |
| BR-005 E-ticket and email | P8 | US-009; AC-009; CP-09 |
| BR-006 Roles and audit | P3, P9 | AU-01–AU-18; US-015; AC-015 |
| BR-007 Admin-managed config | P4, P5, P6 | US-011–US-013; AC-011–AC-013 |
| BR-008 30-day window | P2, P4, P5 | Journey generation tests; AC-001 |
| BR-009 Exclusions | All phases | Scope guard; no excluded entity, endpoint, screen or state |
| BR-010 Semi-production delivery | P1, P11, P12 | NFR targets; release readiness checklist |

## 8. Definition of Done and Release Gate

### 8.1 Phase definition of done

A phase is done only when:

1. Every task is traceable to an approved requirement, decision or completed design baseline.
2. Acceptance criteria or test IDs named for the phase have passed and been recorded.
3. Any blocking U-item for that phase is closed in the decision log.
4. No excluded feature was introduced.
5. No approved document was modified.
6. Evidence is recorded: test result references, smoke results or owner decision reference.

### 8.2 Release gate

Release is ready when all of the following are demonstrated:

- [ ] Five complete-but-awaiting-approval documents are approved or confirmed final.
- [ ] Blocking U-items for the implemented phases are closed.
- [ ] All 17 use cases are either accepted or explicitly blocked by D-02/FR-006.
- [ ] BR-002: no confirmed booking exceeds capacity.
- [ ] BR-004: confirmation occurs only through verified sandbox callback.
- [ ] BR-005: one e-ticket and one email occur only after verified payment.
- [ ] BR-006: roles are server-enforced and material actions are audit logged.
- [ ] NFR-002/NFR-003: availability is live, references unique and callbacks idempotent.
- [ ] NFR-014: hold expiry observed within 60 seconds of the 10-minute deadline.
- [ ] Security checklist development and deployment items pass.
- [ ] No PII, card data or secrets in responses, logs or client bundles.
- [ ] Dependency scan has no Critical/High findings.
- [ ] Two-deployment smoke journey passes from public search to confirmed ticket.
- [ ] Residual open items are accepted by the product owner.

## 9. Scope Guard — Explicit Non-Goals

The following must not appear in any phase, document update, API, screen, entity or test scope for this MVP:

- Cancellation, refund or rescheduling.
- RAC, waiting list or quotas.
- PNR.
- Coach, Seat or SeatReservation entities.
- Seat map, interactive seat selection or individual seat numbers unless U-05 explicitly changes the approved capacity-only baseline.
- Multiple active travel classes.
- Real-money payment processing.
- Separate admin portal, counter agent, QR scanning, SMS, reporting, loyalty, dynamic pricing or multi-language support.
- Native mobile app.
- Operator workflows before D-02 is resolved.
- Password reset or email verification flows before FR-006 is resolved.

## 10. Decision log

| ID | Topic | Decision | Status |
|---|---|---|---|
| EP-01 | Source set | Approved documents are authoritative; five complete-but-awaiting-approval documents are planning baselines only | Approved 2026-11-30 |
| EP-02 | Conflicts | C-01–C-08 recorded as drift or unresolved; no approved document modified | Approved 2026-11-30 |
| EP-03 | Unresolved decisions | U-01–U-20 carried into execution gates; no values invented | Approved 2026-11-30 |
| EP-04 | Plan status | Complete — awaiting approval; no implementation started | Open |