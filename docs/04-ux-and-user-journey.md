# UX Design and User Journey — Railway Ticket Booking System

**Status:** Approved · **Started:** 2026-11-29 · **Approved:** 2026-11-29

Based on the approved Project Overview (`01-project-overview.md`), SRS (`02-SRS.md`) and Domain Model (`05-domain-model.md`). This document defines experience and journeys only; it does not define visual styling, a design system, UI components or application code.

**Status key:** [C] Confirmed from approved documentation · [R] UX recommendation · [A] Assumption · [O] Open decision.

## Sections

## 1. User Personas

| Persona | Goals | Needs / expectations | Pain points | Status |
|---|---|---|---|---|
| **Public visitor / prospective passenger** | Compare trains, times, availability and fares before committing | Fast search by origin/destination/date; clear "sold out"; no forced sign-up to browse | Queues, opaque availability, being forced to register before seeing options | [C] |
| **Registered passenger** | Book one seat, pay, retrieve ticket, see past bookings | Short booking flow, clear payment status, reliable e-ticket email, own-bookings-only history | Losing a seat during payment, uncertainty whether payment succeeded, losing ticket details | [C] |
| **Admin (operations)** | Keep stations, routes, trains, schedules, fares and capacity accurate; answer booking queries | Simple forms, validation, predictable list screens, read-only booking view, audit trail | Spreadsheet-based upkeep, errors in fare/capacity data, no visibility of changes | [C] |
| **Operator** | Staff role with duties not yet defined | Permissions and screens depend on D-02 | Cannot be designed yet | [O] |

Future personas (counter agent, support) are out of MVP scope.

## 2. Information Architecture

```text
Public
├── Home / Landing
│   ├── Search journeys (origin, destination, date)
│   ├── Search results
│   ├── Journey detail (schedule, availability, fare)
│   ├── Stations & Routes (browse)
│   ├── Register
│   └── Sign in

Passenger (after sign-in)
├── Search journeys (booking enabled)
├── Booking flow
│   ├── Passenger details
│   ├── Review & confirm (one seat, 10-min hold)
│   ├── Payment page (SSLCOMMERZ redirect)
│   ├── Payment return / verification pending
│   └── Confirmation & e-ticket
├── My bookings
│   └── Booking detail / e-ticket view
└── Sign out

Admin (role-gated)
├── Admin home
├── Stations, Routes, Trains (list/create/edit)
├── Schedules / templates (list/create/edit)
├── Capacity management (per journey)
├── Fare configuration (slabs, service charge)
├── Bookings (read-only list + detail)
└── Audit logs (visibility TBD)
```

**Navigation hierarchy:** primary nav = Search · Stations & Routes · (Sign in/Register or My Bookings/Sign out). Admin uses a separate side menu, shown only after server-side role check.

**IA rationale [R]:** keep public browsing and search shallow; introduce sign-in only at the booking action; group staff tasks under Admin rather than a separate portal (approved scope). No profile-management page is included because none is required by the SRS; passenger details are captured during booking.

## 3. User Journeys

### J-01 Browse trains and search journeys
- **Happy path:** Home → choose origin, destination, journey date → Search → results list.
- **Alternatives:** browse Stations & Routes first; adjust search from results.
- **Errors:** same origin/destination, past date, date beyond 30-day window → inline message, no results.
- **Recovery:** correct fields and resubmit; input values preserved.

### J-02 View schedule and availability
- **Happy path:** results show train, departure/arrival, remaining seats and fare; open Journey detail for route stops and fare breakdown.
- **Alternative:** zero seats → "sold out", booking action disabled; no waitlist.
- **Data:** FR-024, FR-025, DM-02 segment fare.

### J-03 Reserve one seat and create a booking
- **Happy path:** select journey → Book → sign in/register if guest → enter passenger details → review → confirm → `pending_payment` with reference and 10-minute hold.
- **Seat behaviour:** there is **no seat map**; the passenger confirms **one seat** and sees the hold countdown. Reason: capacity-only inventory (AS-002).
- **Alternatives:** returning passenger uses stored profile values, may edit the snapshot.
- **Errors:** invalid passenger details or no availability at confirmation → booking not created, form preserved.
- **Recovery:** correct details or restart search.

### J-04 Complete payment
- **Happy path:** payment page → Pay with SSLCOMMERZ → hosted sandbox checkout → browser return to pending-verification screen → server validates IPN + return URL → booking `confirmed`.
- **Important UX rule:** the return page must say "awaiting verification", never "paid", until server validation completes (FR-035).
- **Errors:** invalid signature/failed transaction → `payment_failed`, seat released; IPN after hold expiry → not confirmed, audited.
- **Recovery:** start a new booking (single-attempt assumption [A]).

### J-05 View and obtain ticket
- **Happy path:** confirmation page shows e-ticket; email sent with confirmation and e-ticket.
- **Ticket access:** My bookings → booking detail/e-ticket view. Browser print is a UX recommendation [R]; PDF download is not in MVP scope.
- **Errors:** email delivery failure → ticket remains valid, failure logged, UI offers "view ticket here".

### J-06 View booking history
- **Happy path:** My bookings lists only the passenger's bookings; detail by reference with ownership check.
- **Errors:** another passenger's reference → access denied; empty history → empty state with search CTA.

### J-07 Cancel booking / request refund
- **Not supported in MVP.** SRS FR-033 marks cancellation/refunds as Won't Have and the domain model has no states or entities for them. No screen or action is provided; this is intentional, not an omission.

### J-08 Admin manage stations, routes, trains, schedules
- **Happy path:** Admin home → choose entity → list → create/edit/deactivate → save → audit log written.
- **Validation errors:** route with fewer than two stations, duplicate train number, past journey date → inline rejection with reason.
- **Recovery:** correct and resave; no destructive delete in MVP.

### J-09 Admin manage capacity and fares
- **Happy path:** open schedule/journey capacity or fare configuration → edit slab/service charge or capacity → save → audit log.
- **Errors:** capacity below confirmed + held → rejected [A]; overlapping slabs → rejected [A].
- **Effect:** new searches use new fares; existing bookings keep their fare snapshot.

### J-10 Admin view bookings and audit
- **Happy path:** read-only booking list with status and reference; optional detail.
- **Audit log visibility:** TBD in SRS; no final screen specification until resolved.
## 4. User Flow Diagrams

### 4.1 Search to ticket booking

```mermaid
flowchart TD
    A[Home] --> B[Search: origin, destination, date]
    B --> C{Valid input?}
    C -- No --> B
    C -- Yes --> D[Search results]
    D --> E{Seats available?}
    E -- No --> F[Sold out - no booking option]
    E -- Yes --> G[Journey detail: times, fare, availability]
    G --> H[Book]
    H --> I{Signed in?}
    I -- No --> J[Sign in or register]
    J --> H
    I -- Yes --> K[Passenger details]
    K --> L[Review and confirm one seat - 10-min hold]
    L --> M[Payment page: Pay with SSLCOMMERZ]
    M --> N[Hosted checkout sandbox]
    N --> O[Return page: awaiting verification]
    O --> P{Server validates IPN + return URL?}
    P -- Valid --> Q[Confirmed: e-ticket shown and emailed]
    P -- Invalid or failed --> R[Payment failed - seat released]
    L --> S{Hold expires after 10 min?}
    S -- Yes --> T[Expired - restart booking]
```

### 4.2 Seat confirmation to payment confirmation

```mermaid
flowchart TD
    A[Journey detail] --> B[Confirm one seat]
    B --> C[Booking pending_payment + 10-min hold]
    C --> D{Pay before expiry?}
    D -- No --> E[Booking expired - seat released]
    D -- Yes --> F[SSLCOMMERZ hosted checkout]
    F --> G[Return page: awaiting verification]
    G --> H{IPN + return URL valid?}
    H -- Yes --> I[Confirmed - ticket issued]
    H -- No --> J[Payment failed - seat released]
    I --> K[Confirmation email sent]
```

### 4.3 Booking cancellation

```mermaid
flowchart TD
    A[Passenger looks for cancellation] --> B{Cancellation in MVP?}
    B -- No --> C[No cancel action or refund flow exists]
    C --> D[Explicitly excluded by SRS FR-033]
```

### 4.4 Admin schedule management

```mermaid
flowchart TD
    A[Admin home] --> B[Schedules / templates]
    B --> C[List templates]
    C --> D{Create or edit?}
    D -- Create --> E[Enter train, route, departure time, capacity]
    D -- Edit --> F[Update existing template]
    E --> G{Validation passes?}
    F --> G
    G -- No --> H[Inline errors - correct fields]
    H --> E
    G -- Yes --> I[Save + audit log]
    I --> J[Journeys generated for 30-day window]
```

## 5. Page and Screen Specifications

Status: all screens are UX specifications [R] unless the underlying requirement is [C].

| ID | Page / purpose | Target user | Main content & components | Actions | Navigation | Required data | States |
|---|---|---|---|---|---|---|---|
| P-01 | Home / search — find journeys | Public, Passenger | Search form: origin, destination, date; primary nav | Search; sign in/register | To results, Stations & Routes | Active stations, date bounds | Loading (none required [R]); empty (not applicable); error (inline field errors); success → results |
| P-02 | Search results — compare services | Public, Passenger | List of trains with times, seats left, fare; "sold out" badge | Open detail; adjust search | To P-03; back to P-01 | Journeys, availability, fare calc | Loading skeleton [R]; empty "no services"; error "search unavailable"; success list |
| P-03 | Journey detail — review before booking | Public, Passenger | Train, route stops, times, fare breakdown, availability, "Confirm one seat" | Book; back | To P-04 if guest, else P-05 | Journey, Route, FareConfiguration | Loading; empty (journey gone → sold out/error); error; success with CTA |
| P-04 | Sign in / register — gate booking | Guest | Email/password form, link between sign-in and register | Submit; return to booking | Back to P-03 | Better Auth session | Loading; empty; error (invalid/duplicate email); success → resume P-05 |
| P-05 | Passenger details — capture snapshot | Passenger | Name, phone, email (from account), journey summary | Continue; back | To P-06 | User profile, Booking draft | Loading; empty; error (field validation); success → review |
| P-06 | Review & confirm — create booking | Passenger | Journey, passenger, fare, seat count = 1, hold countdown | Confirm booking; back | To P-07 | All draft data, FareConfiguration | Loading; error (availability lost → restart); success → `pending_payment` |
| P-07 | Payment page — start checkout | Passenger | Amount, reference, 10-min countdown, "Pay with SSLCOMMERZ" | Pay; back to booking detail | To hosted checkout; P-08 on return | Booking, Payment | Loading; error (payment init failure); success → redirect |
| P-08 | Payment return — verification pending | Passenger | "Awaiting verification" status, booking reference | Refresh status | To P-09 or P-10 | Payment status, server validation | Loading/pending; error (failed/invalid → P-10 failed state); success → P-09 |
| P-09 | Confirmation & e-ticket | Passenger | Reference, train, route, date/time, passenger, fare, email sent notice | View My Bookings; print [R] | To P-10 | Ticket value object, email result | Loading; error (email failed → notice, ticket valid); success e-ticket |
| P-10 | My bookings — history | Passenger | List of own bookings with status and reference | Open detail; search CTA when empty | To P-11, P-01 | Owned Booking records | Loading; empty state with search CTA; error; success list |
| P-11 | Booking detail / e-ticket view | Passenger | Ticket details, status, fare snapshot | Print [R]; back | To P-10 | Booking, Ticket | Loading; error (not found/denied); success ticket |
| P-12 | Admin entity list & CRUD | Admin | List/create/edit for Stations, Routes, Trains, Schedules | Save, deactivate, cancel | Admin side menu | Catalog entities | Loading; empty; error (validation); success + audit |
| P-13 | Admin capacity & fare config | Admin | Capacity per journey, distance slabs, service charge | Edit/save | Admin side menu | Journey, FareConfiguration | Loading; error (invalid slab/capacity); success + audit |
| P-14 | Admin bookings & audit | Admin | Read-only booking list; audit log view (TBD) | Filter [R]; open detail | Admin side menu | Bookings, AuditLog | Loading; empty; error; success list |

## 6. Interaction and Usability

- **Search form [R]:** origin/destination selected from active station list; date picker bounded to today → today+30 days (Asia/Dhaka); inline validation; previous inputs preserved on error.
- **Filters [R]:** keep MVP minimal — sort by departure time; avoid advanced filters that imply unavailable inventory features.
- **Seat confirmation [C]:** no seat map; show "1 seat" and remaining availability; label action "Confirm one seat"; explain the 10-minute hold near the CTA.
- **Progress feedback [R]:** a simple step indicator across Search → Details → Passenger → Review → Payment → Confirmation; visible countdown on review/payment pages.
- **Payment feedback [C/R]:** never display "paid" before server validation; use "awaiting verification"; on confirmed, show e-ticket immediately and note email status.
- **Form validation [R]:** field-level messages, plain language, no loss of entered data; block submit until valid; server errors mapped to the relevant field where possible.
- **Confirmation dialogs [R]:** require explicit confirmation only at "Confirm booking" (a real commitment); no destructive actions exist in MVP.
- **Notifications [C/R]:** email confirmation/e-ticket after verification; in-app status messages for expired/failed/email failure.
- **Responsive [C/R]:** single-column forms on mobile, two-column summary on tablet/desktop, sticky booking summary on review/payment.
- **Accessibility [A/R]:** WCAG 2.1 AA basics — labelled inputs, keyboard navigation, visible focus, contrast, error announcements via live regions.

## 7. UX Review

| Area | Evaluation | Action |
|---|---|---|
| Simplicity | Six-step booking flow with public browse; no seat map or cancellation complexity. | Accept. |
| Consistency | Shared patterns for lists, forms and status badges are recommended [R]. | Apply design system later (not this stage). |
| Unnecessary steps | Sign-in appears only at booking; passenger details captured once. | Accept. |
| Confusing interactions | "Awaiting verification" must not be mistaken for failure; "Confirm one seat" must not imply seat choice. | Use explicit copy in P-07/P-08. |
| Error prevention | Date bounds, sold-out disabling, hold countdown, review step. | Accept. |
| Error recovery | Expired/failed bookings restart via search; email failure offers on-screen ticket. | Accept. |
| Accessibility | Requirements only propose WCAG basics; detailed audit deferred. | Validate during implementation. |
| Responsiveness | Responsive web confirmed; no native app. | Accept. |
| Open decisions | Operator screens (D-02), audit visibility, booking reference format, print/PDF, overnight journeys. | Keep flagged; do not design screens yet. |

### Review summary
The experience is consistent with the approved MVP. No cancellation/refund or seat-selection UI was introduced. Remaining work depends on unresolved decisions, not on missing journey design.

## Decision log

| ID | Topic | Decision | Status |
|---|---|---|---|
| UX-01 | Sitemap, main booking journey, seat-confirmation and no-cancellation decisions | Approved 2026-11-29 | Approved |
| UX-02 | Browser print of e-ticket | Recommendation [R], not confirmed | Open |
