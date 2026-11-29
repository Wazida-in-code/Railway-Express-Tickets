# Domain Model — Railway Ticket Booking System

**Status:** Approved · **Started:** 2026-11-29

Based on the approved Project Overview (`01-project-overview.md`) and SRS (`02-SRS.md`). This document describes the conceptual domain only; it does not define database collections, schemas, API endpoints or application code.

## Sections

## 1. Domain Entities

**Status key:** [C] Confirmed from approved documentation · [A] Assumption derived by analysis · [O] Open question.

| ID | Entity | Type | Responsibility | Importance | Status |
|---|---|---|---|---|---|
| E1 | **User** | Entity | Identity, unique email, role (`passenger`/`operator`/`admin`) and passenger profile. Owner of bookings. | Foundational for access control and booking ownership | [C] |
| E2 | **Station** | Entity | Unique code, name, active flag; physical stop used by routes. | Reference data for search and routes | [C] |
| E3 | **Route** | Entity | Ordered station sequence with distance per segment; supplies distance data for fares. | Required for journey paths and pricing | [C] |
| E4 | **Train** | Entity | Unique number, name, active flag. | Required to identify services | [C] |
| E5 | **ScheduleTemplate** | Entity | Daily recurring pattern: train, route, departure time and capacity. | Source of all dated journeys (FR-012) | [C] |
| E6 | **Journey** | Entity | Generated instance for a specific date (30-day window) with times and authoritative capacity counters. | Core of availability and double-booking prevention | [C] |
| E7 | **TravelClass** | Reference entity | Multiplier and active flag; exactly one active in MVP, reserved for future classes. | Extensibility point without MVP complexity | [C] |
| E8 | **Booking** | Aggregate root | Reference, status, fare snapshot, hold expiry, owner and journey. | Central transaction record | [C] |
| E9 | **Payment** | Entity | Sandbox transaction reference, amount, verification status, idempotency. | Required to confirm bookings safely | [C] |
| E10 | **FareConfiguration** | Reference entity | Admin-managed distance slabs and service charge. | Required for configurable pricing | [C] |
| E11 | **AuditLog** | Supporting entity | Append-only material-action record with actor, action, entity, timestamp and before/after. | Required for traceability | [C] |

**Value objects (not entities):** `RouteStop` (sequence + distance within a Route), `Ticket` (immutable e-ticket produced from a confirmed Booking), `FareSlab` (distance band + fare within FareConfiguration). They have no independent lifecycle or identity in the MVP.

**Excluded entities and why:**

| Candidate | Decision | Reason |
|---|---|---|
| Passenger | Folded into User | One-to-one profile with no independent lifecycle. |
| Coach, Seat | Excluded | Capacity-only inventory per AS-002; no seat numbers in MVP. |
| SeatReservation | Excluded | A hold is Booking state (`holdExpiresAt`) plus Journey counters, not a separate entity. |
| Ticket as standalone entity | Excluded | Derived one-to-one from Booking; embedded value object is sufficient. |
| Cancellation, Refund | Excluded | Explicitly Won't Have in SRS Section 5. |

## 2. Entity Relationships

| Relationship | Cardinality | Dependency / meaning | Status |
|---|---|---|---|
| User → Booking | 1 : 0..* | A Passenger places zero or more bookings; a Booking requires exactly one owning User. | [C] |
| Station ↔ Route via RouteStop | 1 : 0..* each side | Many-to-many resolved by ordered RouteStop value objects carrying distance from previous stop. | [C] |
| Train → ScheduleTemplate | 1 : 0..* | A train may have several recurring patterns. | [C] |
| Route → ScheduleTemplate | 1 : 0..* | A route may be used by several patterns. | [C] |
| ScheduleTemplate → Journey | 1 : 0..* | One generated Journey per date in the 30-day window. | [C] |
| TravelClass → Journey | 1 : 0..* | One active class supplies the capacity/multiplier context; future classes would add more. | [C] |
| Journey → Booking | 1 : 0..* | Many passengers may book one journey, bounded by capacity. This is where double-booking must be prevented. | [C] |
| Booking → Payment | 1 : 0..1 | One payment per booking assumed; a failed attempt leaves the booking failed/expired and the passenger starts a new booking. | [A] |
| Booking → Ticket | 1 : 0..1 | Ticket value object exists only for a confirmed booking. | [C] |
| FareConfiguration → FareSlab | 1 : 1..* | Slabs are contained configuration, not independent entities. | [C] |
| AuditLog → User / entity | * : 1 | Each log references an actor and a generic entity reference. | [C] |

```mermaid
erDiagram
    USER ||--o{ BOOKING : "places"
    STATION ||--o{ ROUTE_STOP : "used in"
    ROUTE ||--o{ ROUTE_STOP : "ordered stops"
    TRAIN ||--o{ SCHEDULE_TEMPLATE : "operates"
    ROUTE ||--o{ SCHEDULE_TEMPLATE : "defines path"
    SCHEDULE_TEMPLATE ||--o{ JOURNEY : "generates for date"
    TRAVEL_CLASS ||--o{ JOURNEY : "class capacity"
    JOURNEY ||--o{ BOOKING : "holds capacity for"
    BOOKING ||--o| PAYMENT : "settled by"
    BOOKING ||--o| TICKET : "produces"
    USER ||--o{ AUDIT_LOG : "actor"
    FARE_CONFIGURATION ||--o{ FARE_SLAB : "contains"
```

`ROUTE_STOP`, `TICKET` and `FARE_SLAB` are contained value objects shown for clarity.
## 3. Entity Attributes

**Status key:** [C] Confirmed · [A] Assumption derived from requirements · [O] Open.

| Entity | Identifier | Required attributes | Optional / derived attributes | Status |
|---|---|---|---|---|
| User | `userId` (server-generated, unique) | `email` (unique), `passwordHash` (Better Auth), `role`, `createdAt`; for Passenger: `passengerName`, `phone` | — | [C] |
| Station | `stationCode` (unique) | `name`, `active` | — | [C] |
| Route | `routeId` | ordered `RouteStop` list (≥2), `totalDistanceKm` (derived) | display name | [C] |
| RouteStop (value object) | — (sequence within Route) | `stationCode`, `sequence`, `distanceFromPreviousKm` (first stop = 0) | — | [C] |
| Train | `trainNumber` (unique) | `name`, `active` | — | [C] |
| ScheduleTemplate | `scheduleTemplateId` | `trainNumber`, `routeId`, `departureTime` (Asia/Dhaka), `capacityPerJourney`, `active` | `arrivalTime` | [A] |
| Journey | `journeyId`; natural key `templateId + journeyDate` | `journeyDate`, `departureAt`, `arrivalAt`, `capacity`, `confirmedCount`, `heldCount`, `classCode` | `availableSeats` = capacity − confirmed − held | [C] |
| TravelClass | `classCode` | `name`, `multiplier` (default 1), `active` | — | [C] |
| Booking | `bookingReference` (globally unique; exact format [O]) | `ownerUserId`, `journeyId`, `status`, `fareSnapshot`, `passengerSnapshot`, `bookedAt`, `holdExpiresAt` | `paymentId`, `ticket` (value object after confirmation) | [C] |
| FareSnapshot (value object) | — | `distanceKm`, `slabFare`, `serviceCharge`, `multiplier`, `totalFare` | configuration timestamp | [C] |
| Payment | `paymentId` (internal); `gatewayTransactionId` (unique) | `bookingReference`, `amount`, `status`, `createdAt`, `verificationData` | `verifiedAt`, `failureReason` | [C] |
| Ticket (value object) | — (uses booking reference) | train, route, date/time, passenger, fare | — | [C] |
| FareConfiguration | `fareConfigId` | `serviceCharge`, `FareSlab` list (≥1), `currency` | `updatedAt` | [C] |
| FareSlab (value object) | — | `minDistanceKm`, `maxDistanceKm`, `fareAmount` | — | [C] |
| AuditLog | `auditLogId` | `actorUserId`, `actorRole`, `action`, `entityType`, `entityId`, `occurredAt` (Asia/Dhaka) | before/after values | [C] |

### Attribute notes

- Identifiers are conceptual; no storage format is defined here.
- `fareSnapshot` is immutable after booking creation (FR-022); it is not recalculated when FareConfiguration changes.
- `confirmedCount` and `heldCount` are authoritative counters on Journey; they are the basis of availability, not cached search results.
- Passenger contact details are copied into `passengerSnapshot` so a ticket reflects what was booked.

## 4. Domain Rules and Constraints

### 4.1 Routes and station sequences
- A route must contain at least two ordered stops (FR-011).
- Each stop references an active Station; sequence numbers are unique and contiguous within the route [A].
- `distanceFromPreviousKm` is non-negative and zero for the first stop; segment distances are admin-managed, `totalDistanceKm` is derived [A].

### 4.2 Schedules and journey dates
- A ScheduleTemplate is daily recurring; the system generates one Journey per date in the rolling 30-day window (FR-012).
- A journey date must not be in the past; searches and bookings outside the window are rejected (FR-011, FR-050).
- All times use Asia/Dhaka (NFR-012).
- Journey capacity is copied from the template at generation. **Open:** overnight journeys / arrival time before departure are not defined.

### 4.3 Coaches, travel classes and seats
- Exactly one active TravelClass exists in the MVP with multiplier 1 (FR-020); the model permits future classes.
- No Coach or Seat entities exist; inventory is capacity-only per journey per active class (AS-001, AS-002).

### 4.4 Seat availability
- `availableSeats = capacity − confirmedCount − heldCount` (FR-013); availability is never served from cache (NFR-002).
- Creating a booking atomically increments `heldCount` so concurrent requests cannot oversell (FR-015).
- A hold lasts 10 minutes; expiry decrements `heldCount` and sets the booking to `expired` within 60 seconds (FR-016, NFR-014).
- Zero availability is presented as "sold out"; no waitlist/RAC (FR-025).
- An admin capacity change must not set capacity below `confirmedCount + heldCount` [A].

### 4.5 Booking and reservation
- Only authenticated Passengers may book; maximum one seat per booking; no per-person cap (FR-014, FR-027).
- Booking creation validates passenger details, date, route, train and availability (FR-028).
- A globally unique booking reference is generated server-side (FR-029); its exact format is **open**.
- Fare distance is the sum of admin-defined segments between the selected origin and destination (DM-02), using the active class multiplier and service charge (FR-018–FR-020).
- The fare is snapshotted at creation and never repriced (FR-021, FR-022).

### 4.6 Payment and confirmation
- Payment uses SSLCOMMERZ sandbox hosted checkout; no card data is stored (FR-034, NFR-004).
- A booking is confirmed only after server-side validation of IPN and return URL (FR-035); callbacks are idempotent (FR-036).
- Failed or unverified payment leaves the booking `payment_failed` or `expired` and the hold is released (FR-037).
- One Payment per Booking is assumed; a retry creates a new booking rather than reusing the old one [A]. **Open:** IPN reconciliation when no callback arrives.
- On confirmation, a Ticket value object is produced and one confirmation/e-ticket email is sent (FR-031, FR-040).

### 4.7 Cancellation and refunds
- No cancellation, refund or rescheduling states, entities or actions exist in the MVP (FR-033). They remain Future/Won't Have.

### 4.8 Missing or unresolved business decisions
- Exact booking reference format [O].
- Overnight journeys and arrival-before-departure handling [O].
- Payment retry and missing-IPN reconciliation policy [A/O].
- Operator permissions [O] — affects staff-side entity access only.
- Email retry/failure policy [A].
- Actual slab distances, amounts and service charge values are admin configuration data, not model decisions; none are invented here.
## 5. Domain States and Lifecycle

### 5.1 Booking

```mermaid
stateDiagram-v2
    [*] --> pending_payment: booking created + hold started
    pending_payment --> confirmed: verified payment
    pending_payment --> payment_failed: failed/invalid payment verification
    pending_payment --> expired: 10-minute hold expires
    confirmed --> [*]
    payment_failed --> [*]
    expired --> [*]
```

Guards: only a server-validated payment may trigger `confirmed`; hold expiry and payment failure release the seat; no cancellation state exists.

### 5.2 Payment

```mermaid
stateDiagram-v2
    [*] --> initiated: redirect to SSLCOMMERZ sandbox
    initiated --> verified: valid IPN + validated return URL
    initiated --> failed: invalid signature / failed transaction
    initiated --> abandoned: no callback before hold expiry
    verified --> [*]
    failed --> [*]
    abandoned --> [*]
```

`abandoned` and the single-attempt rule are assumptions [A]. A verified IPN for a booking already `expired` must not confirm it; it is audited instead [A].

### 5.3 Seat reservation (capacity unit)

```mermaid
stateDiagram-v2
    [*] --> available
    available --> held: booking created (atomic increment of heldCount)
    held --> available: hold expires or payment fails (atomic decrement)
    held --> confirmed: verified payment (hold consumed, confirmedCount incremented)
    confirmed --> [*]
```

This lifecycle exists on Journey counters; there is no Seat or SeatReservation entity.

### 5.4 Ticket

```mermaid
stateDiagram-v2
    [*] --> not_issued
    not_issued --> issued: booking confirmed
    issued --> delivered: confirmation email sent
    issued --> delivery_failed: email failed (logged)
    delivered --> [*]
    delivery_failed --> [*]
```

A Ticket remains valid after `delivery_failed`; the booking stays `confirmed` and the failure is logged (US-009).

### 5.5 Cancellation and refund
No states. Both are explicitly out of MVP scope; no lifecycle is defined.

## 6. Domain Boundaries

### 6.1 Core domain
Journey inventory and reservation, Booking lifecycle, Payment confirmation, Fare calculation. These enforce the system's key guarantees: no double booking, authoritative availability, idempotent payment confirmation.

### 6.2 Supporting domains

| Domain / module | Entities owned | Responsibility | Depends on |
|---|---|---|---|
| Identity & access | User, role | Registration, login, role enforcement | — |
| Catalog & scheduling | Station, Route, Train, ScheduleTemplate, Journey | Operational master data and dated journeys | Identity (admin role) |
| Pricing | FareConfiguration, FareSlab, TravelClass multiplier | Distance-based fare calculation | Route distances, TravelClass |
| Inventory | Journey counters | Availability, holds, release | Journey, Booking |
| Booking | Booking, Ticket value object | Reference, snapshots, history | User, Journey, Pricing |
| Payment | Payment | Hosted checkout integration, verification, idempotency | Booking |
| Notification | Email delivery (service, not entity) | Confirmation/e-ticket delivery | Ticket, Booking |
| Audit | AuditLog | Append-only material-action records | All domains |

### 6.3 Important dependencies
- Booking cannot be created without a User, Journey and valid FareConfiguration.
- Ticket and email require a verified Payment.
- Availability depends on both confirmed and held counts; it is never derived from cached search results.
- AuditLog depends on every state-changing domain.
- Operator access is unresolved and affects only staff-side boundaries (D-02).

## 7. Domain Modeling Review

| Area | Finding | Recommendation / status |
|---|---|---|
| Missing entities | None for the MVP. Coach, Seat, Cancellation, Refund intentionally excluded. | No action; revisit if scope changes. |
| Duplication | Passenger folded into User; Ticket and RouteStop are value objects. | No duplication found. |
| Relationships | Payment is modelled 1:1 with Booking [A]. If retries on the same booking are required, this changes. | Validate assumption before implementation. |
| Unclear responsibility | Hold expiry needs a trigger in a serverless deployment; the domain rule is clear, the mechanism is not. | Architecture stage, not domain stage — flag as constraint. |
| Business rule conflict | SRS FR-018 says "route distance" but DM-02 prices origin-to-destination segments. | SRS FR-018 should be amended to reflect DM-02; approval recommended. |
| Double booking | Atomic increment of `heldCount` plus authoritative availability. | Covered by FR-015; must be tested with concurrent requests. |
| Payment consistency | Replay, invalid signature and IPN-after-expiry are risks. | Idempotency and "no confirmation after expiry" rules defined; reconciliation policy still open. |
| Scope creep | No cancellation/refund/waitlist/PNR entities were introduced. | Maintained. |

### Review summary
The model is consistent with the approved MVP. The only documentation conflict is the wording of SRS FR-018; the only unresolved business inputs are those already logged as open (booking reference format, overnight journeys, payment reconciliation, Operator permissions).

## Decision log

| ID | Topic | Decision | Status |
|---|---|---|---|
| DM-01 | Proposed entity set and relationships | 11 entities; value objects and exclusions as documented in Sections 1–2 | Approved 2026-11-29 |
| DM-02 | Fare distance basis | Sum of segments between selected origin and destination | Approved 2026-11-29 |
