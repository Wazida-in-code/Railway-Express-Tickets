# Software Requirements Specification (SRS) — Railway Ticket Booking System

**Status:** Approved · **Started:** 2026-11-29 · **Approved:** 2026-11-29

This document consolidates and supersedes the earlier requirement notes in `02-functional-requirements.md`, `03-non-functional-requirements.md` and `04-user-roles-and-permissions.md`. It will become the single source of truth once approved.

## 1. Functional and Non-Functional Requirements

**Status key:** **[C]** Confirmed decision · **[A]** Assumption derived by analysis (validate before implementation) · **[O]** Open question; requirement is provisional.

### 1.1 Functional requirements

| ID | Module | Requirement | Status |
|---|---|---|---|
| FR-001 | Identity | Public visitors may browse stations, routes, trains, fares and availability without authentication. | [C] |
| FR-002 | Identity | Registration shall require a unique email address and password via Better Auth. | [C] |
| FR-003 | Identity | Login and logout shall use Better Auth managed sessions. | [C] |
| FR-004 | Identity | Roles `passenger`, `operator`, `admin` shall be stored server-side and enforced on every protected page and API; UI hiding is not authorization. | [C] |
| FR-005 | Identity | Admin account creation method (seed script vs admin screen) is not yet defined. | [O] |
| FR-006 | Identity | Password reset and email verification behaviour is not yet defined. | [O] |
| FR-007 | Catalog | Admin shall create, edit and deactivate stations with a unique code, name and active flag. | [C] |
| FR-008 | Catalog | Admin shall create/edit routes with an ordered station list and per-segment distances; total distance = sum of segments. | [C] |
| FR-009 | Catalog | Admin shall create/edit trains with a unique number, name and active flag. | [C] |
| FR-010 | Catalog | Admin shall create/edit schedules with train, route, journey date, departure/arrival times in Asia/Dhaka, and capacity for the single active class. | [C] |
| FR-011 | Catalog | Validation: route has at least two stations; journey date is not in the past; origin differs from destination. | [C] |
| FR-012 | Catalog | Admin defines daily recurring schedule templates (train, route, departure time, capacity); the system generates journey dates for the next 30 days. | [C] |
| FR-013 | Inventory | Available seats = capacity − confirmed bookings − active holds; availability shall not be served from cache. | [C] |
| FR-014 | Inventory | Maximum one seat per booking; no per-passenger ticket cap. | [C] |
| FR-015 | Inventory | Concurrent requests shall not exceed capacity: with one seat left, exactly one request may create a hold. | [C] |
| FR-016 | Inventory | A booking shall create a 10-minute hold; on expiry the seat is released and the booking becomes `expired` within 60 seconds. | [C] |
| FR-017 | Inventory | Capacity is assumed per train per journey date, not per route segment. Seat numbering vs capacity-only inventory is not yet defined. | [O] |
| FR-018 | Fare | Fare = slab fare for the distance between the selected origin and destination + configurable service charge; distance = sum of admin-defined inter-station segments between those stops (DM-02). | [C] |
| FR-019 | Fare | Admin shall configure distance slabs (min/max distance and fare amount) and the service charge; no values shall be hardcoded. | [C] |
| FR-020 | Fare | A class multiplier field shall exist with default 1 for the single active class, reserved for future classes. | [C] |
| FR-021 | Fare | Fare shall be displayed in search results and snapshotted onto the booking at creation. | [C] |
| FR-022 | Fare | Later changes to fare configuration shall not alter an existing booking's snapshotted fare. | [C] |
| FR-023 | Search | Any visitor (authenticated or not) may search by origin, destination and journey date. | [C] |
| FR-024 | Search | Results shall show train, departure/arrival times, remaining seats and calculated fare. | [C] |
| FR-025 | Search | Zero availability shall display "sold out"; no waitlist or RAC option shall be offered. | [C] |
| FR-026 | Search | Search shall reject past dates and identical origin/destination with a clear message. | [C] |
| FR-027 | Booking | Only authenticated passengers may create bookings. | [C] |
| FR-028 | Booking | Before creation the system shall validate passenger details, journey date, route, train and seat availability. | [C] |
| FR-029 | Booking | Booking creation shall generate a globally unique server-side reference (not a PNR), status `pending_payment`, fare snapshot and 10-minute hold. | [C] |
| FR-030 | Booking | Exact booking reference format is not yet defined. | [O] |
| FR-031 | Booking | On verified payment the booking becomes `confirmed` and an e-ticket is generated containing reference, train, route, date/time, passenger and fare. | [C] |
| FR-032 | Booking | A passenger may view only own bookings; lookup by reference requires an ownership check. | [C] |
| FR-033 | Booking | No cancellation, refund or rescheduling action shall be available in the MVP. | [C] |
| FR-034 | Payment | Booking shall redirect to SSLCOMMERZ hosted checkout in sandbox mode; the system shall not collect or store card data. | [C] |
| FR-035 | Payment | Payment shall be marked paid only after the server validates the IPN callback and return URL using SSLCOMMERZ hash/signature rules; browser return alone is insufficient. | [C] |
| FR-036 | Payment | Callback handling shall be idempotent: a repeated IPN for the same transaction shall not change booking state twice. | [C] |
| FR-037 | Payment | Failed or unverified payment shall leave the booking `payment_failed` or `expired`; the hold is released after 10 minutes. | [C] |
| FR-038 | Payment | Handling of an IPN that never arrives (reconciliation) is not yet defined. | [O] |
| FR-039 | Email | Email service shall be provider-agnostic with Resend as the initial provider. | [C] |
| FR-040 | Email | Confirmation and e-ticket shall be sent only after verified payment, once per confirmed booking. | [C] |
| FR-041 | Email | Email retry/failure policy is not yet defined. | [O] |
| FR-042 | Email | Resend domain/sender verification is not yet defined. | [O] |
| FR-043 | Audit | Append-only audit records shall be written for booking created, hold expired, payment verified/failed, e-ticket sent and admin CRUD changes. | [C] |
| FR-044 | Audit | Each record shall contain actor ID/role, action, entity reference, Asia/Dhaka timestamp and relevant before/after values; records shall not be editable or deletable via the application. | [C] |
| FR-045 | Audit | Admin visibility of audit logs and retention period are not yet defined. | [O] |
| FR-046 | Admin | Admin pages and APIs shall be restricted to the `admin` role; Operator access is not yet defined. | [O] |
| FR-047 | Admin | Admin shall have CRUD/list screens for stations, routes, trains, schedules, fare configuration and capacity, plus a read-only booking list. | [C] |
| FR-048 | Admin | All admin writes shall be validated and audit logged. | [C] |
| FR-049 | Catalog | Capacity is defined per generated journey date from the schedule template. | [C] |
| FR-050 | Booking | A search or booking for a journey date outside the 30-day window shall be rejected. | [C] |

### 1.2 Non-functional requirements

| ID | Area | Requirement / measurable target | Status |
|---|---|---|---|
| NFR-001 | Performance | All key flows (search, booking, payment return, history, admin CRUD) shall complete within 5 seconds under moderate load (relaxed demo target). | [C] |
| NFR-002 | Capacity | The system shall support thousands of registered users and moderate concurrent traffic; catalog data may be cached, availability shall not. | [C] |
| NFR-003 | Correctness | No confirmed booking may exceed capacity; booking references shall be unique; payment callbacks shall be idempotent. | [C] |
| NFR-004 | Security | Better Auth identity; server-side role checks; SSLCOMMERZ hash/signature verification; no card data stored; PII not exposed in APIs or logs. | [C] |
| NFR-005 | Reliability | Failed or abandoned checkouts shall not leave confirmed bookings; email failures shall be logged. | [C] |
| NFR-006 | Usability | Responsive Tailwind UI on desktop and mobile browsers; clear validation errors for invalid input. | [C] |
| NFR-007 | Accessibility | Proposed target: WCAG 2.1 AA basics (keyboard navigation, labels, contrast). | [A] |
| NFR-008 | Maintainability | TypeScript types, modular structure, beginner-friendly documented MongoDB Atlas layer and setup documentation. | [C] |
| NFR-009 | Observability | Append-only audit logs plus application error logging for payment/email failures. | [C] |
| NFR-010 | Privacy & retention | Booking/PII data retained only as long as needed; exact retention and backup policy undefined. | [O] |
| NFR-011 | Deployment | Vercel serverless functions; no long-running background workers; external MongoDB Atlas. | [C] |
| NFR-012 | Time zone | All schedule dates, journey times and audit timestamps shall use Asia/Dhaka. | [C] |
| NFR-013 | Compatibility | Modern evergreen browsers; no native mobile app in MVP. | [C] |
| NFR-014 | Timeliness | Hold expiry shall be enforced within 60 seconds of the 10-minute deadline. | [A] |
| NFR-015 | Rate limiting | Request rate limiting policy is not yet defined. | [O] |

### 1.3 Notes on Section 1

- Fare model (D-01) is now confirmed: distance slabs + configurable service charge, with a reserved class multiplier defaulting to 1.
- Open items in this section: FR-005, FR-006, FR-012, FR-017, FR-030, FR-038, FR-041, FR-042, FR-045, FR-046, NFR-007, NFR-010, NFR-015.
- No business policy values (slab distances, amounts, charge) are invented; they are admin-configured data, not requirements.
## 2. User Roles and Permissions

### 2.1 Roles

| Role | Description | MVP? | Status |
|---|---|---|---|
| Passenger | Registered customer; may search, book, pay and view own bookings | Yes | [C] |
| Operator | Staff role; responsibilities and permissions deferred by the product owner | Yes (role), permissions TBD | [O] |
| Admin | Staff with full access to the minimal admin screens and fare configuration | Yes | [C] |
| Counter agent / Support | Future staff roles | Future | [C] |

**Public access** is an unauthenticated access mode, not a user role: browsing and searching are public; booking requires a Passenger account.

### 2.2 Permission matrix

| Action | Public | Passenger | Operator | Admin |
|---|---|---|---|---|
| Browse trains/routes/fares/availability | ✅ | ✅ | TBD | ✅ |
| Register / login | Register as Passenger | Own account | TBD | Admin accounts created by TBD method |
| Search trains & fares | ✅ | ✅ | TBD | ✅ |
| Create booking (1 seat, 10-min hold) | ❌ | ✅ | TBD | ❌ |
| Complete payment / view payment status | ❌ | Own booking only | TBD | View-only in booking list |
| View own booking history / e-ticket | ❌ | ✅ | TBD | ❌ |
| View all bookings | ❌ | ❌ | TBD | ✅ |
| CRUD stations/routes/trains/schedules | ❌ | ❌ | TBD | ✅ |
| Configure fares/service charges | ❌ | ❌ | TBD | ✅ |
| Adjust inventory/capacity | ❌ | ❌ | TBD | ✅ |
| View audit logs | ❌ | ❌ | TBD | TBD (proposed read-only) |
| Cancel / refund / reschedule | ❌ | ❌ | ❌ | ❌ (out of MVP) |

### 2.3 Enforcement rules

- Roles are server-side attributes; authorization is enforced on every protected page and API.
- UI hiding is not authorization; a denied request must be rejected server-side (403 or redirect to login).
- Passengers may access only bookings they own.
- Public access is limited to read-only browsing/search endpoints.
- Operator access rules must be finalised before implementation.

### 2.4 Acceptance criteria

- An unauthenticated request to create a booking is rejected and redirected to login.
- A Passenger request to any admin page/API is denied server-side.
- A Passenger cannot retrieve another Passenger's booking by reference.
- Every "❌" cell above is denied server-side, not merely hidden in the UI.
- Operator cells are tested once the role is defined.

### 2.5 Open items

- Operator responsibilities and permissions (deferred by product owner).
- Admin account creation method.
- Password reset and email verification.
- Audit-log visibility for Admin/Operator.
- Whether staff may view payment details.
## 3. User Stories and Acceptance Criteria

Acceptance criteria are written as Given/When/Then and are testable. Illustrative values in criteria are **test data only**, not business policy.

**US-001 — Public train search** *(FR-023–FR-026, FR-012, FR-050)*
As a public visitor, I want to search trains by origin, destination and journey date so that I can choose a journey without registering.
- Given a valid route and a date within the next 30 days, when I search, then matching active schedules are returned with train, times, remaining seats and fare.
- Given a schedule with zero remaining seats, when I search, then it is shown as "sold out" with no booking option.
- Given a past date or identical origin and destination, when I search, then a clear validation message is shown and no results are returned.

**US-002 — Register as passenger** *(FR-002)*
As a visitor, I want to create an account so that I can book tickets.
- Given a new unique email, when I register, then a Passenger account is created and I can log in.
- Given an email already registered, when I register, then registration is rejected with a clear message.

**US-003 — Log in and out** *(FR-003, FR-004)*
As a Passenger or Admin, I want to log in and out so that my session and permissions are applied.
- Given valid credentials, when I log in, then a Better Auth session is created with the correct role.
- Given an active session, when I log out, then protected pages and APIs are no longer accessible.

**US-004 — Understand the fare** *(FR-018–FR-022)*
As a Passenger, I want a distance-based fare with a service charge so that the price is transparent.
- Given a route distance falling in a configured slab with fare F and service charge S, when the fare is calculated, then the displayed fare equals F + S.
- Given an admin changes slab configuration after my booking was created, when I view my booking, then the snapshotted fare is unchanged.
- Given the single active class, when the fare is calculated, then the class multiplier of 1 is applied.

**US-005 — Create a booking with a seat hold** *(FR-027–FR-029)*
As a Passenger, I want to reserve a seat while I pay so that I do not lose it during checkout.
- Given a schedule with at least one available seat, when I create a booking, then one seat is held, status is `pending_payment`, a unique reference is generated and a 10-minute hold starts.
- Given a booking creation, when I check availability immediately after, then remaining seats are reduced by one.
- Given the hold expires (within 60 seconds of 10 minutes), when the system processes expiry, then the booking becomes `expired`, the seat is released and an audit record is written.

**US-006 — No double booking** *(FR-015, NFR-003)*
As a Passenger, I want the system to guarantee my confirmed seat is not sold to someone else.
- Given one remaining seat and two simultaneous booking requests, when both are processed, then exactly one hold is created and the other request receives "no seats available".
- Given a confirmed booking, when availability is calculated, then that seat never appears as available for the same journey date.

**US-007 — Pay with SSLCOMMERZ sandbox** *(FR-034–FR-037)*
As a Passenger, I want to pay securely so that my ticket is confirmed.
- Given a `pending_payment` booking, when I choose to pay, then I am redirected to SSLCOMMERZ hosted checkout in sandbox mode and no card fields are shown on our site.
- Given a browser return from checkout only, when the return page is displayed, then the booking is not marked paid until server-side validation succeeds.
- Given a valid signed IPN and validated return URL, when the server processes them, then the booking becomes `confirmed`.
- Given an invalid signature, when the callback is received, then no state change occurs and the failure is logged.

**US-008 — Idempotent payment callbacks** *(FR-036, FR-043)*
As the system, I want repeated payment callbacks to be harmless so that no duplicate ticket is produced.
- Given a booking already confirmed by a valid IPN, when the same IPN is replayed, then status remains `confirmed`, no second e-ticket is generated and no second email is sent.

**US-009 — Receive e-ticket by email** *(FR-039–FR-042)*
As a Passenger, I want my e-ticket emailed to me so that I have proof of booking.
- Given a confirmed booking, when payment verification succeeds, then exactly one email is sent containing reference, train, route, date/time, passenger and fare.
- Given email delivery fails, when the failure occurs, then the booking remains `confirmed` and the failure is logged.

**US-010 — View booking history and look up a ticket** *(FR-032)*
As a Passenger, I want to see my bookings so that I can retrieve my ticket details.
- Given I am logged in, when I open booking history, then only my bookings are listed.
- Given I request lookup using another passenger's reference, when the request is processed, then access is denied.

**US-011 — Admin manages operational catalog** *(FR-007–FR-011, FR-047, FR-048)*
As an Admin, I want to maintain stations, routes, trains and daily schedule templates so that passengers see accurate services.
- Given admin role, when I create/edit/deactivate catalog records, then changes are saved and audit logged.
- Given a route with fewer than two stations or a duplicate train number, when I save, then the change is rejected with a clear message.
- Given a Passenger, when I attempt to access an admin screen or API, then access is denied server-side.

**US-012 — Admin configures fares** *(FR-019–FR-022)*
As an Admin, I want to manage distance slabs and service charges so that pricing can change without code changes.
- Given admin role, when I add/edit a distance slab or service charge, then new searches and new bookings use the updated configuration.
- Given an existing confirmed booking, when config changes, then its fare snapshot is unchanged.

**US-013 — Admin adjusts capacity** *(FR-016, FR-047, NFR-003)*
As an Admin, I want to adjust seat capacity so that inventory reflects real trains.
- Given a capacity increase, when saved, then availability increases and an audit record is written.
- Given a requested capacity below the number of confirmed bookings plus active holds *(assumption [A])*, when saved, then the change is rejected with a clear message.

**US-014 — Admin views bookings** *(FR-047)*
As an Admin, I want a read-only booking list so that I can answer passenger queries.
- Given admin role, when I open the booking list, then all bookings with status and reference are shown.
- Given admin role, when I attempt any cancellation, refund or reschedule action, then no such action exists in the MVP.

**US-015 — Audit trail** *(FR-043–FR-045)*
As an Admin, I want an append-only audit trail so that material changes are traceable.
- Given any material action (booking created, hold expired, payment verified/failed, e-ticket sent, admin CRUD), when it occurs, then an audit record with actor, role, action, entity, Asia/Dhaka timestamp and before/after values is written.
- Given an audit record, when I attempt to edit or delete it through the application, then the action is not available or is rejected.

**US-016 — Operator access** *(FR-046)* — **TBD**. No acceptance criteria until permissions are defined; recorded as open item D-02.

**US-017 — Account recovery and verification** *(FR-006)* — **TBD**. Password reset and email verification behaviour not yet defined.

### Notes
- Traceability from stories to requirements is summarised here and completed in Section 7.
- No story includes cancellation, refunds, rescheduling, RAC, waitlists, quotas, PNR or multiple active classes.
## 4. Business Requirements

| ID | Business requirement | Source / status |
|---|---|---|
| BR-001 | Replace manual/queue-based booking with self-service search, booking and payment. | Overview §1 · [C] |
| BR-002 | Maintain accurate real-time seat inventory and guarantee no seat is confirmed twice. | Overview §7 · [C] |
| BR-003 | Price tickets by distance slabs plus a configurable service charge, managed by admin. | D-01 · [C] |
| BR-004 | Accept payments only through SSLCOMMERZ sandbox hosted checkout with server-side verification. | Overview §4/§7 · [C] |
| BR-005 | Issue a digital e-ticket and email confirmation only after verified payment. | FR-031, FR-040 · [C] |
| BR-006 | Enforce role-based access and keep an append-only audit trail of material actions. | Overview §7 · [C] |
| BR-007 | Allow staff to maintain operational data and pricing without code changes. | Overview §8 · [C] |
| BR-008 | Limit bookings to a 30-day advance window using daily recurring schedule templates. | D-03 · [C] |
| BR-009 | Exclude cancellation, refunds, rescheduling, RAC/waitlist, quotas and PNR from the MVP. | Overview §6 · [C] |
| BR-010 | Deliver a moderate-scale, semi-production system with beginner-friendly MongoDB Atlas documentation. | Overview §1/§7 · [C] |
## 5. MVP Scope and Feature Prioritization (MoSCoW)

**Must Have (approved MVP scope)**
- Public search, availability and fare display (FR-018–FR-026, FR-049, FR-050).
- Passenger registration/login and server-side role enforcement (FR-001–FR-004).
- Catalog CRUD and daily schedule templates (FR-007–FR-012).
- One-seat booking with unique reference, 10-minute hold and no double booking (FR-013–FR-017, FR-027–FR-030).
- SSLCOMMERZ sandbox hosted checkout with IPN + return URL verification and idempotency (FR-034–FR-038).
- E-ticket generation and email confirmation via provider-agnostic Resend interface (FR-039–FR-042).
- Booking history and owned ticket lookup (FR-032).
- Append-only audit logs (FR-043–FR-045).
- Minimal Admin CRUD screens and read-only booking list (FR-046–FR-048).
- Vercel deployment with documented MongoDB Atlas implementation (NFR-008, NFR-011).

**Should Have (desirable, not blocking MVP)**
- Admin read-only audit log viewing UI (FR-045 open item).
- Capacity-change guard preventing values below confirmed bookings plus holds (US-013 assumption).
- Defined email failure-retry behaviour (FR-041 open item).

**Could Have (post-MVP candidates, not approved additions)**
- Operator role activation with defined permissions (D-02).
- Password reset and email verification (FR-006 open item).
- Rate limiting and automated backups (NFR-010, NFR-015 open items).

**Won't Have (explicitly excluded from MVP)**
- Cancellation, refunds, rescheduling.
- RAC, waiting lists, quotas, PNR.
- Multiple active travel classes.
- Native mobile app, separate admin portal, counter agents.
- SMS notifications, reporting/analytics, loyalty, dynamic pricing, multi-language.
- Real-money payments, multi-operator support.

*Note: Should/Could items are prioritisation candidates derived from open items, not approved scope additions.*
## 6. Assumptions, Constraints, and Dependencies

### 6.1 Assumptions (derived by analysis; validate before implementation)

| ID | Assumption |
|---|---|
| AS-001 | Seat capacity is tracked per generated journey date, not per intermediate route segment. |
| AS-002 | Inventory is capacity-only in the MVP; individual seat numbers are not assigned. |
| AS-003 | If no valid IPN arrives within the 10-minute hold, the booking expires and the passenger may start a new booking. |
| AS-004 | Email delivery failure is logged; no automatic retry queue is required in the MVP. |
| AS-005 | Audit logs are retained for the MVP lifetime; no purge policy or UI is required. |
| AS-006 | Admin accounts are provisioned by a controlled method (e.g. seed script); public self-registration cannot grant staff roles. |
| AS-007 | Booking references are server-generated, globally unique alphanumeric identifiers; exact format is still open. |
| AS-008 | Asia/Dhaka is the single time zone; no daylight-saving handling is required. |

### 6.2 Constraints

| ID | Constraint |
|---|---|
| CO-001 | Technology: Next.js, TypeScript, Tailwind CSS, Better Auth, MongoDB Atlas, Vercel serverless. |
| CO-002 | Payment: SSLCOMMERZ sandbox hosted checkout only; no card data stored; no real money. |
| CO-003 | Email: provider-agnostic interface with Resend as initial provider. |
| CO-004 | Performance: relaxed demo target of 5 seconds per key flow. |
| CO-005 | Beginner-friendly, well-documented MongoDB Atlas implementation. |
| CO-006 | Excluded features must stay excluded (see Section 5 Won't Have). |

### 6.3 Dependencies

| ID | Dependency | Blocking? |
|---|---|---|
| DE-001 | SSLCOMMERZ sandbox credentials and IPN/hash configuration. | Yes, for payment flow |
| DE-002 | Resend account and verified sender domain. | Yes, for email |
| DE-003 | MongoDB Atlas cluster and network access configured. | Yes, for all data |
| DE-004 | Admin-defined stations, routes, segment distances, trains, schedule templates and fare slabs. | Yes, for search/booking |
| DE-005 | Better Auth configuration with passenger/admin roles. | Yes, for accounts |
| DE-006 | Operator permission definition (D-02). | Yes, for Operator stories only |
| DE-007 | Decision on booking reference format. | No, can use a generated default |
| DE-008 | Uptime/backup/rate-limiting policy. | No, deferred for demo stage |

### 6.4 Edge cases to be covered during specification and testing

- Hold expiring while the passenger is on hosted checkout.
- Duplicate or replayed IPN, and IPN arriving after hold expiry.
- Capacity reduced below confirmed bookings plus holds.
- Fare configuration changed between search and booking creation.
- Passenger holding multiple pending bookings.
- Route with stations listed in the wrong order.
- Journey date crossing an Asia/Dhaka date boundary.
## 7. Requirement Traceability

| Business req. | Functional req. | Non-functional req. | User stories | MoSCoW |
|---|---|---|---|---|
| BR-001 Self-service booking | FR-001, FR-023–FR-032 | NFR-006 | US-001, US-005 | Must |
| BR-002 Inventory correctness | FR-013–FR-017, FR-049 | NFR-002, NFR-003, NFR-014 | US-005, US-006, US-013 | Must |
| BR-003 Distance-based fares | FR-018–FR-022 | NFR-003 | US-004, US-012 | Must |
| BR-004 Secure sandbox payment | FR-034–FR-038 | NFR-004, NFR-005 | US-007, US-008 | Must |
| BR-005 E-ticket + email | FR-031, FR-039–FR-042 | NFR-005 | US-009 | Must |
| BR-006 Roles + audit | FR-004, FR-043–FR-048 | NFR-004, NFR-009 | US-003, US-011, US-015 | Must |
| BR-007 Admin-managed config | FR-007–FR-012, FR-019, FR-020, FR-047 | NFR-008 | US-011, US-012 | Must |
| BR-008 30-day window | FR-012, FR-050 | NFR-012 | US-001 | Must |
| BR-009 Exclusions | FR-033 | — | US-014 | Won't Have |
| BR-010 Semi-production delivery | — | NFR-001, NFR-008, NFR-011, NFR-013 | — | Must |

### Coverage check

- Confirmed requirements without a detailed story because they are open items: FR-005, FR-006, FR-017, FR-030, FR-038, FR-041, FR-042, FR-045, FR-046 (US-016, US-017 placeholder).
- All Must Have requirements map to at least one business requirement and one user story, except infrastructure requirements mapped via BR-010.
- No requirements are defined for Won't Have features; they are recorded only to prevent scope creep.

### Change control

- Any change to a confirmed decision requires updating this document, the decision log and the affected older requirement documents (`02-functional-requirements.md`, `03-non-functional-requirements.md`, `04-user-roles-and-permissions.md`) so they do not contradict the SRS.
- The SRS becomes the single source of truth when formally approved.

## Decision log (to be expanded as decisions are approved)

| ID | Topic | Decision | Status |
|---|---|---|---|
| D-01 | Fare calculation model | Distance slabs + configurable service charge; reserved class multiplier default 1 | Approved 2026-11-29 |
| D-02 | Operator permissions | Deferred by product owner; recorded as TBD in Section 2 | Deferred 2026-11-29 |
| D-03 | Schedule recurrence and booking window | Daily recurring templates; 30-day advance booking window | Approved 2026-11-29 |
| D-04 | Fare distance basis | Sum of segments between selected origin and destination (DM-02); FR-018 amended | Approved 2026-11-29 |

## Open questions (to be resolved one at a time)

- Operator responsibilities and permissions (deferred by product owner).
- Seat numbering vs capacity-only inventory.
- Admin account creation, password reset and email verification.
- Email retry/failure handling; audit-log visibility and retention.
- SSLCOMMERZ IPN reconciliation; Resend domain verification.
- Exact booking reference format.
- Uptime/availability target, backup policy and rate limiting.

**Resolved during this review:** fare calculation model (D-01), schedule recurrence and 30-day booking window (D-03).
