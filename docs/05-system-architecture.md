# System Architecture — Railway Ticket Booking System

**Status:** Approved · **Started:** 2026-11-29 · **Approved:** 2026-11-29

Based on the approved Project Overview, SRS, Domain Model and UX documentation. This is a **logical architecture**: it defines structure, responsibilities, boundaries and interactions without selecting technologies, frameworks, databases, libraries, service providers, schemas or API contracts.

**Status key:** [C] Confirmed from approved documentation · [R] Architectural recommendation · [A] Assumption · [O] Open question.

## Sections

## 1. System Architecture Overview

| Component | Responsibility |
|---|---|
| **Web Client** | Present search, booking, payment status, ticket and admin screens; capture input; display server-provided state. Owns no business rules. |
| **Application Entry / Request Handling** | Route requests, invoke modules, enforce session/role checks before business logic, return responses. |
| **Identity & Access** | Sessions, role storage, authentication and authorization decisions. |
| **Catalog & Scheduling** | Stations, routes, trains, schedule templates and generation of dated journeys. |
| **Inventory & Reservation** | Authoritative capacity counters, holds, availability and atomic seat reservation. |
| **Pricing** | Distance calculation between selected stops, fare slabs, service charge, fare quoting and snapshots. |
| **Booking** | Orchestrates booking creation, reference generation, status lifecycle, ownership checks and history. |
| **Payment** | Checkout initiation, server-side verification, idempotency and payment status. |
| **Ticketing & Notification** | Ticket generation from confirmed bookings and delivery abstraction for confirmations. |
| **Audit** | Append-only material-action records. |
| **Domain Data Store** | Logical persistence boundary shared by modules; no module accesses another module's data directly. |
| **External Service Adapters** | Outbound boundary for payment and email services; isolates protocol details from business modules. |

```mermaid
flowchart TB
    subgraph Client
        UI[Web Client]
    end
    subgraph Server
        APP[Application Entry / Request Handling]
        AUTH[Identity & Access]
        CAT[Catalog & Scheduling]
        INV[Inventory & Reservation]
        PRC[Pricing]
        BOK[Booking]
        PAY[Payment]
        TKT[Ticketing & Notification]
        AUD[Audit]
        DS[(Domain Data Store)]
    end
    subgraph External
        PGS[Payment Service]
        EMS[Email Service]
    end
    UI --> APP
    APP --> AUTH
    APP --> BOK
    APP --> CAT
    BOK --> INV
    BOK --> PRC
    BOK --> PAY
    BOK --> TKT
    CAT --> DS
    INV --> DS
    PRC --> DS
    BOK --> DS
    PAY --> DS
    TKT --> DS
    AUD --> DS
    PAY --> PGS
    PGS --> PAY
    TKT --> EMS
    BOK --> AUD
    PAY --> AUD
```

**Communication [R]:** the client talks only to the application entry. Modules call each other through explicit internal interfaces. Booking orchestrates a booking request; Inventory and Pricing return decisions; Payment reports confirmation back to Booking; Ticketing acts only after Booking is confirmed. External callbacks arrive through adapters, never directly into business modules.

**Deployment topology [C]:** the system is deployed as **two independent applications** — a client application and a server application — not as a monolith. Both use Next.js and TypeScript (mandatory). The logical modules above remain unchanged; they are concerns inside the server deployable, not separate deployment units. Admin screens remain in the client application, preserving the approved "same web app" scope. The public origin strategy for session cookies and CORS is **open** (SA-04).

## 2. System Boundaries and Modules

| Module | Owns | Depends on | Must not do |
|---|---|---|---|
| Identity & Access [C] | Users, roles, sessions | Data Store | Decide booking or pricing rules |
| Catalog & Scheduling [C] | Stations, routes, trains, templates, journeys | Data Store, Identity (admin role) | Reserve seats or calculate fares |
| Inventory & Reservation [C] | Capacity counters, holds, availability | Data Store | Own booking lifecycle |
| Pricing [C] | Fare config, distance-to-fare calculation | Catalog distances, Data Store | Mutate bookings |
| Booking [C] | Booking state, reference, snapshots, ownership | Inventory, Pricing, Identity, Data Store | Verify payments or send email |
| Payment [C] | Payment state, gateway verification, idempotency | Booking, Data Store, Payment adapter | Change inventory directly |
| Ticketing & Notification [C] | Ticket value object, delivery abstraction | Booking, Data Store, Email adapter | Change booking state |
| Audit [C] | Append-only records | Data Store | Modify records after write |

**Boundary rules [R]:**
- Data is owned by one module; cross-module reads go through that module's interface.
- Availability is authoritative only in Inventory and is never derived from cached search responses.
- Only Payment may move a booking toward confirmed, and only through a Booking state transition it requests.
- All outbound provider communication goes through adapters; provider details never leak into domain modules.
- Operator module access is undefined (D-02) and therefore not represented in the module table.
## 3. Frontend and Backend Responsibilities

### 3.1 Client owns [C/R]
- Rendering pages, forms, step indicators, hold countdown, status messages and ticket view.
- Capturing user input and providing immediate, non-authoritative validation feedback.
- Navigating between public, passenger and admin screens based on server-provided session state.
- Displaying payment status; never deciding that a payment succeeded.

### 3.2 Server owns [C]
- All authoritative validation: station/date rules, route rules, passenger details, availability, fare configuration, capacity changes and admin writes.
- Identity, roles, session validity and authorization for every protected request.
- Atomic inventory reservation, hold expiry, booking state transitions, unique references.
- Payment verification, idempotency and the decision to confirm a booking.
- Ticket generation, email dispatch initiation and audit records.

### 3.3 Data flow [R]
1. Client submits a request to the application entry.
2. Entry establishes identity and checks authorization.
3. Entry invokes the relevant module; modules use their own data-access boundary.
4. Module returns a result or a typed error; entry maps it to a response.
5. For payment, the client is redirected to the external service; the server receives a callback through the payment adapter and updates the booking.
6. For email, the notification module calls the email adapter after booking confirmation.

**Backend validation is mandatory for:** search inputs, booking creation, payment callbacks, role checks, admin CRUD, capacity edits, fare configuration, and any ticket lookup by reference.

## 4. Backend Architecture

Logical layers [R], kept minimal:

| Layer | Responsibility |
|---|---|
| Interface / request handling | Parse requests, establish principal, authorize, route to a module, map results and errors. |
| Application / orchestration | Coordinate use cases — notably Booking orchestrating Inventory, Pricing, Payment and Ticketing. |
| Domain | Entities, rules and state transitions from the approved Domain Model. |
| Data access | Module-scoped persistence operations; no cross-module data access. |
| Integration adapters | Translate external payment and email protocols into internal module calls. |

**Request handling [R]:** Interface → authorization → orchestration → domain rules → data access → response. Domain rules are enforced before any state write. Failures are returned as typed errors without exposing internals.

**Module communication [R]:** synchronous internal calls for a single request; inbound external callbacks through adapters. No general message bus or background worker is introduced at this level. Hold expiry requires a server-side trigger; the specific mechanism is an **open** architectural decision, not a technology choice.

**Avoiding unnecessary complexity [R]:** only the five layers above; no generic abstraction layer beyond module data access; no separate service per module; no asynchronous queue unless the expiry mechanism proves necessary.

## 5. Authentication and Authorization Architecture

- Identity & Access owns sessions and role assignment; the application entry establishes an authenticated principal for each request [C].
- Role-based access control uses the approved roles: Passenger, Operator (permissions TBD), Admin; public browsing is an unauthenticated access mode [C].
- Authorization is enforced **server-side** at the application entry and again inside modules that own sensitive data [R]. Client-side hiding is not authorization [C].
- Operations requiring authorization: booking creation, booking history/lookup, payment status viewing, all admin CRUD, fare configuration, capacity changes, booking list and audit view [C].
- Public operations: browse/search, station/route viewing, registration and sign-in [C].
- Operator permissions remain **open**; no Operator-specific rules are invented.

## 6. Data and External Service Interaction

- Each module accesses only its own logical data area through its data-access boundary; Booking obtains pricing and reservation decisions by calling those modules, not by reading their data directly [R].
- Payment interaction [C]: outbound checkout initiation through the payment adapter; inbound callback verified by the Payment module; browser return used for display only; idempotency applied to repeated callbacks.
- Email interaction [C]: Ticketing calls a provider-agnostic delivery abstraction after confirmation; failures are logged and do not undo a confirmed booking.
- Adapters translate external formats and errors into internal ones; no external protocol details enter domain modules [R].
- Callback and email flows are asynchronous from the user's perspective; the UI shows "awaiting verification" until the server confirms [C].

```mermaid
flowchart LR
    BOK[Booking] --> PAY[Payment]
    PAY --> PA[Payment Adapter]
    PA --> PS[Payment Service]
    PS --> PA
    PA --> PAY
    PAY --> BOK
    BOK --> TKT[Ticketing & Notification]
    TKT --> EA[Email Adapter]
    EA --> ES[Email Service]
```

## 7. Security and Reliability

| Concern | Architecture response | Status |
|---|---|---|
| Data access boundaries | Module-owned data; no direct client access; PII minimized in logs; no card data stored. | [C/R] |
| Input validation | Client feedback for UX; authoritative server validation before any state change. | [C/R] |
| Double-booking | Inventory performs guarded atomic capacity changes; availability derived from authoritative counters; no cached availability. | [C] |
| Booking/payment consistency | Booking state machine guards confirmation; Payment is the only module allowed to request it; no confirmation after hold expiry. | [C/R] |
| Idempotency | Payment callbacks, reference generation and ticket/email creation are once-only per booking. | [C] |
| Error handling | Typed errors, user-safe messages, failure audit records; failed/expired bookings release holds; retry starts a new booking. | [C/R] |
| Logging & monitoring | Append-only audit for material actions; error logging for payment/email failures; no sensitive values in logs. | [C/R] |
| Unresolved | Hold-expiry trigger, missing-IPN reconciliation, rate limiting and audit retention are open. | [O] |

## 8. Architecture Review

| Area | Finding | Recommendation |
|---|---|---|
| Bottleneck | Journey capacity counters are the concurrency hotspot. | Concurrency test the atomic reservation path before adding any caching. |
| Boundary integrity | Booking depends on several modules; none depend back on Booking except via explicit results. | Keep orchestration one-way; avoid callbacks from lower modules into Booking. |
| External reliability | Payment callbacks and email delivery can fail or be delayed. | Idempotency and logged failure paths already defined; reconciliation policy still open. |
| Expiry timing | Server-side expiry mechanism is not decided. | Decide mechanism without adding background infrastructure unless required. |
| Maintainability | Module boundaries align with domain boundaries; layers are few. | Document module interfaces before implementation; keep adapters thin. |
| Scope integrity | No cancellation/refund, seat map, PNR or multi-class modules introduced. | Maintain. |
| Read performance | Catalog reads may be cached; availability must not. | Cache only reference data. |

### Review summary
The architecture is consistent with the approved MVP and keeps complexity moderate. The main risks are concurrency on inventory, payment callback reliability and the undecided expiry trigger — none require new modules or technologies to address.

### Open questions
- Hold-expiry trigger mechanism.
- Missing-IPN reconciliation policy.
- Operator permissions and any Operator-specific module access.
- Rate limiting and audit retention.
- Client/server origin strategy for session cookies and CORS (SA-04).

## 9. Technology and Deployment Assessment

This section records the product owner's mandated technologies and evaluates them for this application. It does **not** introduce new technology choices; all listed items are either confirmed in the approved Overview or explicitly mandated by the product owner.

| Choice | Status | Fit | Strengths | Critique / mitigation |
|---|---|---|---|---|
| Next.js + TypeScript | [C] Mandatory | Strong | One language across both deployables; supports typed data-access layer and server-side logic. | Keep client/server responsibilities separate despite a shared framework. |
| MongoDB Atlas | [C] | Good | Document aggregates map to Journey/Booking; flexible for future classes; managed service. | Atomic reservation needs disciplined conditional updates/transactions; watch serverless connection handling, indexes and schema documentation. |
| Better Auth | [C] | Good | TypeScript-first sessions and roles; less custom security code. | Role must be server-authoritative; cross-origin cookies are a real risk with separate deployments; admin creation, password reset and email verification remain open. |
| shadcn | [C] as component source | Acceptable | Accessible primitives, Tailwind-aligned, customisable. | Copy-in code must be maintained; treat as implementation detail, not a final design system decision (visual styling was deferred in UX stage). |
| Resend | [C] | Good | Simple transactional email API. | Must remain behind the provider-agnostic interface; domain verification and sandbox limits; no retry policy defined; failure must not undo a confirmed booking. |
| Vercel | [C] | Good | Straightforward Next.js deployment and preview environments. | Function timeouts; no long-running worker for hold expiry; two deployables mean duplicated environment/secrets management; observability needs deliberate attention. |

### Separate client and server deployment

- **Decision [C]:** two independent deployments, not a monolith; both use Next.js and TypeScript. Logical domain modules are unchanged — they live inside the server deployable.
- **Benefits:** independent deployment and scaling; a clear client/server contract; admin screens still belong to the single client application.
- **Costs:** CORS with credentials, session-cookie behaviour, shared type definitions across deployments, two pipelines and environments, and harder local debugging. This partly works against the beginner-friendly constraint.
- **Auth-origin risk [O]:** if client and API use unrelated domains, session cookies may not be sent reliably. Same-site subdomains are the recommended strategy, but the product owner deferred this decision (SA-04). It must be resolved before implementation.
- **Shared types [R]:** define one shared source of truth for role, booking and payment types rather than duplicating definitions in the two deployables.

**Verdict [R]:** workable for a semi-production demo. The main risks are inventory atomicity, cross-origin sessions, hold-expiry triggering without a worker, and the added operational complexity of two deployments — none require changing the domain model.

## Decision log

| ID | Topic | Decision | Status |
|---|---|---|---|
| SA-01 | High-level components and module boundaries | Server-side module split with Booking orchestrator; adapters for external services | Approved 2026-11-29 |
| SA-02 | Mandatory technologies | Next.js + TypeScript required for both deployables; MongoDB Atlas, Better Auth, Resend and Vercel retained from the approved Overview; shadcn accepted as a UI component source only | Approved 2026-11-29 |
| SA-03 | Deployment topology | Two independent deployments (client and server), not a monolith; logical domain modules unchanged | Approved 2026-11-29 |
| SA-04 | Client/server origin strategy | Deferred; must be decided before implementation because it affects session cookies and CORS | Open |
