# API Contracts — Railway Ticket Booking System

**Status:** Complete — awaiting approval · **Started:** 2026-11-29

Based on the approved Project Overview, SRS, Domain Model, System Architecture, Database Design and UX/User Journeys. No cancellation, refund, rescheduling, Coach, seat-map or interactive seat-selection endpoints are defined.

**Status key:** [C] Confirmed from approved documentation · [A] Assumption derived by analysis · [O] Open question.

## 1. API Structure

### 1.1 Conventions [C/R]

| Item | Decision |
|---|---|
| Base path | `/api/v1` on the server deployable. Public origin/session strategy is still open (SA-04). |
| Versioning | URL-path versioning only. No unversioned duplicate routes. |
| Format | JSON request/response bodies; `Content-Type: application/json`. |
| Methods | `GET` read, `POST` create/action, `PATCH` partial update. No `DELETE` endpoints in MVP; deactivation uses `PATCH active=false`. |
| Auth | Better Auth server-managed session cookie; browser sends credentials. |
| Roles | `passenger`, `operator` (TBD), `admin`. Public endpoints need no session. |
| Ownership | Passenger resources are checked against `ownerUserId`; admin may read any booking. |

### 1.2 Response envelopes [R]

Success:

```json
{
  "success": true,
  "data": { "bookingReference": "BK-0001234" },
  "meta": { "requestId": "req-9f3a1" },
  "requestId": "req-9f3a1"
}
```

Error:

```json
{
  "success": false,
  "error": {
    "code": "SEAT_UNAVAILABLE",
    "message": "No seats are available on this journey.",
    "details": { "journeyId": "..." },
    "requestId": "req-9f3a1"
  }
}
```

### 1.3 Standard error codes [R]

| HTTP | Code | Meaning |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Malformed or rule-breaking input |
| 401 | `UNAUTHENTICATED` | Missing/invalid session |
| 401 | `INVALID_SIGNATURE` | Gateway hash/signature verification failed |
| 403 | `FORBIDDEN` | Role not permitted |
| 403 | `NOT_OWNER` | Resource belongs to another passenger |
| 404 | `NOT_FOUND` | Resource does not exist |
| 409 | `SEAT_UNAVAILABLE` | Capacity exhausted before hold |
| 409 | `HOLD_EXPIRED` | 10-minute hold no longer active |
| 409 | `INVALID_STATE` | Operation not valid for current status |
| 409 | `DUPLICATE_PAYMENT` | Repeated checkout for the same booking |
| 429 | `RATE_LIMITED` | Too many requests (policy open) |
| 500 | `INTERNAL_ERROR` | Unexpected server failure |

Field-level validation errors add `details.fields` with field names and messages.

## 2. Endpoint Specifications

Examples show the `data` field of the success envelope unless stated. All error bodies use the standard error envelope from Section 1.2.

### 2.1 Public catalog endpoints

#### `GET /api/v1/stations`
- **Purpose:** List stations for public browsing and admin selection.
- **Auth:** Public. `includeInactive=true` is permitted only for `admin` [R].
- **Query:** `includeInactive` boolean, default `false`.
- **Validation:** Boolean query parsing.
- **Success 200:**
```json
{ "items": [{ "stationCode": "DHA", "name": "Dhaka", "active": true }] }
```
- **Errors:** 400 `VALIDATION_ERROR`; 403 `FORBIDDEN` if non-admin requests inactive records.
- **Rules:** FR-007, FR-001.

#### `GET /api/v1/trains`
- **Purpose:** List trains for browsing/search filters.
- **Auth:** Public; `includeInactive=true` admin-only.
- **Query:** `includeInactive` boolean, default `false`.
- **Success 200:**
```json
{ "items": [{ "trainNumber": "R-101", "name": "Express 101", "active": true }] }
```
- **Errors:** 400, 403 as above.
- **Rules:** FR-009.

#### `GET /api/v1/routes`
- **Purpose:** List route summaries.
- **Auth:** Public.
- **Query:** none.
- **Success 200:**
```json
{ "items": [{ "routeId": "...", "name": "Dhaka–Chittagong", "totalDistanceKm": 240 }] }
```
- **Errors:** 500 `INTERNAL_ERROR`.
- **Rules:** FR-008, FR-001.

#### `GET /api/v1/routes/{routeId}`
- **Purpose:** View one ordered route with segment distances for fare explanation.
- **Auth:** Public.
- **Path:** `routeId` — required route identifier.
- **Success 200:**
```json
{
  "routeId": "...",
  "name": "Dhaka–Chittagong",
  "totalDistanceKm": 240,
  "stops": [
    { "stationCode": "DHA", "sequence": 1, "distanceFromPreviousKm": 0 },
    { "stationCode": "CTG", "sequence": 2, "distanceFromPreviousKm": 240 }
  ]
}
```
- **Errors:** 400 `VALIDATION_ERROR` (bad id); 404 `NOT_FOUND`.
- **Rules:** FR-008, DM-02.

#### `GET /api/v1/travel-classes`
- **Purpose:** Expose the single active class and multiplier used in fare display.
- **Auth:** Public.
- **Query:** none.
- **Success 200:**
```json
{ "items": [{ "classCode": "STANDARD", "name": "Standard", "multiplier": 1 }] }
```
- **Errors:** 500 `INTERNAL_ERROR`.
- **Rules:** FR-020. No admin class CRUD in MVP; no Coach or Seat endpoints exist.

### 2.2 Search, availability and identity

#### `GET /api/v1/search`
- **Purpose:** Public search by origin, destination and journey date; returns trains, times, authoritative remaining seats and fare.
- **Auth:** Public.
- **Query:** `origin` (stationCode, required), `destination` (stationCode, required), `date` (`YYYY-MM-DD`, required, Asia/Dhaka).
- **Validation:** Both codes exist and are active; codes differ; date parses, is not in the past and is within the 30-day window; both stops occur in valid order on a route.
- **Success 200:**
```json
{
  "items": [{
    "journeyId": "...",
    "trainNumber": "R-101",
    "routeId": "...",
    "departureAt": "2026-12-01T08:30:00+06:00",
    "arrivalAt": "2026-12-01T13:00:00+06:00",
    "availableSeats": 7,
    "soldOut": false,
    "fare": { "distanceKm": 240, "totalFare": 240, "currency": "BDT" }
  }]
}
```
- **Errors:** 400 `VALIDATION_ERROR` (FR-011/FR-026/FR-050 violations); 500 `INTERNAL_ERROR`.
- **Rules:** FR-018–FR-025, FR-049, FR-050, DM-02. Availability is computed live from counters, never cached.

#### `GET /api/v1/journeys/{journeyId}`
- **Purpose:** Re-check one journey's authoritative availability before booking.
- **Auth:** Public.
- **Path:** `journeyId` required.
- **Success 200:**
```json
{
  "journeyId": "...",
  "journeyDate": "2026-12-01",
  "trainNumber": "R-101",
  "routeId": "...",
  "capacity": 120,
  "availableSeats": 7,
  "soldOut": false
}
```
- **Errors:** 400 `VALIDATION_ERROR`; 404 `NOT_FOUND`.
- **Rules:** FR-013, NFR-002. This is a detail read, not a duplicate of `/search`.

#### `GET /api/v1/me`
- **Purpose:** Return the authenticated user's identity, role and passenger profile.
- **Auth:** Authenticated; any role.
- **Params:** none.
- **Success 200:**
```json
{
  "userId": "...",
  "email": "passenger@example.com",
  "role": "passenger",
  "passengerName": "Example Passenger",
  "phone": "+8801XXXXXXXXX"
}
```
- **Errors:** 401 `UNAUTHENTICATED`.
- **Rules:** FR-002–FR-004. Role comes from the server session, never the client.
### 2.3 Passenger booking and ticket endpoints

#### `POST /api/v1/bookings`
- **Purpose:** Confirm one seat on a journey, create a 10-minute hold and snapshot the fare.
- **Auth:** Authenticated `passenger` only.
- **Body:**
```json
{
  "journeyId": "...",
  "originStationCode": "DHA",
  "destinationStationCode": "CTG",
  "passenger": { "name": "Example Passenger", "phone": "+8801XXXXXXXXX", "email": "passenger@example.com" }
}
```
- **Validation:** Journey exists and date is within the 30-day window; both station codes are active, differ and occur in valid order on the route; passenger name/phone/email present; one seat only; capacity available.
- **Success 201:**
```json
{
  "bookingReference": "BK-0001234",
  "status": "pending_payment",
  "holdExpiresAt": "2026-11-29T10:10:00+06:00",
  "fareSnapshot": { "distanceKm": 240, "totalFare": 240, "currency": "BDT" },
  "originStationCode": "DHA",
  "destinationStationCode": "CTG"
}
```
- **Errors:** 400 `VALIDATION_ERROR`; 401 `UNAUTHENTICATED`; 403 `FORBIDDEN`; 404 `NOT_FOUND`; 409 `SEAT_UNAVAILABLE`.
- **Rules:** FR-014, FR-015, FR-016, FR-021, FR-022, FR-027–FR-029, DM-02. The hold is created by an atomic conditional counter increment in a transaction. Strict request-level idempotency would require an `Idempotency-Key` field on the booking [R/O]; double-submit is otherwise prevented by client disabling plus the capacity guard.

#### `GET /api/v1/bookings`
- **Purpose:** Passenger booking history.
- **Auth:** Authenticated `passenger` only; results are scoped to the session user.
- **Query:** `status` optional enum, `limit` optional integer, `cursor` optional.
- **Validation:** Enum/status and pagination bounds.
- **Success 200:**
```json
{
  "items": [{
    "bookingReference": "BK-0001234",
    "status": "confirmed",
    "journeyDate": "2026-12-01",
    "totalFare": 240,
    "bookedAt": "2026-11-29T10:00:00+06:00"
  }],
  "nextCursor": null
}
```
- **Errors:** 400, 401, 403.
- **Rules:** FR-032. Admin uses `/api/v1/admin/bookings` instead.

#### `GET /api/v1/bookings/{reference}`
- **Purpose:** View one booking, including hold/payment status, fare snapshot and ticket flag.
- **Auth:** Authenticated `passenger` (owner only) or `admin` (any booking).
- **Path:** `bookingReference` required.
- **Success 200:**
```json
{
  "bookingReference": "BK-0001234",
  "status": "pending_payment",
  "ownerUserId": "...",
  "holdExpiresAt": "2026-11-29T10:10:00+06:00",
  "fareSnapshot": { "distanceKm": 240, "totalFare": 240 },
  "paymentStatus": "initiated",
  "ticketIssued": false
}
```
- **Errors:** 400; 401; 403 `FORBIDDEN`/`NOT_OWNER`; 404 `NOT_FOUND`.
- **Rules:** FR-032, FR-035. Ownership is checked server-side; reference alone is not authority.

#### `GET /api/v1/bookings/{reference}/ticket`
- **Purpose:** Retrieve the e-ticket value object after confirmed payment.
- **Auth:** Authenticated `passenger` (owner only) or `admin`.
- **Path:** `bookingReference` required.
- **Success 200:**
```json
{
  "reference": "BK-0001234",
  "trainNumber": "R-101",
  "routeSummary": "Dhaka → Chittagong",
  "journeyDate": "2026-12-01",
  "departureAt": "2026-12-01T08:30:00+06:00",
  "passenger": { "name": "Example Passenger" },
  "fare": 240
}
```
- **Errors:** 400; 401; 403; 404; 409 `INVALID_STATE` if the booking is not confirmed.
- **Rules:** FR-031, FR-040. Ticket exists only after verified payment; print/PDF remains a browser recommendation only.

### 2.4 Payment endpoints

#### `POST /api/v1/payments`
- **Purpose:** Initiate hosted checkout for a held booking and return redirect information.
- **Auth:** Authenticated passenger who owns the booking.
- **Body:** `{ "bookingReference": "BK-0001234" }`
- **Validation:** Booking exists, belongs to caller, status `pending_payment`, hold not expired.
- **Success 201:**
```json
{
  "paymentId": "...",
  "gatewayTransactionId": "SSL-...",
  "status": "initiated",
  "checkoutUrl": "https://sandbox.example/checkout/..."
}
```
- **Errors:** 400; 401; 403; 404; 409 `HOLD_EXPIRED`, `INVALID_STATE`, `DUPLICATE_PAYMENT`.
- **Rules:** FR-034, FR-037. Idempotent by unique `bookingReference`: a repeat returns the existing initiated payment/checkout rather than creating a second attempt. No card data is collected or stored.

#### `POST /api/v1/payments/ipn`
- **Purpose:** Server-to-server SSLCOMMERZ callback; the only operation that can confirm a booking.
- **Auth:** None; gateway request verified by hash/signature.
- **Body:** Gateway-defined fields, including `gatewayTransactionId`, amount, status and signature fields.
- **Validation:** Signature/hash valid; transaction id and amount match the payment; callback id not already processed.
- **Success 200:**
```json
{ "received": true, "paymentStatus": "verified", "bookingStatus": "confirmed" }
```
- **Errors:** 400 `VALIDATION_ERROR`; 401 `INVALID_SIGNATURE`; 409 duplicate/replayed callback returns the existing stored result.
- **Rules:** FR-035, FR-036, BR-004, BR-005. Confirmation is guarded by `holdExpiresAt > now`; a late valid IPN is recorded with `bookingApplied: false` and audited, never confirmed.

#### `GET /api/v1/payments/return`
- **Purpose:** Browser return status display after hosted checkout.
- **Auth:** Public, but ownership-scoped detail requires a session [R].
- **Query:** Gateway-defined return parameters.
- **Validation:** Parameters parsed server-side; no state change is performed.
- **Success 200:**
```json
{
  "bookingReference": "BK-0001234",
  "paymentStatus": "initiated",
  "bookingStatus": "pending_payment",
  "message": "Awaiting payment verification."
}
```
- **Errors:** 400 `VALIDATION_ERROR`.
- **Rules:** FR-035. Browser return alone is never sufficient to mark payment paid.

### 2.5 Admin management endpoints

All admin endpoints require an authenticated `admin` session; every write appends an audit record (FR-048). Operator access is undefined and not granted here.

#### `POST /api/v1/admin/stations`
- **Body:** `{ "stationCode": "CTG", "name": "Chittagong", "active": true }`
- **Validation:** Unique uppercase code; name required; `active` defaults true.
- **Success 201:** `{ "stationCode": "CTG", "name": "Chittagong", "active": true }`
- **Errors:** 400, 401, 403, 409 duplicate code.
- **Rules:** FR-007.

#### `PATCH /api/v1/admin/stations/{stationCode}`
- **Body:** partial `{ "name": "...", "active": false }`
- **Validation:** station exists; at least one field; active flag boolean.
- **Success 200:** updated station.
- **Errors:** 400, 401, 403, 404.
- **Rules:** FR-007. Deactivation uses PATCH; no DELETE endpoint.

#### `POST /api/v1/admin/trains`
- **Body:** `{ "trainNumber": "R-101", "name": "Express 101", "active": true }`
- **Success 201:** created train.
- **Errors:** 400, 401, 403, 409 duplicate number.
- **Rules:** FR-009.

#### `PATCH /api/v1/admin/trains/{trainNumber}`
- **Body:** partial `{ "name": "...", "active": false }`
- **Success 200:** updated train.
- **Errors:** 400, 401, 403, 404.
- **Rules:** FR-009.

#### `POST /api/v1/admin/routes`
- **Body:**
```json
{
  "name": "Dhaka–Chittagong",
  "stops": [
    { "stationCode": "DHA", "distanceFromPreviousKm": 0 },
    { "stationCode": "CTG", "distanceFromPreviousKm": 240 }
  ]
}
```
- **Validation:** ≥2 stops; active referenced stations; unique/contiguous sequence assigned server-side; non-negative distances; first distance = 0.
- **Success 201:** created route with derived `totalDistanceKm`.
- **Errors:** 400, 401, 403.
- **Rules:** FR-008, FR-011, DM-02.

#### `PATCH /api/v1/admin/routes/{routeId}`
- **Body:** partial route fields or replacement `stops` array.
- **Validation:** same stop rules; existing journey/ticket snapshots are not rewritten.
- **Success 200:** updated route.
- **Errors:** 400, 401, 403, 404.
- **Rules:** FR-008, FR-022.

#### `GET /api/v1/admin/schedules`
- **Purpose:** List recurring schedule templates.
- **Query:** `active` optional boolean.
- **Success 200:** `{ "items": [{ "scheduleTemplateId": "...", "trainNumber": "R-101", "routeId": "...", "departureTime": "08:30", "capacityPerJourney": 120, "active": true }] }`
- **Errors:** 400, 401, 403.
- **Rules:** FR-012.

#### `POST /api/v1/admin/schedules`
- **Body:** `{ "trainNumber": "R-101", "routeId": "...", "departureTime": "08:30", "arrivalTime": "13:00", "capacityPerJourney": 120, "classCode": "STANDARD", "active": true }`
- **Validation:** referenced train/route/class exist; time in Asia/Dhaka format; capacity integer > 0; no duplicate `(trainNumber, routeId, departureTime)`.
- **Success 201:** created template.
- **Errors:** 400, 401, 403, 409 duplicate.
- **Rules:** FR-010, FR-012.

#### `PATCH /api/v1/admin/schedules/{scheduleTemplateId}`
- **Body:** partial template fields, including `active`.
- **Validation:** same as create; changes affect future generated journeys, not existing snapshots.
- **Success 200:** updated template.
- **Errors:** 400, 401, 403, 404.
- **Rules:** FR-012.

#### `GET /api/v1/admin/fare-configuration`
- **Success 200:**
```json
{ "currency": "BDT", "serviceCharge": 20, "slabs": [{ "minDistanceKm": 0, "maxDistanceKm": 100, "fareAmount": 120 }], "updatedAt": "..." }
```
- **Errors:** 401, 403.
- **Rules:** FR-019.

#### `PATCH /api/v1/admin/fare-configuration`
- **Body:** partial `{ "serviceCharge": 25, "slabs": [...] }`
- **Validation:** ≥1 slab; `maxDistanceKm > minDistanceKm`; amounts ≥ 0; no hardcoding.
- **Success 200:** updated active configuration.
- **Errors:** 400, 401, 403.
- **Rules:** FR-019, FR-022. Existing booking fare snapshots are unchanged.

#### `PATCH /api/v1/admin/journeys/{journeyId}/capacity`
- **Body:** `{ "capacity": 150 }`
- **Validation:** integer > 0; must be ≥ `confirmedCount + heldCount`.
- **Success 200:** `{ "journeyId": "...", "capacity": 150, "availableSeats": 30 }`
- **Errors:** 400, 401, 403, 404, 409 capacity below occupied seats.
- **Rules:** FR-049, NFR-003.

#### `GET /api/v1/admin/bookings`
- **Purpose:** Read-only booking list for admin.
- **Query:** `status`, `journeyDate`, `limit`, `cursor`.
- **Success 200:** `{ "items": [{ "bookingReference": "...", "status": "confirmed", "ownerUserId": "..." }] }`
- **Errors:** 400, 401, 403.
- **Rules:** FR-047. No admin booking write endpoints exist.

#### `GET /api/v1/admin/audit-logs` `[O]`
- **Purpose:** Append-only audit trail.
- **Auth:** Admin, subject to FR-045 visibility decision.
- **Query:** `entityType`, `entityId`, `actorUserId`, `from`, `to`, `limit`, `cursor`.
- **Success 200:** `{ "items": [{ "action": "booking.created", "entityId": "BK-0001234", "occurredAt": "..." }] }`
- **Errors:** 400, 401, 403.
- **Rules:** FR-043, FR-044. Endpoint is included only as an open item until FR-045 is resolved.

### 2.6 Better Auth-managed routes (delegated) `[C]`

Sign-up, sign-in, sign-out and session lookup are owned by Better Auth under its configured auth prefix. They are intentionally **not redefined** in `/api/v1` to avoid duplicate endpoints. Exact paths and payloads follow provider configuration [O]. The application-owned identity endpoint is `GET /api/v1/me`.
## ## 3. API Modules

| Module | Endpoints owned | Boundary note |
|---|---|---|
| Identity & Access | `GET /me`; Better Auth-managed sign-up/sign-in/sign-out/session | Auth provider routes are delegated, not redefined under `/api/v1`. |
| Catalog & Scheduling | Public `GET /stations`, `/trains`, `/routes`, `/routes/{routeId}`, `/travel-classes`; admin `POST/PATCH` for stations, trains, routes, schedules | Admin reads reuse public endpoints with `includeInactive=true` where applicable; schedule templates are admin-only. |
| Search, Availability & Pricing | `GET /search`, `GET /journeys/{journeyId}`, admin fare-configuration endpoints | No public fare-quote endpoint: fare is returned by `/search` and snapshotted by `POST /bookings`. |
| Inventory & Reservation | Availability through `/search` and `/journeys/{journeyId}`; hold created inside `POST /bookings` | No separate hold or seat-selection endpoint; no `coaches`/`seats` collections behind the API. |
| Booking & Ticketing | `POST /bookings`, `GET /bookings`, `GET /bookings/{reference}`, `GET /bookings/{reference}/ticket` | One seat per booking; ownership enforced; ticket only after confirmed payment. |
| Payment | `POST /payments`, `POST /payments/ipn`, `GET /payments/return` | Only verified IPN changes state; browser return is read-only. |
| Audit | `GET /admin/audit-logs` `[O]` | Visibility is unresolved (FR-045); writes append records but have no delete/update API. |

**Excluded by approved scope:** Coach endpoints, seat-map/interactive seat selection, cancellation, refund, rescheduling, RAC/waitlist and PNR. Operator-specific endpoints are absent until permissions are defined (D-02).

## ## 4. API Security and Reliability

### 4.1 Authentication and authorization [C/R]

| Endpoint group | Rule |
|---|---|
| Public catalog, search, journey detail, payment return, IPN | No user session; IPN is authenticated by gateway signature instead |
| `/me`, passenger booking/ticket endpoints | Valid Better Auth session; `passenger` role where specified |
| Admin endpoints | Valid session with `admin` role; no Operator access until D-02 is resolved |
| Booking detail/ticket | Passenger only if `ownerUserId` matches session user; `admin` may read any |

Roles and ownership are resolved server-side from the session and database. Client-hidden UI is never an authorization control (FR-004).

### 4.2 Input validation and server verification

- Client validation is UX-only; every endpoint revalidates path/query/body values.
- Server checks: station codes active and ordered on route, date within 30-day window, origin ≠ destination, one seat per booking, fare configuration present, capacity available, enum/status values, pagination bounds.
- Payment callbacks are verified by hash/signature, amount and transaction reference before any state change; browser return is parsed only for display (FR-035).
- No card data is accepted or stored; PII is excluded from error details and logs (NFR-004).

### 4.3 Consistent error handling [R]

All failures use the Section 1.2 envelope with a stable `code`, user-safe `message` and `requestId`. Field errors add `details.fields`. Internal stack traces, database errors and gateway secrets are never returned. The same error code is used across endpoints for the same condition.

### 4.4 Duplicate and idempotent operations [C/R]

| Operation | Protection |
|---|---|
| `POST /bookings` | Atomic capacity guard prevents oversell; strict duplicate-submit protection needs an optional `Idempotency-Key` stored on the booking [R/O] |
| `POST /payments` | Unique `bookingReference` returns the existing initiated checkout instead of creating another |
| `POST /payments/ipn` | Unique `gatewayTransactionId`, `processedCallbacks` and guarded `pending_payment → confirmed` transition; replay returns stored result |
| Ticket/email | Ticket embedded only on confirmation; `emailDeliveryStatus` prevents a second e-ticket email |
| Admin writes | PATCH is idempotent by design when the same target state is submitted |

### 4.5 Rate limiting [O]

NFR-015 leaves the policy undefined. Required targets are identified: search, booking creation, payment initiation, IPN, login/sign-up and admin writes. Thresholds and enforcement mechanism are open; 429 `RATE_LIMITED` is reserved in the error catalogue.

## ## 5. API Flow and Documentation

### 5.1 Critical sequence: search → availability → booking → payment → ticket

```mermaid
sequenceDiagram
    actor C as Client
    participant A as API
    participant D as Database
    participant G as SSLCOMMERZ

    C->>A: GET /search?origin&destination&date
    A->>D: routes + templates + journeys + fare config
    A-->>C: journeyId, times, availableSeats, fare

    C->>A: GET /journeys/{journeyId}
    A->>D: read authoritative counters
    A-->>C: availability

    C->>A: POST /bookings
    A->>D: transaction: conditional heldCount++ + booking insert + audit
    A-->>C: reference, pending_payment, holdExpiresAt

    C->>A: POST /payments
    A->>D: create/reuse payment, return checkout
    A-->>C: checkoutUrl

    C->>G: hosted checkout
    G->>A: POST /payments/ipn
    A->>A: verify signature + idempotency
    A->>D: payment verified, booking confirmed, counters swapped, ticket added
    A-->>G: received

    C->>A: GET /payments/return
    A->>D: read-only status
    A-->>C: confirmed or awaiting verification

    C->>A: GET /bookings/{reference}/ticket
    A-->>C: e-ticket
```

The browser return never changes state. Only the verified IPN triggers confirmation.

### 5.2 Callback guard sequence

```mermaid
sequenceDiagram
    participant G as SSLCOMMERZ
    participant A as POST /payments/ipn
    participant D as Database
    G->>A: callback + signature
    A->>A: verify hash, amount, transaction id
    A->>D: check payment.gatewayTransactionId / processedCallbacks
    alt duplicate callback
        A-->>G: stored result, no side effects
    else first valid callback
        A->>D: guarded booking transition while hold active
        alt hold still active
            A->>D: confirm booking, swap counters, issue ticket/audit
        else hold expired
            A->>D: record verified with bookingApplied=false + audit
        end
        A-->>G: received
    end
```

### 5.3 Endpoint-to-database interaction

| Endpoint group | Database operation |
|---|---|
| `GET /stations`, `/trains`, `/routes`, `/travel-classes` | Simple indexed reads |
| `GET /search` | Multi-read: route candidates → templates → journeys → active fare config; computes fare distance from embedded stops |
| `GET /journeys/{journeyId}` | Single journey read; derives availability from counters |
| `POST /bookings` | Transaction: conditional `heldCount` increment, booking insert, audit insert |
| `GET /bookings*` | Ownership-scoped reads from `bookings` |
| `POST /payments` | Idempotent payment insert/read by `bookingReference` |
| `POST /payments/ipn` | Idempotent payment update + guarded booking confirmation + counter swap + ticket/audit inserts |
| `GET /payments/return` | Read-only payment/booking status |
| `GET /bookings/{reference}/ticket` | Read embedded ticket from confirmed booking |
| Admin writes | Single-document writes plus audit; capacity edit guarded by `confirmedCount + heldCount` |
| `GET /admin/audit-logs` | Append-only audit reads |

Reusable success/error envelopes are defined in Section 1.2; all endpoints use them unchanged.

## ## 6. API Review

| Area | Finding | Recommendation / status |
|---|---|---|
| Completeness | Every approved module has at least one endpoint; no cancellation/refund/rescheduling routes exist. | Maintained. |
| Naming consistency | Nouns are plural, actions are sub-resources (`/bookings/{ref}/ticket`); versioned base path only. | Consistent. |
| Duplicate endpoints | Catalogue reads are shared with admin via `includeInactive`; no separate public fare-quote or hold endpoint. | Avoids unnecessary routes. |
| Permissions | Passenger ownership and admin role checks are server-side; Operator permissions unresolved. | Correct for current scope; D-02 still open. |
| Validation | Client validation is non-authoritative; server validates dates, route order, capacity, status and ownership. | Aligned with FR-011, FR-026–FR-028, FR-032. |
| Business-rule enforcement | One seat per booking, 10-minute hold, live availability, verified-IPN-only confirmation and one email are enforced through guarded transitions. | Aligned with BR-002, BR-004, BR-005. |
| Database consistency | API writes map to the transactional operations in `docs/07-database-design.md`; no endpoint bypasses journey counters. | Consistent. |
| Payment replay | Unique transaction id, processed callbacks and status guards prevent double confirmation. | Sandbox-appropriate; reconciliation policy open (FR-038). |
| Strict booking idempotency | No `Idempotency-Key` field exists in current DB design. | Recommended [R/O]; add before implementation if duplicate submits must be request-idempotent. |
| Audit visibility | `GET /admin/audit-logs` depends on unresolved FR-045. | Endpoint marked `[O]`. |
| Rate limiting | Targets identified, thresholds undefined. | Open (NFR-015). |
| Auth origin | Separate client/server cookie and CORS behaviour unresolved. | Open (SA-04); affects deployment, not contract shape. |

### Review summary

The contract set is complete for the approved MVP, stays consistent with the database design, and keeps all critical correctness rules on the server. The unresolved items are inherited business decisions, not missing endpoint concepts.

## Decision log

| ID | Topic | Decision | Status |
|---|---|---|---|
| API-01 | Modules, endpoint list and critical flow | 29 endpoints across public, passenger, payment and admin groups; Better Auth routes delegated | Approved 2026-11-29 |
| API-02 | Deferred API decisions | Idempotency-Key field, rate-limit thresholds, audit-log visibility, auth origin strategy, IPN reconciliation | Open |
