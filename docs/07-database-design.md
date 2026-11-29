# Database Design — Railway Ticket Booking System

**Status:** Complete — awaiting approval · **Started:** 2026-11-29

Designed for the approved MongoDB Atlas selection. Based on the approved Project Overview, SRS, Domain Model, Business Rules and System Architecture. No cancellation, refund or rescheduling data is defined.

**Status key:** [C] Confirmed from approved documentation · [A] Assumption derived by analysis · [O] Open question.

## Sections

## 1. Collections and Schemas

Schema examples are JSON-like design sketches, not implementation code. `ObjectId` is used as the illustrative internal identifier; business keys such as `stationCode`, `trainNumber` and `bookingReference` are the stable external keys.

### 1.1 `users` [C]

Responsibility: identity, role and passenger profile. Better Auth owns session/account/verification records; those provider collections are outside this design.

```jsonc
{
  userId: ObjectId,
  email: "passenger@example.com",          // required, unique, lowercased
  passwordHash: "...",                     // required, Better Auth-managed
  role: "passenger",                       // required: passenger|operator|admin
  passengerName: "Example Passenger",      // required for passenger profile
  phone: "+8801XXXXXXXXX",                 // required for passenger profile
  createdAt: ISODate,
  updatedAt: ISODate
}
```

Validation: unique `email`; `role` enum and server-controlled; passenger fields required when `role === "passenger"` [A]. Account creation, reset and verification remain open (FR-005, FR-006).

### 1.2 `stations` [C]

```jsonc
{
  stationCode: "DHA",                      // required, unique, uppercase
  name: "Dhaka",                           // required
  active: true,                            // default true
  createdAt: ISODate,
  updatedAt: ISODate
}
```

### 1.3 `routes` [C]

```jsonc
{
  routeId: ObjectId,
  name: "Dhaka–Chittagong",                // optional display name
  stops: [                                 // embedded, ordered, >=2
    { stationCode: "DHA", sequence: 1, distanceFromPreviousKm: 0 },
    { stationCode: "CTG", sequence: 2, distanceFromPreviousKm: 240 }
  ],
  totalDistanceKm: 240,                    // derived sum of segments
  createdAt: ISODate,
  updatedAt: ISODate
}
```

**Embed vs reference:** `stops` are embedded because they have no independent lifecycle and are always read with the route; each stop references `stations.stationCode`, a stable business key. Validation: ≥2 stops, unique/contiguous sequences, non-negative distances, first distance = 0, referenced stations active (application rule).

### 1.4 `trains` [C]

```jsonc
{
  trainNumber: "R-101",                    // required, unique
  name: "Express 101",                     // required
  active: true,                            // default true
  createdAt: ISODate,
  updatedAt: ISODate
}
```

### 1.5 `scheduleTemplates` [C]

```jsonc
{
  scheduleTemplateId: ObjectId,
  trainNumber: "R-101",                    // ref trains.trainNumber
  routeId: ObjectId,                       // ref routes.routeId
  departureTime: "08:30",                  // Asia/Dhaka, HH:mm
  arrivalTime: "13:00",                    // optional [A]
  capacityPerJourney: 120,                 // int > 0
  classCode: "STANDARD",                   // ref travelClasses.classCode
  active: true,                            // default true
  createdAt: ISODate,
  updatedAt: ISODate
}
```

Referenced, not embedded: trains, routes and classes have independent admin lifecycles. Proposed uniqueness on `(trainNumber, routeId, departureTime)` prevents duplicate recurring patterns [A].

### 1.6 `journeys` [C]

```jsonc
{
  journeyId: ObjectId,
  templateId: ObjectId,                    // ref scheduleTemplates
  routeId: ObjectId,                       // denormalised for search
  trainNumber: "R-101",                    // denormalised for search
  journeyDate: "2026-12-01",               // Asia/Dhaka date
  departureAt: ISODate,
  arrivalAt: ISODate,                      // optional until overnight rule is set
  capacity: 120,                           // copied from template at generation
  confirmedCount: 0,                       // authoritative
  heldCount: 0,                            // authoritative
  classCode: "STANDARD",
  createdAt: ISODate
}
```

Unique natural key: `(templateId, journeyDate)`. `availableSeats = capacity − confirmedCount − heldCount` is derived and **never stored**. Denormalised `routeId` and `trainNumber` avoid a template lookup during search; they are snapshots of the template at generation. Counts must satisfy `0 <= confirmedCount + heldCount <= capacity`.

### 1.7 `travelClasses` [C]

```jsonc
{
  classCode: "STANDARD",                   // required, unique
  name: "Standard",                        // required
  multiplier: 1,                           // default 1, > 0
  active: true,                            // exactly one active in MVP
  createdAt: ISODate
}
```

A partial unique index on `active: true` enforces the single-active-class rule.

### 1.8 `fareConfigurations` [C]

```jsonc
{
  fareConfigId: ObjectId,
  currency: "BDT",
  serviceCharge: 20,                       // >= 0
  slabs: [                                 // embedded, >=1
    { minDistanceKm: 0, maxDistanceKm: 100, fareAmount: 120 },
    { minDistanceKm: 101, maxDistanceKm: 200, fareAmount: 220 }
  ],
  active: true,
  updatedAt: ISODate
}
```

Slabs are embedded because they are bounded and only meaningful inside one configuration. One active configuration is assumed [A]; history is represented by `auditLogs` plus immutable fare snapshots on bookings.

### 1.9 `bookings` [C]

```jsonc
{
  bookingReference: "BK-XXXXXXX",           // required, globally unique; format [O]
  ownerUserId: ObjectId,                    // ref users.userId
  journeyId: ObjectId,                      // ref journeys.journeyId
  status: "pending_payment",                // pending_payment|confirmed|payment_failed|expired
  originStationCode: "DHA",
  destinationStationCode: "CTG",
  distanceKm: 240,                          // sum of selected route segments
  passengerSnapshot: { name: "...", phone: "...", email: "..." },
  fareSnapshot: {
    distanceKm: 240, slabFare: 220, serviceCharge: 20,
    multiplier: 1, totalFare: 240, configuredAt: ISODate
  },
  bookedAt: ISODate,
  holdExpiresAt: ISODate,                   // bookedAt + 10 minutes
  holdReleased: false,                      // guards against double release
  paymentId: ObjectId,                      // optional ref payments.paymentId
  ticket: {                                 // optional; created only after confirmation
    reference: "BK-XXXXXXX",
    trainNumber: "R-101",
    routeSummary: "Dhaka → Chittagong",
    journeyDate: "2026-12-01",
    departureAt: ISODate,
    arrivalAt: ISODate,
    passenger: { name: "...", phone: "..." },
    fare: 240
  },
  emailDeliveryStatus: "not_issued"         // not_issued|issued|delivered|delivery_failed
}
```

Passenger details and ticket are embedded value objects: no standalone Passenger or Ticket entity exists. Fare snapshot is immutable after creation (FR-022). `holdReleased` is set exactly once when the hold is consumed by confirmation or released by expiry/failure.

### 1.10 `payments` [C]

```jsonc
{
  paymentId: ObjectId,
  bookingReference: "BK-XXXXXXX",           // unique ref bookings.bookingReference
  gatewayTransactionId: "SSL-...",          // required, unique
  amount: 240,
  currency: "BDT",
  status: "initiated",                      // initiated|verified|failed|abandoned
  initiatedAt: ISODate,
  verifiedAt: ISODate,                      // optional
  failureReason: "invalid_signature",        // optional
  validation: {
    hashVerified: false,
    ipnReceived: false,
    returnUrlValidated: false,
    validatedAt: ISODate                     // optional
  },
  processedCallbacks: [ "callback-id-1" ],   // bounded, embedded
  bookingApplied: false,                     // true only if booking transition succeeded
  createdAt: ISODate,
  updatedAt: ISODate
}
```

No card data is stored. Unique `gatewayTransactionId` and embedded `processedCallbacks` provide idempotency; `bookingApplied` distinguishes a valid but late IPN from one that actually confirmed a booking.

### 1.11 `auditLogs` [C]

```jsonc
{
  auditLogId: ObjectId,
  actorUserId: ObjectId,                    // optional; ref users.userId
  actorRole: "passenger",                   // passenger|operator|admin|system
  action: "booking.created",                // enum of material actions
  entityType: "booking",
  entityId: "BK-XXXXXXX",
  occurredAt: ISODate,                      // Asia/Dhaka
  before: { status: "pending_payment" },     // optional
  after: { status: "confirmed" }             // optional
}
```

Append-only: the application has no update/delete path; database permissions should enforce insert-only where possible [R]. PII is excluded from `before`/`after` values.

### Embedding vs referencing summary

| Embedded | Referenced |
|---|---|
| `RouteStop`, `FareSlab`, `FareSnapshot`, `PassengerSnapshot`, `Ticket`, `validation`, `processedCallbacks` | `User`, `Station`, `Train`, `Route`, `ScheduleTemplate`, `Journey`, `TravelClass`, `Booking`, `Payment` |

Small immutable snapshots are also denormalised into `journeys` and `bookings` for query speed and historical accuracy; the referenced document remains the source of truth for live data.
## 2. Relationships and Indexes

### 2.1 Relationship diagram

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : "owns"
    STATIONS ||--o{ ROUTES : "used in stops"
    ROUTES ||--o{ SCHEDULE_TEMPLATES : "defines path"
    TRAINS ||--o{ SCHEDULE_TEMPLATES : "operates"
    SCHEDULE_TEMPLATES ||--o{ JOURNEYS : "generates for date"
    TRAVEL_CLASSES ||--o{ JOURNEYS : "capacity context"
    JOURNEYS ||--o{ BOOKINGS : "capacity consumed by"
    BOOKINGS ||--o| PAYMENTS : "settled by"
    USERS ||--o{ AUDIT_LOGS : "actor"
```

| Relationship | Cardinality | Implementation |
|---|---|---|
| User → Booking | 1 : 0..* | `bookings.ownerUserId` references `users.userId` |
| Station ↔ Route | 1 : 0..* each side | `routes.stops[].stationCode` references `stations.stationCode` |
| Train → ScheduleTemplate | 1 : 0..* | `scheduleTemplates.trainNumber` |
| Route → ScheduleTemplate | 1 : 0..* | `scheduleTemplates.routeId` |
| ScheduleTemplate → Journey | 1 : 0..* | `journeys.templateId`; one doc per date |
| TravelClass → Journey | 1 : 0..* | `journeys.classCode` |
| Journey → Booking | 1 : 0..* bounded by capacity | `bookings.journeyId` |
| Booking → Payment | 1 : 0..1 [A] | `payments.bookingReference` unique |
| User → AuditLog | 1 : 0..* | `auditLogs.actorUserId` |

`RouteStop`, `FareSlab`, `FareSnapshot`, `PassengerSnapshot` and `Ticket` are embedded value objects and are not independent collection relationships.

### 2.2 Indexes

| Collection | Index | Type | Reason |
|---|---|---|---|
| `users` | `{ email: 1 }` | Unique | Login identity and FR-002 uniqueness |
| `stations` | `{ stationCode: 1 }` | Unique | Stable reference key and admin lookup |
| `stations` | `{ active: 1, name: 1 }` | Compound | Public station list filtered to active stations |
| `routes` | `{ routeId: 1 }` | Unique | Business key for references |
| `routes` | `{ "stops.stationCode": 1 }` | Multikey | Find candidate routes containing an origin/destination |
| `trains` | `{ trainNumber: 1 }` | Unique | Stable reference key |
| `trains` | `{ active: 1 }` | Query | Active train lists |
| `scheduleTemplates` | `{ trainNumber: 1, routeId: 1, departureTime: 1 }` | Unique [A] | Prevent duplicate daily patterns |
| `scheduleTemplates` | `{ routeId: 1, active: 1 }` | Compound | Resolve active templates for a route during search |
| `journeys` | `{ templateId: 1, journeyDate: 1 }` | Unique | Natural key: one journey per template per date |
| `journeys` | `{ journeyDate: 1, routeId: 1 }` | Compound | Search journeys by date and candidate route |
| `journeys` | `{ journeyDate: 1, trainNumber: 1 }` | Compound | Search/filter by date and train |
| `journeys` | `{ journeyDate: 1, departureAt: 1 }` | Compound | Present ordered results and time-range queries |
| `travelClasses` | `{ classCode: 1 }` | Unique | Stable class key |
| `travelClasses` | `{ active: 1 }` | Partial unique | Enforce exactly one active class in MVP |
| `fareConfigurations` | `{ active: 1 }` | Partial unique | Enforce one active pricing configuration [A] |
| `bookings` | `{ bookingReference: 1 }` | Unique | FR-029 global uniqueness |
| `bookings` | `{ ownerUserId: 1, bookedAt: -1 }` | Compound | Passenger history (FR-032) |
| `bookings` | `{ journeyId: 1, status: 1 }` | Compound | Admin/read-only journey booking list |
| `bookings` | `{ status: 1, holdExpiresAt: 1 }` | Compound | Expiry scan for `pending_payment` holds |
| `payments` | `{ gatewayTransactionId: 1 }` | Unique | Idempotent callback/replay detection |
| `payments` | `{ bookingReference: 1 }` | Unique | Enforce one payment per booking [A] |
| `payments` | `{ status: 1, createdAt: -1 }` | Compound | Payment operations view and failure review |
| `auditLogs` | `{ occurredAt: -1 }` | Query | Chronological audit retrieval |
| `auditLogs` | `{ entityType: 1, entityId: 1 }` | Compound | Trace one entity's history |
| `auditLogs` | `{ actorUserId: 1 }` | Query | Actor-based audit lookup |

The multikey `stops.stationCode` index finds candidate routes; stop **order** and segment distance are validated from the embedded `stops` array by application logic. Availability is read from the `journeys` document by its natural key — no cached availability index is needed.
## 3. Railway Data Modeling

Trains, routes and schedules remain **distinct concepts**:

| Concept | Collection | Meaning |
|---|---|---|
| Station | `stations` | Physical stop with stable `stationCode` and active flag |
| Route | `routes` | Ordered station sequence with per-segment distances |
| Train | `trains` | Service identity (`trainNumber`, name, active flag) |
| Schedule template | `scheduleTemplates` | Daily recurring pattern: which train, which route, departure time, capacity |
| Dated journey | `journeys` | One generated instance for a specific Asia/Dhaka date |

### 3.1 Ordered routes and route stops

- `routes.stops` is an ordered array of `{ stationCode, sequence, distanceFromPreviousKm }`.
- The first stop has distance `0`; each later stop carries the admin-managed distance from its predecessor (FR-008).
- `totalDistanceKm` is the derived sum, stored for display but not used as the fare basis for a partial journey.
- For a passenger journey between origin O and destination D, the fare distance is the sum of `distanceFromPreviousKm` for stops with `sequence > sequence(O)` and `<= sequence(D)` (DM-02).
- Stop order must be validated from the embedded array; the multikey index only narrows candidate routes.

### 3.2 Travel-date-specific schedules

- Admin defines a `scheduleTemplate`; the system generates one `journeys` document per date in the rolling 30-day window (FR-012, FR-050).
- Uniqueness on `(templateId, journeyDate)` prevents duplicate dated journeys.
- `capacity`, `routeId`, `trainNumber` and `classCode` are copied from the template at generation. Later template edits affect future generated journeys, not already generated ones.
- `departureAt`/`arrivalAt` are stored as absolute timestamps derived from Asia/Dhaka local times (NFR-012). Overnight/arrival-before-departure handling is **open**.

### 3.3 Coaches, travel classes and seats

- There are **no** `coaches` or `seats` collections: the approved model is capacity-only (AS-002, Domain Model).
- `travelClasses` holds the multiplier; exactly one class is active in the MVP with multiplier `1` (FR-020).
- A `Journey` carries one capacity counter set for that active class. Introducing multiple active classes would require per-class counters and is a scope change.

### 3.4 Passenger journeys between two stations

- A passenger selects origin and destination stops from a route; this selection is stored on the `bookings` document as `originStationCode`, `destinationStationCode` and `distanceKm`.
- The selected stops are **not** stored on `journeys`, because one journey is shared by many passengers with different boarding/alighting points.
- The generated ticket in `bookings.ticket` holds the human-readable route summary for that specific selection.
## 4. Seat Allocation and Booking

### 4.1 Date-specific availability

`journeys` is the single source of truth for inventory:

```text
availableSeats = capacity - confirmedCount - heldCount
```

It is computed on read from the journey document and never cached (FR-013, NFR-002). `confirmedCount` counts verified-payment bookings; `heldCount` counts active `pending_payment` bookings. Admin capacity edits must not set `capacity` below `confirmedCount + heldCount`.

### 4.2 Journey-segment allocation and overlapping journeys

FR-017 assumes capacity is **per train per journey date**, not per route segment. Therefore:

- A booking from A→C and another from B→D on the same journey each consume **one** whole-journey capacity unit.
- There is no per-segment counter, so a seat is never re-sold for an overlapping segment; this is conservative but directly prevents double allocation.
- The origin/destination pair affects fare and the ticket summary, not the inventory counter.
- Moving to true segment reuse would require a new allocation model and is a scope change, not a schema tweak.

### 4.3 Temporary holds and expiration

A booking starts with `status: "pending_payment"`, `holdExpiresAt = bookedAt + 10 minutes` and `holdReleased: false` (FR-016).

Expiry handling [R], regardless of trigger mechanism:

1. Conditionally move the booking `pending_payment → expired` only when `holdExpiresAt <= now` **and** `holdReleased === false`; set `holdReleased = true`.
2. If that transition matched, decrement `journeys.heldCount` with a guard that the count is still positive.
3. Append an audit log for `hold.expired`.

The `holdReleased` flag makes repeated expiry attempts harmless. The triggering mechanism (scheduled function vs lazy check on read) remains an architecture open item, but the data-level transition is identical.

### 4.4 Concurrent booking prevention

Booking creation should run as one multi-document MongoDB Atlas transaction:

1. Validate journey date within the 30-day window, origin ≠ destination, active route/train/station references and fare configuration.
2. Perform a **conditional atomic update** on the journey document: match the `journeyId` and `confirmedCount + heldCount < capacity`, then increment `heldCount` by one. If no document matches, the journey is sold out.
3. Insert the `bookings` document with a server-generated unique `bookingReference`, snapshots, `pending_payment` status and hold deadline.
4. Append the `booking.created` audit record.
5. Commit; any failure aborts the transaction so the hold is never left without a booking.

Because the capacity predicate and increment are evaluated atomically on one document, with one seat left exactly one concurrent request can succeed (FR-015). No separate `SeatReservation` collection is introduced (Domain Model exclusion).

### 4.5 Confirmation, failure and hold consumption

**Verified payment:** after server-side IPN and return validation, one transaction:

- sets the `payments` document to `verified` with validation results;
- conditionally moves `bookings.status` from `pending_payment` to `confirmed` only while `holdReleased === false` and `holdExpiresAt > now`; sets `holdReleased = true` and embedded `ticket`;
- increments `journeys.confirmedCount` and decrements `journeys.heldCount`;
- appends `payment.verified` and `ticket.issued` audit records.

**Late or invalid payment:** a valid IPN arriving after expiry is recorded on the payment with `bookingApplied: false` and audited; it must not confirm the booking or change counters (Domain Model §5.2). Invalid signature or failed transaction sets `payment_failed` and follows the hold-release path; reconciliation policy for a never-arriving IPN remains open (FR-038).

### 4.6 Why double booking is prevented

| Risk | Data-level defence |
|---|---|
| Two requests take the last seat | Conditional atomic increment on the single journey document inside a transaction |
| Stale client availability | Counters are server-owned and never cached |
| Hold released twice | `holdReleased` guard plus conditional status transition |
| Seat consumed after expiry | `holdExpiresAt > now` guard on the confirmation transition |
| Duplicate confirmation | Unique `gatewayTransactionId`, `processedCallbacks`, `bookingApplied` and guarded booking transition |
| Overlapping segments double-sold | One journey-wide counter; no per-segment reuse in MVP |

Trade-off: per-journey capacity is simpler and safer for this MVP, but slightly under-utilises a train when passengers board/alight at different stops. Correctness is prioritised over that optimisation.
## 5. Payment Data

### 5.1 Payment attempt and transaction reference

A `payments` document is created when checkout is initiated for a `pending_payment` booking. It stores the internal `paymentId`, the unique `gatewayTransactionId`, `amount`, `currency`, `bookingReference` and `status: "initiated"`.

One payment per booking is assumed [A]; a retry creates a new booking rather than reusing the old one. Unique indexes on `gatewayTransactionId` and `bookingReference` enforce this.

### 5.2 SSLCOMMERZ validation results

The `validation` sub-document records only the server-side verification outcome:

| Field | Meaning |
|---|---|
| `hashVerified` | Gateway hash/signature check passed |
| `ipnReceived` | Server-side IPN was received |
| `returnUrlValidated` | Browser return was validated but is **never** sufficient alone |
| `validatedAt` | When verification completed |

No card data, full callback payloads or unnecessary PII are stored (FR-034, NFR-004). Failed validation stores a short `failureReason`.

### 5.3 Statuses and booking relationship

```text
initiated ── valid IPN + return ──> verified ──> booking confirmed (if still held)
initiated ── invalid/failed ──────> failed ────> hold released
initiated ── no callback by expiry -> abandoned -> hold released
```

A verified IPN for an already-expired booking is stored as `verified` with `bookingApplied: false` and audited; it does **not** confirm the booking (Domain Model §5.2). `payments.bookingReference` provides the 1:0..1 relationship to `bookings` [A].

### 5.4 Duplicate callbacks and idempotency

- Unique `gatewayTransactionId` prevents a second payment document for the same gateway transaction.
- `processedCallbacks` records callback identifiers already handled for that payment.
- Booking confirmation is a guarded transition (`pending_payment` only, `holdReleased === false`, `holdExpiresAt > now`), so a replay cannot confirm twice or emit a second e-ticket.
- `emailDeliveryStatus` on the booking further guards one confirmation/e-ticket email per confirmed booking (FR-040).

### 5.5 Failure and recovery

| Scenario | Stored outcome | Recovery |
|---|---|---|
| Invalid signature or failed transaction | `status: failed`, `failureReason`, booking `payment_failed` | Hold released; passenger starts a new booking |
| No callback before hold expiry | `status: abandoned`, booking `expired` | Hold released; new booking required |
| Valid but late IPN | `status: verified`, `bookingApplied: false`, audit | No booking change; reconciliation policy open |
| Email delivery failure | booking remains `confirmed`, `emailDeliveryStatus: delivery_failed` | Logged; retry policy open |

No cancellation, refund or rescheduling fields or states are introduced (FR-033, BR-009).
## 6. Data Integrity and Access Patterns

### 6.1 Validation

| Layer | Rules |
|---|---|
| Database validation | Required fields and BSON types, enum values for `role`, `status`, `action`, `classCode`, non-negative counts/amounts/distance, minimum route stops, first segment distance = 0 |
| Unique indexes | `users.email`, `stations.stationCode`, `trains.trainNumber`, `routes.routeId`, `journeys.(templateId, journeyDate)`, `bookings.bookingReference`, `payments.gatewayTransactionId`, `payments.bookingReference`, single active `travelClass` and `fareConfiguration` |
| Application transaction rules | Seat capacity predicate, hold deadline guards, `holdReleased` transitions, one active class, admin capacity floor, cross-document reference existence |
| Referential checks | `stationCode`, `trainNumber`, `routeId`, `userId`, `journeyId`, `classCode` existence/active state validated before writes; MongoDB does not enforce foreign keys |

### 6.2 Atomicity and transaction requirements

| Operation | Scope |
|---|---|
| Station/train/travelClass CRUD | Single document + audit insert |
| Route CRUD | Single document (embedded stops) + audit insert |
| ScheduleTemplate CRUD | Single document + audit insert |
| FareConfiguration update | Single document + audit insert |
| Journey generation / capacity edit | Single `journeys` document + audit insert; capacity edit guarded by `confirmedCount + heldCount` |
| Booking creation | Multi-document transaction: conditional journey counter increment + booking insert + audit insert |
| Hold expiry / payment failure | Transaction: guarded booking transition + `heldCount` decrement + audit insert |
| Payment verification | Transaction: payment update + guarded booking confirmation + counter swap + ticket/audit inserts |
| Email status update | Single booking field update + audit insert; never changes booking status |

Multi-document transactions are appropriate here because correctness outranks the small overhead at the approved moderate scale (NFR-001, NFR-003). Catalog operations remain simple single-document writes.

### 6.3 Critical queries and supporting indexes

| Query | Path | Supporting index |
|---|---|---|
| Public search by origin/destination/date | Find candidate routes → active templates → journeys on date | `routes.stops.stationCode`, `scheduleTemplates.(routeId, active)`, `journeys.(journeyDate, routeId)` |
| Show remaining seats | Read one journey by natural key and compute counter difference | `journeys.(templateId, journeyDate)` unique |
| Fare display | Read active fare config; sum selected embedded route segments | `fareConfigurations.active` partial unique; `routes.routeId` |
| Passenger history | Bookings by owner, newest first | `bookings.(ownerUserId, bookedAt:-1)` |
| Ticket lookup by reference with ownership check | Exact reference lookup | `bookings.bookingReference` unique |
| Expiry scan | `pending_payment` bookings with `holdExpiresAt <= now` | `bookings.(status, holdExpiresAt)` |
| Payment callback replay | Exact gateway transaction lookup | `payments.gatewayTransactionId` unique |
| Admin booking list | Bookings by journey or status | `bookings.(journeyId, status)` |
| Audit trace | By entity or actor and time | `auditLogs.(entityType, entityId)`, `auditLogs.occurredAt` |

Catalog data may be cached; journey counters and booking/payment state are never cached (NFR-002).

### 6.4 Consistency, recovery and retention

- Denormalised snapshots on `journeys` and `bookings` are **historical**: later template or fare changes do not rewrite them.
- A failed transaction leaves no partial hold or booking; a failed hold release is retried by the same guarded transition.
- A duplicate callback returns the existing payment/booking state without new side effects.
- Email failure is logged on the booking and in audit; it never reverses a confirmed booking.
- Audit records are append-only and excluded from application update/delete paths; exact audit visibility and retention are open (FR-045).
- Booking/PII retention is undefined beyond "only as long as needed" (NFR-010); no automatic deletion policy is invented.
- No cancellation, refund, waitlist or quota data is retained because those capabilities are excluded.
## 7. Design Review

| Area | Finding | Recommendation / status |
|---|---|---|
| Missing data | Booking reference format, overnight arrival rules, IPN reconciliation, email retry, retention/backup, rate limiting and Operator permissions remain open in the SRS. | No data invented; resolve before implementation. |
| Better Auth alignment | Domain `users` fields must align with the provider's user collection conventions. | Treat as an integration detail; do not duplicate identity records. |
| Relationship efficiency | `journeys` references templates but denormalises `routeId`/`trainNumber`; `bookings` snapshots ticket/fare data. | Intentional for search speed and historical accuracy; snapshots are immutable. |
| Route stop queries | Multikey index finds candidate routes but cannot prove stop order. | Validate order from embedded `stops` in application logic. |
| Race conditions | Last-seat concurrency, double hold release and late confirmation are the critical risks. | Conditional atomic counter update, `holdReleased` guard and `holdExpiresAt > now` guard address them; concurrency test required. |
| Consistency risk | Admin capacity edit could drop below occupied seats. | Enforce `capacity >= confirmedCount + heldCount` before write. |
| Fare history | Active fare config changes could make old tickets ambiguous. | `fareSnapshot` on booking plus audit before/after is sufficient for MVP. |
| Payment replay | `processedCallbacks` is embedded and bounded. | Acceptable for sandbox MVP; move to a separate collection only if callback volume becomes unbounded. |
| Performance | Journey generation creates one document per active template per day within 30 days. | Manageable at approved moderate scale; indexes above cover key reads. |
| Transaction overhead | Booking and payment use multi-document transactions. | Accepted trade-off for correctness over premature optimisation. |
| PII duplication | Passenger snapshot duplicates name/phone/email from `users`. | Required for ticket accuracy; retention policy still open. |
| Scope integrity | No Coach, Seat, SeatReservation, Cancellation, Refund, RAC, quota or PNR collections. | Maintained. |

### Review summary

The design covers all 11 approved domain entities with one collection each, keeps value objects embedded, and places all correctness guarantees on authoritative server-owned counters and guarded state transitions. The main unresolved inputs are business decisions already open in the SRS, not database-structure gaps.

## Decision log

| ID | Topic | Decision | Status |
|---|---|---|---|
| DB-01 | Collections, relationships and seat-allocation strategy | 11 domain collections; embedded value objects; per-journey counters; transactional guarded transitions | Approved 2026-11-29 |
| DB-02 | Deferred schema decisions | Booking reference format, overnight journeys, IPN reconciliation, email retry, retention, audit visibility, Better Auth collection alignment | Open |
