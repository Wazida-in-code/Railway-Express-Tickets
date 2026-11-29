# 02 — Functional Requirements: Railway Ticket Booking System

**Status:** Approved · **Date:** 2026-11-29

## 1. Purpose & scope

Defines functional behaviour for the MVP described in `01-project-overview.md`. Requirements use **Must** (MVP) / **Future** (not in MVP). Every requirement has an ID for traceability.

**MVP in:** public browse/search; passenger accounts; one-seat booking; 10-minute seat hold; SSLCOMMERZ sandbox checkout with server verification; simple booking reference; e-ticket + email on verified payment; booking history/lookup; minimal admin CRUD; audit logs.
**MVP out:** cancellation, refunds, rescheduling, RAC/waitlist, quotas, PNR, multiple active classes, native app, reporting, SMS, real-money payments.

## 2. Functional requirements by module

### FR-01 Identity & access
- **FR-01-01 (Must)** Unauthenticated visitors may browse trains, routes, fares and availability without an account; login is required to book.
- **FR-01-02 (Must)** Passengers register with email + password via Better Auth; email must be unique.
- **FR-01-03 (Must)** Passengers and admins log in/out via Better Auth managed sessions.
- **FR-01-04 (Must)** Roles (`passenger`, `operator`, `admin`) are stored server-side and enforced on every protected page/API.
- **FR-01-05 (Open)** Admin account creation method (seed script vs super-admin screen) not defined.
- **FR-01-06 (Open)** Password reset and email verification not defined.
- **FR-01-07 (Open)** Operator responsibilities and permissions deferred for later discussion.

**Acceptance:** unauthenticated user calling a booking API is rejected/redirected to login; passenger calling an admin API receives 403; admin can access admin screens.

### FR-02 Station, route, train & schedule catalog
- **FR-02-01 (Must)** Admin creates/edits/deactivates stations (code, name, active flag).
- **FR-02-02 (Must)** Admin creates/edits routes consisting of an ordered station list with inter-station distances; total distance derived.
- **FR-02-03 (Must)** Admin creates/edits trains (number, name, active flag).
- **FR-02-04 (Must)** Admin creates/edits schedules: train, route, journey date, departure/arrival time in **Asia/Dhaka**, capacity for the single active class.
- **FR-02-05 (Must)** Validation: unique train number; route has at least two stations; journey date not in the past.
- **FR-02-06 (Must)** Public read access to active catalog data.
- **FR-02-07 (Open)** Schedule recurrence (daily/weekly) and booking window not defined.

### FR-03 Inventory & seat reservation
- **FR-03-01 (Must)** Availability = capacity − confirmed bookings − active holds.
- **FR-03-02 (Must)** Maximum **one seat per booking**; no passenger ticket cap.
- **FR-03-03 (Must)** Seat reservation uses an atomic, guarded operation so concurrent requests cannot exceed capacity.
- **FR-03-04 (Must)** A successful booking creates a **10-minute hold**; on expiry the seat is released automatically and the booking becomes `expired`.
- **FR-03-05 (Must)** Admin may adjust capacity; every adjustment is audit logged.
- **FR-03-06 (Open)** Capacity assumed per train per journey date (not per route segment); whether individual seat numbers are assigned is undefined.

### FR-04 Distance & fare engine
- **FR-04-01 (Must)** Fare is derived from route distance, the active class and configurable service charges; rates and charges are admin-managed, not hardcoded.
- **FR-04-02 (Must)** Fare is shown in search results and stored as a snapshot on the booking at creation.
- **FR-04-03 (Must)** Data model must allow additional classes later without a rewrite; only one class is active in MVP.
- **FR-04-04 (Open)** Exact distance source and fare formula/slabs undefined; price-change behaviour between search and booking undefined.

### FR-05 Search & availability
- **FR-05-01 (Must)** Any visitor (unauthenticated or authenticated) may search by origin, destination and journey date.
- **FR-05-02 (Must)** Results show train, times, seats remaining and calculated fare.
- **FR-05-03 (Must)** Zero seats displays **sold out**; no waitlist/RAC is offered.
- **FR-05-04 (Must)** Validation: origin ≠ destination; date not in the past.

**Acceptance:** given a valid search, matching active schedules are returned with correct availability and fare; given a fully booked schedule, it is shown as sold out and cannot be booked.

### FR-06 Booking & e-ticket
- **FR-06-01 (Must)** Only authenticated passengers may book.
- **FR-06-02 (Must)** Before confirmation the system validates passenger details, journey date, route, train availability and seat availability.
- **FR-06-03 (Must)** Booking creation generates a **unique simple booking reference** (no PNR), status `pending_payment`, fare snapshot and 10-minute hold.
- **FR-06-04 (Must)** After verified payment the booking becomes `confirmed` and an e-ticket is generated containing reference, train, route, date/time, passenger, fare.
- **FR-06-05 (Must)** Passenger can view own booking history and detail/lookup by reference; ownership is enforced server-side.
- **FR-06-06 (Must)** No cancellation, refund or rescheduling action is available.

**Acceptance:** a booking with valid data creates exactly one hold and one reference; duplicate callback/payment events do not create duplicate tickets; a passenger cannot view another passenger's booking.

### FR-07 Cancellation & refund
**Explicitly excluded from MVP.** No user-facing or admin cancellation/refund function. Listed as a Future module only.

### FR-08 Payments (SSLCOMMERZ sandbox)
- **FR-08-01 (Must)** Booking redirects to SSLCOMMERZ **hosted checkout** in sandbox mode; no card data is collected or stored by the system.
- **FR-08-02 (Must)** Payment is marked paid **only** when the server validates the IPN callback and the return URL using SSLCOMMERZ hash/signature rules; browser return alone is not trusted.
- **FR-08-03 (Must)** Callback handling is idempotent; repeated IPNs do not change state twice.
- **FR-08-04 (Must)** Failed or unverified payment leaves the booking `payment_failed`/`expired`; the hold expires after 10 minutes.

**Acceptance:** a valid signed IPN moves the booking to `confirmed`; an invalid/unverified callback never does; a replayed IPN produces no duplicate state change.

### FR-09 Email
- **FR-09-01 (Must)** Provider-agnostic email interface with **Resend** as the initial provider.
- **FR-09-02 (Must)** Booking confirmation and e-ticket are sent only after payment verification.
- **FR-09-03 (Open)** Retry/failure-handling policy for email delivery undefined.

**Acceptance:** a confirmed booking results in one confirmation email with the e-ticket attached or linked.

### FR-10 Audit logs
- **FR-10-01 (Must)** Append-only audit records for: booking created, hold expired, payment verified/failed, e-ticket sent, admin CRUD changes.
- **FR-10-02 (Must)** Each record contains actor ID/role, action, entity reference, Asia/Dhaka timestamp and relevant before/after values.
- **FR-10-03 (Open)** Whether admins may view logs in the UI, and retention period, are undefined.

**Acceptance:** every material action produces an audit record; records cannot be edited or deleted through the application.

### FR-11 Minimal admin screens
- **FR-11-01 (Must)** `admin` role guard on all admin pages and APIs; `operator` access to admin screens is TBD.
- **FR-11-02 (Must)** CRUD/list screens for stations, routes, trains, schedules, fare configuration, inventory/capacity; read-only list of bookings.
- **FR-11-03 (Must)** All admin writes are validated and audit logged.

**Acceptance:** a passenger cannot load any admin page or API; an admin change appears in the audit log.

## 3. Booking state model

`pending_payment` → `confirmed` (verified payment) · `pending_payment` → `expired` (10-min hold) · `pending_payment` → `payment_failed` (verification failure). No cancellation states.

## 4. Feature dependencies

| Feature | Depends on |
|---|---|
| Search & availability | Catalog, distance data, inventory, fare engine |
| Booking | Auth, search result/schedule, inventory hold, fare snapshot |
| Payment verification | Booking, SSLCOMMERZ sandbox config |
| E-ticket + email | Verified payment, booking data |
| Booking history | Auth, booking records |
| Admin CRUD | Admin role, audit logs |
| Audit logs | All state-changing modules |

## 5. MVP vs Future

**MVP:** FR-01 to FR-06, FR-08 to FR-11 (excluding FR-07). Roles in MVP: Passenger, Operator (permissions TBD), Admin; public browsing is unauthenticated access.
**Future:** cancellation/refunds, rescheduling, RAC/waitlist, quotas, multiple active classes, separate admin portal, counter agents, QR scanning, SMS, reporting, loyalty, dynamic pricing, multi-language, real-money payments.

## 6. Missing / ambiguous requirements

1. Fare formula, distance source and service-charge configuration.
2. Route/schedule definition details (recurrence, booking window, date boundaries).
3. Whether seats are individually numbered or capacity-only.
4. Admin account creation, password reset, email verification.
5. Email retry policy; audit-log visibility and retention.
6. SSLCOMMERZ credentials/IPN setup; Resend domain verification.
7. Handling of IPN that never arrives (reconciliation).
8. Exact booking reference format.
9. Operator responsibilities and permissions.
