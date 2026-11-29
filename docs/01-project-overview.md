# 01 — Project Overview: Railway Ticket Booking System

**Status:** Approved with revisions · **Date:** 2026-11-28 (revised 2026-11-29)

## 1. Product vision & purpose

A web-based railway ticket booking platform for a single operator, built with Next.js. Passengers can find train services, check availability and distance-based fares, book and pay through a sandbox payment gateway, receive an e-ticket, and view booking history. Staff manage operational data through minimal role-based admin screens inside the same application.

Design intent: **internal tool / semi-production** — real correctness where it matters (identity, seat inventory, payment verification, auditability) without full public-scale infrastructure. Target scale: **moderate** (thousands of concurrent users).

## 2. Target users & problems

| User | Problem | Outcome in this system |
|---|---|---|
| Passenger (registered) | Manual/queue-based booking, uncertainty about availability | Self-service search, book, pay, e-ticket, booking history |
| Public visitor (unauthenticated) | Cannot evaluate options before registering | Browse trains, routes and fares; registration required to book |
| Admin / operations staff | Spreadsheet-based upkeep of schedules, fares and inventory | Minimal CRUD screens in the same web app for operational data and bookings |

## 3. User roles & responsibilities

- **Passenger** — register/login, search, book, pay, generate e-ticket and view booking history.
- **Operator** — staff role; responsibilities and permissions to be defined in a later discussion (TBD).
- **Admin** — manage stations, routes, trains, schedules, fares, inventory and bookings through role-restricted screens in the same application.

*Public/unauthenticated visitors may browse and search without an account; this is an access mode, not a user role. Login is required to book.*

Role checks must be enforced server-side on every protected page and API route; client-side hiding is not authorization.

## 4. Technology stack & confirmed decisions

| Area | Decision |
|---|---|
| Framework | **Next.js** |
| Language | **TypeScript** |
| Styling | **Tailwind CSS** |
| Authentication | **Better Auth** for passengers and admins, with role-based authorization (email + password; Better Auth-managed sessions) |
| Database | **MongoDB Atlas** — implementation must be beginner-friendly, explicit and well documented |
| Payments | **SSLCOMMERZ** in sandbox/test mode, hosted checkout, server-side transaction verification; no card data stored |
| Email | Provider-agnostic email interface, with **Resend** as the initial provider for booking confirmations and e-tickets |
| Fares | Distance-based fares with configurable pricing rules |
| Deployment | **Vercel** (serverless functions) |
| Scale | Moderate; caching and careful database design required |

*Note on auth:* the earlier draft specified JWT sessions. The approved choice is Better Auth, which manages sessions by default (cookie-backed); JWT is not assumed unless explicitly enabled later.

## 5. Core modules

**MVP modules**

1. **Identity & access** — registration, login, Better Auth sessions, passenger/admin roles.
2. **Station, route, train & schedule catalog** — operational master data.
3. **Inventory & seat reservation** — one standard travel class initially; atomic capacity checks and a 10-minute seat hold to prevent double booking.
4. **Distance & fare engine** — distance data with configurable pricing rules.
5. **Search & availability** — train lookup by route/date with seats remaining and calculated fare.
6. **Booking** — create booking, generate e-ticket, booking history and lookup.
7. **Payments** — SSLCOMMERZ hosted checkout in sandbox mode; server-side verification of transaction status; idempotent handling of callbacks.
8. **Email** — provider-agnostic service; Resend sends booking confirmations and e-tickets.
9. **Audit logs** — record material actions (booking created, payment verified/failed, hold expired, admin changes) with actor, timestamp and relevant before/after values.
10. **Minimal admin screens** — role-based CRUD for stations, routes, trains, schedules, fares, inventory and bookings, in the same Next.js application.

**Future candidates (not in MVP):** cancellation and refunds, rescheduling/modification, additional travel classes, RAC and waiting lists, quotas, separate admin portal, counter agents, QR/ticket scanning, SMS notifications, reporting/analytics, loyalty programmes, dynamic pricing, multi-language support, real-money payments, multi-operator support.

## 6. Initial project scope (MVP)

**In scope**

- Public browsing/search of trains, routes and fares without login.
- Passenger registration/login and admin accounts with role-based authorization.
- Train search, availability checking and distance-based fare display.
- Booking creation with a 10-minute seat hold and prevention of double booking.
- SSLCOMMERZ sandbox hosted checkout with server-side transaction verification.
- E-ticket generation and email delivery of confirmation/e-ticket via Resend behind a provider-agnostic interface.
- Booking history and ticket lookup.
- Audit logs for material actions.
- Minimal role-based admin screens in the same web app.
- MongoDB Atlas database with beginner-friendly, documented implementation.
- Deployment to Vercel.

**Out of scope**

- Cancellation and refunds.
- Rescheduling / modification of bookings.
- RAC, waiting lists and quotas.
- Multiple travel classes in the first release (design must allow later extension).
- Native mobile app or separate admin portal.
- Real-money payment processing.
- SMS notifications, advanced reporting/analytics, loyalty, dynamic pricing and multi-language support.
- Multi-operator or third-party inventory federation.

## 7. Architecture & engineering principles

- **Booking correctness:** use guarded atomic updates (and MongoDB transactions where required) so two concurrent requests cannot reserve the same seat; enforce unique booking references and idempotent operations.
- **Seat hold:** pending bookings hold seats for 10 minutes; expired holds are released automatically and the booking moves to an expired state.
- **Payment reliability:** hosted checkout keeps card data out of our systems; verify every transaction server-side using SSLCOMMERZ validation and hash/signature checks; make verification callbacks idempotent; handle failed and abandoned payments without leaving inconsistent bookings.
- **Secure authentication:** Better Auth handles credentials and sessions; enforce roles on server-side routes and APIs; protect PII and avoid exposing sensitive fields.
- **Audit trail:** append-only audit records for all material state changes, linked to the acting user.
- **Beginner-friendly MongoDB Atlas:** clear collection structure, documented schemas and indexes, a small typed data-access layer, and step-by-step notes for local setup, environment variables and Atlas configuration. Avoid unnecessary advanced database features unless needed for correctness.
- **Serverless constraints:** Vercel functions are stateless and time-limited; rely on provider callbacks for asynchronous payment status rather than long-running processes.
- **Maintainability:** TypeScript types, modular code organisation, readable naming and documentation alongside the code.
- **Read performance:** cache stable reference data (stations, routes, schedules) where safe; seat availability must always be authoritative.

## 8. Operational rules & domain model

- **Travel class:** one standard class in the MVP; the data model should allow additional classes to be added later without a rewrite.
- **Domain style:** custom rules inspired by Bangladesh Railway. **The specific rules have not yet been supplied** — they are an open item (see Section 10). They must be documented before implementation; no rules are assumed or invented in this overview.
- **Fares:** distance-based with configurable pricing rules, including service charges, managed by admin rather than hardcoded. The exact formula and distance source are open items.
- **Seat hold:** 10 minutes from booking creation; automatic release on expiry.
- **Excluded operational features:** no cancellation, no refunds, no RAC, no waiting list, no rescheduling, no quotas in the MVP.

## 9. Assumptions, uncertainties & risks

**Assumptions**

- Single railway operator; no third-party inventory.
- Capacity is tracked per train per journey date, not per intermediate route segment *(to confirm)*.
- Simple generated booking reference (confirmed; no PNR).
- No per-person ticket limit; one seat per booking (confirmed).
- Public browsing/search is allowed without an account; booking requires an account (confirmed).

**Uncertainties**

- Detailed Bangladesh Railway-inspired operational rules were not captured earlier and are still missing.
- Source and maintenance of distance data used by the fare engine.
- Maximum number of seats purchasable in a single booking.
- Exact ticket reference format and time zone/date handling for schedules.
- SSLCOMMERZ merchant credentials and sandbox setup details.
- Resend account/domain verification details.

**Risks**

- **Double booking / overselling** under concurrent requests — highest technical risk.
- Payment verification failures, replayed callbacks or abandoned payments causing inconsistent booking state.
- Beginner-friendly database code conflicting with correctness requirements; mitigate with documented, reusable patterns.
- Serverless function timeouts and callback reliability.
- Session security, role escalation and exposure of passenger PII.
- Audit logs becoming incomplete if written inconsistently across flows.
- Scope creep into explicitly excluded features.

## 10. Deferred / open decisions

1. Exact Bangladesh Railway-inspired operational rules (train types, station/route conventions, any special booking constraints).
2. Distance data source and configurable fare formula/slabs.
3. Time zone and schedule date handling.
4. SSLCOMMERZ sandbox credentials and callback/IPN configuration.
5. Resend domain verification and sender identity.
6. How additional travel classes will be modelled later.
7. Operator responsibilities and permissions.

## 11. Revision notes (consistency review)

- Added the approved technology stack: Next.js, TypeScript, Tailwind CSS, Better Auth, MongoDB Atlas, Vercel.
- Authentication changed from the earlier "JWT sessions" decision to Better Auth-managed sessions with role-based authorization.
- Payment provider fixed to SSLCOMMERZ sandbox with hosted checkout and server-side verification.
- Email made provider-agnostic with Resend as the initial provider for confirmations and e-tickets.
- **2026-11-29:** cancellation and refund calculation removed from the MVP at the product owner's request; overview updated across vision, scope, modules and risks.
- **2026-11-29:** seat hold with a 10-minute timeout confirmed for pending payments.
- **2026-11-29:** MVP rules clarified — one active class (extensible), no quotas, simple booking reference (no PNR), one seat per booking, public browsing allowed, configurable distance-based fares with service charges. Cancellation/refunds remain excluded.
- **2026-11-29:** role set changed to Passenger, Operator, Admin; public browsing retained as unauthenticated access; Operator permissions deferred for later discussion.
- Rescheduling remains excluded; RAC and waiting lists remain excluded.
- Single standard travel class retained, with explicit extensibility for future classes.
- Admin screens cover stations, routes, trains, schedules, fares, inventory and bookings.
- Audit logs added as an explicit requirement.
- "Bangladesh Railway-inspired rules" recorded as an open item because the detailed rules were not provided; they were not invented here.
