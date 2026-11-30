# Use Case Review & Acceptance Criteria — Railway Ticket Booking System

**Status:** Complete — awaiting approval · **Reviewed:** 2026-11-30

Source of truth: the 17 use cases in `docs/02-SRS.md` Section 3, cross-checked with the Overview, Domain Model, UX journeys, Database Design, API Contracts and Testing Strategy. **No duplicate use cases are created.** US-016 and US-017 are retained as unresolved placeholders from the SRS, not expanded with invented behaviour.

**Status key:** [C] Confirmed from approved documentation · [A] Assumption derived by analysis · [O] Open question.

## Use case inventory

| ID | Title | Primary actor | Status |
|---|---|---|---|
| US-001 | Public train search | Public visitor | Defined |
| US-002 | Register as passenger | Visitor | Defined |
| US-003 | Log in and out | Passenger / Admin | Defined |
| US-004 | Understand the fare | Passenger / public visitor | Defined |
| US-005 | Create a booking with a seat hold | Passenger | Defined |
| US-006 | No double booking | Passenger (system-enforced) | Defined |
| US-007 | Pay with SSLCOMMERZ sandbox | Passenger | Defined |
| US-008 | Idempotent payment callbacks | SSLCOMMERZ gateway / System | Defined |
| US-009 | Receive e-ticket by email | Passenger | Defined |
| US-010 | View booking history and look up a ticket | Passenger | Defined |
| US-011 | Admin manages operational catalog | Admin | Defined |
| US-012 | Admin configures fares | Admin | Defined |
| US-013 | Admin adjusts capacity | Admin | Defined |
| US-014 | Admin views bookings | Admin | Defined |
| US-015 | Audit trail | Admin / System | Defined |
| US-016 | Operator access | Operator | TBD — D-02 open |
| US-017 | Account recovery and verification | Passenger | TBD — FR-006 open |

## Use case details

### US-001 — Public train search

- **Primary actor:** Public visitor [C]
- **Preconditions:** At least one active station, route, train, schedule template and generated journey exist; an active fare configuration exists.
- **Main success scenario:**
  1. Visitor enters origin station, destination station and journey date.
  2. System validates the input and finds routes where origin precedes destination.
  3. System reads live journey counters and computes fare for the selected stops.
  4. System displays train, departure/arrival times, remaining seats and fare.
- **Alternative flows:** An authenticated passenger/admin performs the same search and receives the same public result set.
- **Exception flows:** Past date, date outside 30 days, identical stations, unknown/inactive station, or origin after destination → validation message and no results. Zero availability → "sold out" with no booking option.
- **Postconditions:** No persistent data changes; results are transient.
- **Business rules:** FR-001, FR-011, FR-012, FR-018–FR-026, FR-049, FR-050, BR-003, BR-008.

**Acceptance criteria**

- **AC-001-01 — Success:** Given an active route and a journey date within the next 30 days, when a visitor searches with valid origin and destination, then matching journeys are returned with train number, times, live `availableSeats` and calculated fare.
- **AC-001-02 — Invalid input:** Given a past date, a date beyond 30 days, or identical origin and destination, when the visitor searches, then a specific validation message is shown and no journey results are returned.
- **AC-001-03 — Route order:** Given a route where the requested destination precedes the origin, when the visitor searches, then that route is excluded from results.
- **AC-001-04 — Sold out:** Given a journey where `capacity − confirmedCount − heldCount = 0`, when results are displayed, then the journey is labelled "sold out" and no booking action is offered.
- **AC-001-05 — Public access:** Given no authenticated session, when the visitor searches, then the search succeeds because browsing is a public access mode, not a role.

### US-002 — Register as passenger

- **Primary actor:** Visitor [C]
- **Preconditions:** Visitor has no active session; Better Auth is available; email is not already registered.
- **Main success scenario:**
  1. Visitor submits email and password.
  2. Better Auth validates and creates the identity.
  3. System assigns the server-side role `passenger` and stores the passenger profile.
  4. Visitor is informed that registration succeeded and can log in.
- **Alternative flows:** Admin-created account flow is unresolved (FR-005) and is not specified here [O].
- **Exception flows:** Duplicate email or malformed required fields → registration rejected with a clear message; Better Auth failure → error without exposing internal details.
- **Postconditions:** A user record exists with role `passenger`; no admin privilege is granted.
- **Business rules:** FR-002, FR-004, NFR-004.

**Acceptance criteria**

- **AC-002-01 — Success:** Given a new unique email and valid required fields, when the visitor registers, then a user is created with role `passenger` and the visitor can subsequently log in.
- **AC-002-02 — Duplicate email:** Given an email already registered, when registration is attempted, then the request is rejected with a clear duplicate-email message and no second user is created.
- **AC-002-03 — Role integrity:** Given a registration payload containing `role: "admin"`, when the request is processed, then the stored role is `passenger`.
- **AC-002-04 — Invalid input:** Given a malformed email or missing required field, when registration is attempted, then field-level validation errors are returned and no account is created.
- **AC-002-05 — Provider failure:** Given Better Auth is unavailable, when registration is attempted, then a safe error is shown and no partial user record remains.

### US-003 — Log in and out

- **Primary actor:** Passenger or Admin [C]
- **Preconditions:** User account exists with valid credentials.
- **Main success scenario:**
  1. User submits credentials.
  2. Better Auth creates a server-managed session with the stored role.
  3. User accesses permitted pages/APIs using the session.
  4. User logs out; the server session is invalidated.
- **Alternative flows:** An already authenticated user accessing login is redirected to an appropriate landing page [A].
- **Exception flows:** Wrong password, expired/tampered session, or logout without a session → authentication error; protected resources remain inaccessible.
- **Postconditions:** Active session contains the correct role; after logout the session no longer authorizes requests.
- **Business rules:** FR-003, FR-004, NFR-004.

**Acceptance criteria**

- **AC-003-01 — Login success:** Given an active user with correct credentials, when the user logs in, then a Better Auth session is created and `/me` returns the correct `userId`, email and role.
- **AC-003-02 — Invalid credentials:** Given an incorrect password, when login is attempted, then `401 UNAUTHENTICATED` is returned and no session is created.
- **AC-003-03 — Role application:** Given an admin account, when login succeeds, then admin APIs are authorized; given a passenger account, the same APIs return `403 FORBIDDEN`.
- **AC-003-04 — Logout:** Given an active session, when the user logs out, then subsequent protected API calls return `401 UNAUTHENTICATED`.
- **AC-003-05 — Tampered session:** Given a modified or expired session cookie, when a protected API is called, then access is denied and no role is derived from client data.

### US-004 — Understand the fare

- **Primary actor:** Passenger; also public visitor during search [C]
- **Preconditions:** Active fare configuration with ≥1 slab, active class with multiplier 1, route with segment distances.
- **Main success scenario:**
  1. User selects origin and destination on a route.
  2. System sums admin-defined segments between those stops.
  3. System selects the slab, adds service charge and applies multiplier.
  4. System displays the fare and later snapshots it onto the booking.
- **Alternative flows:** Fare is displayed in public search and again at booking creation from the same server-side rule.
- **Exception flows:** No active fare configuration, overlapping/invalid slabs, or unresolvable route stops → clear error and no booking.
- **Postconditions:** Search result shows fare; booking stores an immutable `fareSnapshot`.
- **Business rules:** FR-018–FR-022, DM-02, BR-003.

**Acceptance criteria**

- **AC-004-01 — Slab formula:** Given a route distance in a configured slab with fare F and service charge S, when fare is calculated, then displayed total equals `(F + S) × active multiplier`.
- **AC-004-02 — Partial route:** Given origin and destination are non-adjacent stops, when fare is calculated, then distance equals the sum of only the segments between those stops, not the route total.
- **AC-004-03 — Multiplier:** Given the single active class has multiplier 1, when fare is calculated, then the multiplier does not change the total.
- **AC-004-04 — Snapshot immutability:** Given a booking was created with fare X, when an admin later changes slabs or service charge, then the booking's `fareSnapshot.totalFare` remains X.
- **AC-004-05 — Missing configuration:** Given no active fare configuration exists, when a fare is requested, then the system returns a clear error and does not use hardcoded values.

### US-005 — Create a booking with a seat hold

- **Primary actor:** Passenger [C]
- **Preconditions:** Authenticated passenger; journey within 30-day window; at least one available seat; active fare configuration.
- **Main success scenario:**
  1. Passenger selects journey, origin, destination and passenger details.
  2. System validates journey, stops, details, fare and live availability.
  3. System atomically increments `heldCount`, creates a unique booking reference, snapshots fare/passenger details and sets `pending_payment` with a 10-minute `holdExpiresAt`.
  4. System returns the booking summary and writes an audit record.
- **Alternative flows:** Passenger with existing bookings may create another; no per-person cap. Another passenger may hold a different seat on the same journey.
- **Exception flows:** Sold out → `409 SEAT_UNAVAILABLE`; invalid input/date/stops → `400`; unauthenticated/non-passenger → `401`/`403`; database failure → transaction aborts with no leaked hold.
- **Postconditions:** Exactly one seat is held; `heldCount` increased by one; booking exists with immutable snapshots and audit record.
- **Business rules:** FR-014–FR-016, FR-021, FR-022, FR-027–FR-029, BR-002, BR-003.

**Acceptance criteria**

- **AC-005-01 — Success:** Given an authenticated passenger and a journey with at least one available seat, when the passenger submits valid booking details, then exactly one booking is created with status `pending_payment`, a globally unique reference, a fare snapshot and a hold expiring 10 minutes after creation.
- **AC-005-02 — Availability:** Given a booking was just created, when availability is read immediately after, then `availableSeats` is reduced by one.
- **AC-005-03 — Expiry:** Given a hold older than 10 minutes, when expiry processing runs, then within 60 seconds the booking becomes `expired`, `heldCount` is decremented once and an audit record is written.
- **AC-005-04 — Sold out:** Given zero available seats, when the passenger submits a booking, then `409 SEAT_UNAVAILABLE` is returned and no booking document is created.
- **AC-005-05 — Authorization:** Given no session or an admin session, when `POST /bookings` is called, then access is denied with `401`/`403`.
- **AC-005-06 — Transaction failure:** Given the booking insert fails after the counter update is attempted, when the transaction completes, then neither the hold nor the booking persists.

### US-006 — No double booking

- **Primary actor:** Passenger (beneficiary); System enforces [C]
- **Preconditions:** A journey has one or more capacity units; multiple booking requests may arrive concurrently.
- **Main success scenario:**
  1. Concurrent booking requests target the same journey.
  2. The conditional atomic update allows only requests within remaining capacity.
  3. Successful requests create holds; excess requests receive "no seats available".
- **Alternative flows:** With capacity N, up to N concurrent requests succeed and the rest fail.
- **Exception flows:** Transaction failure releases any attempted hold; no partial confirmation is possible.
- **Postconditions:** `confirmedCount + heldCount <= capacity` always; no capacity unit is sold twice.
- **Business rules:** FR-013, FR-015, NFR-002, NFR-003, BR-002.

**Acceptance criteria**

- **AC-006-01 — Concurrency:** Given one remaining seat and 10 simultaneous booking requests, when all are processed, then exactly one creates a hold and nine receive `409 SEAT_UNAVAILABLE`.
- **AC-006-02 — Confirmed capacity:** Given a confirmed booking on a journey, when availability is recalculated, then that capacity unit never appears as available for the same journey date.
- **AC-006-03 — Overlapping pairs:** Given passengers request A→C and B→D on the same journey, when both are processed with capacity 1, then only one succeeds because capacity is journey-wide, not per segment.
- **AC-006-04 — No cache:** Given a hold or confirmation was just created, when the next availability read occurs, then it reflects the updated counters rather than a cached search result.

### US-007 — Pay with SSLCOMMERZ sandbox

- **Primary actor:** Passenger [C]
- **Preconditions:** Booking is `pending_payment`, hold is still active, payment configuration exists.
- **Main success scenario:**
  1. Passenger chooses to pay.
  2. System creates/reuses a payment and redirects to SSLCOMMERZ hosted checkout in sandbox mode.
  3. Passenger pays at the gateway; gateway sends a signed IPN.
  4. Server validates IPN and return URL, confirms booking and issues ticket.
- **Alternative flows:** Browser return before IPN displays "awaiting verification"; failed transaction leaves booking `payment_failed`.
- **Exception flows:** Invalid signature, amount mismatch, failed transaction or expired hold → no confirmation; hold released where applicable.
- **Postconditions:** Booking is `confirmed` only after verified IPN; no card data is stored.
- **Business rules:** FR-034–FR-037, BR-004, BR-005.

**Acceptance criteria**

- **AC-007-01 — Checkout:** Given a `pending_payment` booking with an active hold, when the passenger initiates payment, then the client is redirected to SSLCOMMERZ sandbox hosted checkout and no card fields are rendered on our site.
- **AC-007-02 — Return only:** Given only a browser return from checkout, when the return page is displayed, then the booking status remains `pending_payment` and no ticket is issued.
- **AC-007-03 — Verified IPN:** Given a valid signed IPN and validated return URL for an active hold, when the server processes them, then the booking becomes `confirmed`, counters are swapped and a ticket is added.
- **AC-007-04 — Invalid signature:** Given an IPN with an invalid signature, when it is received, then `401 INVALID_SIGNATURE` is returned, no state changes and the failure is logged.
- **AC-007-05 — Failed transaction:** Given a gateway transaction reported as failed, when the callback is processed, then the payment is `failed`, the booking is `payment_failed` and the hold is released once.
- **AC-007-06 — No card storage:** Given a completed checkout, when payment and booking records are inspected, then no card number, CVV or cardholder payment data is present.

### US-008 — Idempotent payment callbacks

- **Primary actor:** SSLCOMMERZ gateway / System [C]
- **Preconditions:** A payment document exists with a unique `gatewayTransactionId`; booking may be `pending_payment`, `confirmed`, `failed` or `expired`.
- **Main success scenario:**
  1. Gateway sends the first valid IPN.
  2. System confirms the booking once and records the callback.
  3. Repeated IPN for the same transaction is recognized and returns the stored result.
- **Alternative flows:** Repeated callback before confirmation returns the current state without changing it.
- **Exception flows:** Replay after expiry is recorded but never confirms; invalid transaction id or amount is rejected.
- **Postconditions:** At most one confirmation, one counter swap, one ticket and one email per booking.
- **Business rules:** FR-036, FR-043, BR-004, BR-005.

**Acceptance criteria**

- **AC-008-01 — Replay:** Given a booking already confirmed by a valid IPN, when the identical IPN is replayed, then status remains `confirmed`, no second ticket is generated and no second email is sent.
- **AC-008-02 — Transaction uniqueness:** Given one `gatewayTransactionId`, when two IPNs carrying it are processed, then only one payment document and one confirmation transition exist.
- **AC-008-03 — Late valid IPN:** Given the booking hold expired before a valid IPN arrives, when the IPN is processed, then payment is recorded `verified` with `bookingApplied: false`, an audit record is written and the booking remains `expired`.
- **AC-008-04 — Amount mismatch:** Given an IPN whose amount differs from `fareSnapshot.totalFare`, when processed, then the callback is rejected and no booking state changes.
- **AC-008-05 — Invalid transaction:** Given an unknown `gatewayTransactionId`, when an IPN arrives, then it is rejected and audited without creating a booking or payment state change.

### US-009 — Receive e-ticket by email

- **Primary actor:** Passenger (recipient); System sends through the email adapter [C]
- **Preconditions:** Booking is `confirmed` after verified payment; passenger email is available; provider-agnostic email interface is configured with Resend as the initial provider.
- **Main success scenario:**
  1. Payment confirmation completes the booking once.
  2. System renders a ticket document containing reference, journey, passenger snapshot, fare snapshot and payment verification status.
  3. System sends one e-ticket email to the passenger.
  4. System records the send outcome against the booking/payment flow.
- **Alternative flows:** Provider selection can change without changing the booking logic because the adapter interface is provider-agnostic [C]. Retry policy is unresolved [O].
- **Exception flows:** Provider failure is recorded safely; no duplicate ticket email is sent merely because the callback was replayed.
- **Postconditions:** Confirmed booking has exactly one e-ticket send outcome recorded; no card data is included in the email.
- **Business rules:** FR-033, FR-037, FR-042, NFR-008.

**Acceptance criteria**

- **AC-009-01 — Verified trigger:** Given a booking is `pending_payment`, when no verified payment exists, then no e-ticket email is sent.
- **AC-009-02 — Success:** Given a booking became `confirmed` through a valid IPN, when ticket generation runs, then one email is sent to the passenger containing the booking reference, journey details, passenger snapshot and fare snapshot.
- **AC-009-03 — Duplicate prevention:** Given the same booking was confirmed once but the IPN was replayed five times, when processing completes, then exactly one e-ticket email is recorded.
- **AC-009-04 — Provider failure:** Given the email provider returns an error, when the send is attempted, then the failure is logged with `requestId` and no sensitive passenger data or payment secret is exposed.
- **AC-009-05 — Provider independence:** Given the initial Resend adapter is replaced by another provider implementing the same interface, when a confirmed booking sends a ticket, then booking logic is unchanged and the email content remains the same.

### US-010 — View booking history and look up a ticket

- **Primary actor:** Passenger [C]
- **Preconditions:** Passenger is authenticated and has at least one booking, or knows a booking reference belonging to them.
- **Main success scenario:**
  1. Passenger opens booking history.
  2. System lists only their bookings with status and reference.
  3. Passenger opens a booking or ticket by reference.
  4. System verifies ownership and returns the booking/ticket document.
- **Alternative flows:** Admin read-only lookup is covered by US-014 and is not duplicated here.
- **Exception flows:** Unknown reference → `404 NOT_FOUND`; reference owned by another user → `403 NOT_OWNER`; missing session → `401 UNAUTHENTICATED`.
- **Postconditions:** No booking state changes; no other passenger's data is exposed.
- **Business rules:** FR-030–FR-032, BR-006.

**Acceptance criteria**

- **AC-010-01 — History:** Given an authenticated passenger with three bookings, when the passenger opens booking history, then exactly those three bookings are returned with reference, journey date, status and fare snapshot.
- **AC-010-02 — Own ticket:** Given an authenticated passenger and their confirmed booking reference, when the passenger opens the ticket, then ticket fields match the booking's immutable snapshots.
- **AC-010-03 — IDOR:** Given a booking reference owned by another passenger, when it is requested, then `403 NOT_OWNER` is returned and no booking fields are revealed.
- **AC-010-04 — Unknown reference:** Given a syntactically valid but nonexistent booking reference, when it is requested, then `404 NOT_FOUND` is returned with a safe message.
- **AC-010-05 — Authentication:** Given no session, when booking history or ticket lookup is requested, then `401 UNAUTHENTICATED` is returned.

### US-011 — Admin manages operational catalog

- **Primary actor:** Admin [C]
- **Preconditions:** Admin session is active; catalog collections are available.
- **Main success scenario:**
  1. Admin creates or updates stations, trains, routes or daily schedule templates.
  2. System validates codes, names, ordered stops, times and references.
  3. System persists the change and writes an audit record.
  4. Future journey generation and search use the updated catalog.
- **Alternative flows:** Deactivating a catalog item removes it from future selection without altering historical booking snapshots [A].
- **Exception flows:** Duplicate codes, invalid stop order, invalid times or broken references → validation error with no write.
- **Postconditions:** Catalog reflects approved changes; historical bookings remain stable.
- **Business rules:** FR-007–FR-012, FR-047, FR-048, BR-001, BR-008.

**Acceptance criteria**

- **AC-011-01 — Create:** Given an admin session and valid station/train/route data, when the admin creates the item, then it is persisted with a unique code and an audit record is written.
- **AC-011-02 — Ordered stops:** Given a route whose stops are submitted out of order or with a repeated stop, when the admin saves it, then validation fails and no route is stored.
- **AC-011-03 — Duplicate code:** Given an existing station code, when the admin creates another station with the same code, then `409 DUPLICATE_CODE` is returned and no duplicate exists.
- **AC-011-04 — Authorization:** Given a passenger session or no session, when an admin catalog endpoint is called, then `403 FORBIDDEN` or `401 UNAUTHENTICATED` is returned.
- **AC-011-05 — Audit:** Given an approved catalog update, when it succeeds, then the audit log records actor, action, target and UTC timestamp without passenger PII.

### US-012 — Admin configures fares

- **Primary actor:** Admin [C]
- **Preconditions:** Admin session is active; routes have segment distances; one active class exists with multiplier 1.
- **Main success scenario:**
  1. Admin defines non-overlapping distance slabs and a service charge.
  2. System validates ranges and activation state.
  3. Search and booking use the active configuration to calculate fares.
  4. Booking creation snapshots the computed fare.
- **Alternative flows:** A later active configuration affects new calculations only; existing snapshots are unchanged.
- **Exception flows:** Overlapping slabs, negative values or missing active configuration → validation error and no activation.
- **Postconditions:** Exactly one active fare configuration governs new calculations; historical fares remain immutable.
- **Business rules:** FR-018–FR-022, DM-02, FR-047, FR-048, BR-003.

**Acceptance criteria**

- **AC-012-01 — Activation:** Given a valid slab set and service charge, when an admin activates the configuration, then subsequent searches and bookings use that configuration.
- **AC-012-02 — Overlap rejection:** Given two slabs with overlapping ranges, when the admin saves them, then validation fails and no configuration is activated.
- **AC-012-03 — No hardcoding:** Given a changed active slab, when a fare is calculated, then the result reflects the new slab rather than a fixed application value.
- **AC-012-04 — Historical stability:** Given a booking with `fareSnapshot.totalFare = X`, when the admin activates a new configuration, then the stored booking fare remains X.
- **AC-012-05 — Authorization:** Given a passenger session, when a fare configuration endpoint is called, then `403 FORBIDDEN` is returned and no configuration changes.

### US-013 — Admin adjusts capacity

- **Primary actor:** Admin [C]
- **Preconditions:** Admin session is active; a journey exists; current `confirmedCount` and `heldCount` are known.
- **Main success scenario:**
  1. Admin selects a journey and submits a new `capacity`.
  2. System validates `capacity >= confirmedCount + heldCount` and writes an audit record.
  3. Search results immediately reflect the new capacity.
- **Alternative flows:** Capacity may be increased above current occupancy or reduced down to the exact occupied amount.
- **Exception flows:** Capacity below occupied seats → validation error; concurrent hold during update → atomic guard prevents invariant breach.
- **Postconditions:** Invariant `capacity >= confirmedCount + heldCount` holds; no existing booking is altered.
- **Business rules:** FR-013, FR-047, FR-048, NFR-003, BR-002.

**Acceptance criteria**

- **AC-013-01 — Increase:** Given an admin session and a journey with capacity C, when the admin submits capacity C+10, then the journey is updated and search availability increases by 10.
- **AC-013-02 — Floor:** Given a journey with `confirmedCount + heldCount = 5`, when the admin submits capacity 4, then validation fails and capacity remains unchanged.
- **AC-013-03 — Concurrent hold:** Given a capacity update and a booking hold are submitted concurrently, when both complete, then the invariant `capacity >= confirmedCount + heldCount` still holds.
- **AC-013-04 — Authorization:** Given a passenger session or no session, when a capacity update endpoint is called, then access is denied.
- **AC-013-05 — Audit:** Given a successful capacity change, when audit logs are inspected, then old value, new value, actor and UTC timestamp are recorded without passenger PII.

### US-014 — Admin views bookings

- **Primary actor:** Admin [C]
- **Preconditions:** Admin session is active.
- **Main success scenario:**
  1. Admin opens the booking list and optionally filters by status, date or reference.
  2. System returns a bounded page of bookings across users.
  3. Admin opens a booking detail/ticket view.
- **Alternative flows:** No filter returns the most recent bounded page [A].
- **Exception flows:** Unknown reference → `404 NOT_FOUND`; invalid filter value → `400 VALIDATION_ERROR`.
- **Postconditions:** No booking, payment or ticket state changes; access is read-only.
- **Business rules:** FR-031, FR-041, FR-048, BR-006.

**Acceptance criteria**

- **AC-014-01 — Cross-user list:** Given an admin session and bookings owned by multiple passengers, when the admin opens the booking list, then all matching bookings are returned with owner reference, status and fare snapshot.
- **AC-014-02 — Filters:** Given bookings in `pending_payment`, `confirmed` and `expired`, when the admin filters by `confirmed`, then only confirmed bookings are returned.
- **AC-014-03 — Read-only:** Given an admin session, when the admin attempts any booking write, cancel, refund or reschedule action, then no such accepted endpoint exists and the request is rejected.
- **AC-014-04 — Unknown reference:** Given a nonexistent booking reference, when an admin detail lookup is made, then `404 NOT_FOUND` is returned.
- **AC-014-05 — Authorization:** Given a passenger session, when an admin booking list endpoint is called, then `403 FORBIDDEN` is returned.

### US-015 — Audit trail

- **Primary actor:** Admin (viewer); System (writer) [C]
- **Preconditions:** A material action occurred; append-only audit storage is available; admin audit visibility configuration is unresolved [O].
- **Main success scenario:**
  1. System records actor/type, action, target, UTC timestamp and approved before/after values.
  2. System excludes PII, card data and secrets from audit values.
  3. An authorized admin queries audit records where configuration permits.
- **Alternative flows:** System-triggered actions use a system actor type [A].
- **Exception flows:** An admin write that cannot be audited is rejected; failed access attempts are recorded without sensitive payloads.
- **Postconditions:** Append-only evidence exists for material actions; audit records are not mutable through application APIs.
- **Business rules:** FR-043–FR-048, NFR-006, NFR-011.

**Acceptance criteria**

- **AC-015-01 — Admin change:** Given an admin changes a fare slab, when the change succeeds, then an audit record contains actor id, action, target id, UTC timestamp and before/after values.
- **AC-015-02 — Booking lifecycle:** Given booking hold, expiry, confirmation and email are processed, when audit logs are inspected, then each material transition has a corresponding record.
- **AC-015-03 — Redaction:** Given a booking contains passenger name, phone and email, when the audit record is written, then those PII values do not appear in `before` or `after`.
- **AC-015-04 — Atomicity:** Given audit writing fails for an admin catalog update, when the request completes, then the catalog change is not committed.
- **AC-015-05 — Access control:** Given a passenger session, when an audit query endpoint is called, then `403 FORBIDDEN` is returned; admin visibility remains configurable [O].

### US-016 — Operator access

- **Primary actor:** Operator [C]
- **Preconditions:** Decision D-02 unresolved; no Operator permission set has been approved.
- **Main success scenario:** Not defined. No operator-only workflow is accepted in this release.
- **Alternative flows:** None until D-02 is resolved.
- **Exception flows:** Any attempt by an Operator to use admin or another user's resources is denied by the safe-default RBAC rule.
- **Postconditions:** No state change; no operator capability is implied.
- **Business rules:** D-02, FR-045, API permission matrix.

**Acceptance criteria**

- **AC-016-01 — Blocked definition:** Given D-02 is unresolved, when these criteria are reviewed, then US-016 remains `TBD` and no operator workflow is marked testable.
- **AC-016-02 — Safe default:** Given an account with role `operator` exists, when it calls `/admin/*` or another user's booking endpoint, then access is denied.
- **AC-016-03 — No invented endpoints:** Given the current API contract, when a test suite is derived, then no operator-only endpoint is expected.

### US-017 — Account recovery and verification

- **Primary actor:** Passenger [C]
- **Preconditions:** Decision FR-006 unresolved; no verification or recovery provider flow is approved.
- **Main success scenario:** Not defined.
- **Alternative flows:** None until FR-006 is resolved.
- **Exception flows:** No accepted recovery/verification behaviour exists to test.
- **Postconditions:** No state change; no unverified claim is made in product documentation.
- **Business rules:** FR-006.

**Acceptance criteria**

- **AC-017-01 — Blocked definition:** Given FR-006 is unresolved, when these criteria are reviewed, then US-017 remains `TBD` and no user-facing recovery flow is claimed as accepted.
- **AC-017-02 — No silent implementation:** Given no configured verification/recovery flow, when registration or login is used, then the UI does not promise a recovery link or verified-account badge.
- **AC-017-03 — Decision gate:** Given FR-006 is later resolved, when this use case is revisited, then new Given-When-Then criteria must be added before it can be marked Defined.

## Acceptance coverage review

| ID | Success | Invalid input | Auth / authorization | Business rule | Failure / exception |
|---|---|---|---|---|---|
| US-001 | AC-001-01 | AC-001-02–03 | AC-001-05 | AC-001-01, AC-001-04 | AC-001-04 |
| US-002 | AC-002-01 | AC-002-04 | AC-002-03 | AC-002-01, AC-002-03 | AC-002-02, AC-002-05 |
| US-003 | AC-003-01 | AC-003-02 | AC-003-03, AC-003-05 | AC-003-03 | AC-003-04–05 |
| US-004 | AC-004-01–03 | AC-004-05 | N/A — public fare display | AC-004-01–04 | AC-004-05 |
| US-005 | AC-005-01 | AC-005-04 | AC-005-05 | AC-005-01–03 | AC-005-04, AC-005-06 |
| US-006 | AC-006-01–02 | AC-006-03 | Inherited from US-005 | AC-006-01–04 | AC-006-01, AC-006-04 |
| US-007 | AC-007-01–03 | AC-007-05 | Inherited from US-005 | AC-007-03, AC-007-06 | AC-007-04–05 |
| US-008 | AC-008-01–02 | AC-008-04–05 | No session by design | AC-008-01–03 | AC-008-03–05 |
| US-009 | AC-009-02 | N/A | Inherited from US-007 | AC-009-01, AC-009-03, AC-009-05 | AC-009-04 |
| US-010 | AC-010-01–02 | AC-010-04 | AC-010-03, AC-010-05 | AC-010-02 | AC-010-03–05 |
| US-011 | AC-011-01 | AC-011-02–03 | AC-011-04 | AC-011-01–02 | AC-011-05 |
| US-012 | AC-012-01 | AC-012-02 | AC-012-05 | AC-012-03–04 | AC-012-02 |
| US-013 | AC-013-01 | AC-013-02 | AC-013-04 | AC-013-01–03 | AC-013-03 |
| US-014 | AC-014-01–02 | AC-014-04 | AC-014-05 | AC-014-03 | AC-014-04 |
| US-015 | AC-015-01–02 | N/A | AC-015-05 | AC-015-03 | AC-015-04 |
| US-016 | Blocked — D-02 | Blocked — D-02 | AC-016-02 | AC-016-01, AC-016-03 | Blocked — D-02 |
| US-017 | Blocked — FR-006 | Blocked — FR-006 | Blocked — FR-006 | AC-017-01, AC-017-03 | Blocked — FR-006 |

`N/A` means the category is not applicable to that use case. `Inherited` means the criterion is defined in the referenced use case and deliberately not duplicated. All criteria above are written in Given-When-Then form with observable outcomes.

## Decision log

| ID | Topic | Decision | Status |
|---|---|---|---|
| UC-01 | Use case source set | 17 SRS use cases reused; no duplicates created | Approved 2026-11-30 |
| UC-02 | Open use cases | US-016 and US-017 retained as TBD placeholders with safety criteria only | Approved 2026-11-30 |
| UC-03 | Document status | Complete — awaiting approval; no implementation started | Open |
