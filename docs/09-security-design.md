# Security Design — Railway Ticket Booking System

**Status:** Complete — awaiting approval · **Started:** 2026-11-29

Based on the approved Project Overview, SRS, Domain Model, System Architecture, Database Design and API Contracts. Uses OWASP guidance and STRIDE where relevant. No application code or configuration changes are included.

**Status key:** [C] Confirmed from approved documentation · [A] Assumption derived by analysis · [O] Open question.

## 1. Security Requirements and Threat Assessment

### 1.1 Sensitive assets [C/R]

| Asset | Why it matters |
|---|---|
| User identity and sessions | Email, password hash, Better Auth sessions and roles control access |
| Passenger PII | Name, phone, email and booking passenger snapshot |
| Booking and payment records | References, statuses, fare snapshots, gateway transaction IDs |
| Journey inventory counters | `capacity`, `confirmedCount`, `heldCount`; direct target for double booking |
| Fare configuration and catalog | Slabs, service charge, routes and distances determine money |
| Audit logs | Append-only evidence of material actions |
| Secrets | Atlas credentials, SSLCOMMERZ store/hash secret, Resend API key |
| Payment callback trust | Server-side signature verification result must not be forgeable |

### 1.2 Attack surfaces [C/R]

Public web client and `/api/v1`; Better Auth routes; public search/journey reads; `POST /bookings`; `POST /payments`; unauthenticated `POST /payments/ipn`; `GET /payments/return`; admin APIs/UI; MongoDB Atlas; Vercel environment variables and logs; external payment/email adapters; separate client/server origin boundary (SA-04 open).

### 1.3 STRIDE threat priorities [R]

| Priority | Threat | STRIDE | OWASP | Mitigation direction |
|---|---|---|---|---|
| P0 | Seat counter/fare tampering causing double booking or wrong price | Tampering | A01, A04, A08 | Server-owned counters, atomic conditional updates, server-computed fare |
| P0 | Forged or replayed IPN confirming an unpaid booking | Spoofing, Tampering | A08 | Hash/signature verification, transaction uniqueness, idempotent transitions |
| P0 | IDOR on booking/ticket by reference | Information disclosure | A01 | Ownership checks on every passenger resource |
| P0 | Role escalation into admin APIs | Elevation | A01 | Server-side RBAC on every protected endpoint |
| P0 | Database credential/secret exposure | Information disclosure | A02, A05 | Secret store, least-privilege DB user, TLS/allowlist |
| P1 | Session hijacking, brute force, credential stuffing | Spoofing | A07 | Secure cookies, HTTPS, rate limiting, Better Auth sessions |
| P1 | PII or secrets in logs/errors | Information disclosure | A09 | Redaction, safe error envelopes, no card data |
| P1 | Hold exhaustion/search abuse/DoS | Denial of service | A04 | Rate limits, bounded request sizes, expiry enforcement |
| P1 | CORS/CSRF misconfiguration across split deployments | Spoofing, Tampering | A01, A05 | Explicit origin allowlist, safe cookie settings |
| P2 | Dependency vulnerabilities and deployment misconfiguration | Tampering, Information disclosure | A05, A06 | Scanning, patching, minimal permissions |

## 2. Authentication and Session Security

### 2.1 Better Auth integration [C]

Registration, login, logout and session lookup are owned by Better Auth. The application must not implement a second password store or duplicate auth routes. The domain `users` record holds the server-assigned role and passenger profile; the exact collection-name alignment with Better Auth is an integration detail [O].

### 2.2 Registration and login [C/R]

- Email must be unique; role is always assigned server-side as `passenger` on registration.
- Client-supplied `role`, `userId` or privilege fields are ignored.
- Password policy, email verification and password reset behaviour are undefined in SRS FR-006 [O].
- Login and sign-up endpoints require rate limiting; account-lockout thresholds are open [O].

### 2.3 Session security [C/R]

| Control | Requirement |
|---|---|
| Transport | HTTPS only |
| Cookie flags | `HttpOnly`, `Secure`; `SameSite` depends on the unresolved client/server origin strategy (SA-04) |
| Expiry | Use Better Auth session expiry; exact idle/absolute durations are open [O] |
| Logout | Invalidate the server session; clear client session state |
| Revalidation | Protected endpoints resolve the principal from the session on every request |
| Sensitive actions | Payment initiation and admin writes re-check session and role |

Cross-origin cookie and CORS behaviour must be decided before deployment; different domains may break reliable session cookies or require explicit `SameSite=None` and credentialed CORS.

## 3. Authorization and Access Control

### 3.1 RBAC [C]

| Resource | Public | Passenger | Admin | Operator |
|---|---|---|---|---|
| Catalog/search/journey detail | Read | Read | Read | TBD |
| `/me` | No | Own | Own/any user context | TBD |
| Booking create/history/ticket | No | Own only | Read-only any | TBD |
| Payment initiation | No | Owning booking only | No | TBD |
| Admin catalog/fare/capacity | No | No | Full approved writes | TBD |
| Audit logs | No | No | Conditional on FR-045 | TBD |

Public browsing is an access mode, not a role. Operator permissions remain undefined and are granted nothing until D-02 is resolved.

### 3.2 Enforcement points [R]

- Application entry checks authentication and role before module logic.
- Booking/payment modules re-check `ownerUserId` against the session principal.
- Database access is only through server modules; no client-side queries.
- Admin writes are audit logged and limited to approved fields (FR-048).
- Least privilege: application DB user gets CRUD on domain collections but no drop/delete-admin rights; audit collection should be insert-only where feasible.

## 4. API Security

### 4.1 Input validation and sanitization [R]

- Validate path, query and body values server-side using explicit schemas; client validation is UX only.
- Reject unexpected MongoDB operator keys (for example keys beginning with `$`) from user input to prevent NoSQL operator injection.
- Use parameterized/document queries; never concatenate user input into query strings.
- Encode output in the client to prevent stored/reflected XSS in names, station display names and error messages.
- Bound body size and pagination values.

### 4.2 Access control and IDOR [C/R]

Booking references are identifiers, not secrets. Every lookup by reference must verify ownership unless the caller is an admin. Cross-user bookings, tickets and payment initiation return `403 NOT_OWNER`. Admin endpoints require an admin session regardless of obfuscation or URL guessing.

### 4.3 Abuse and rate limiting [O/R]

NFR-015 thresholds are undefined. Rate limiting is required for login/sign-up, search, booking creation, payment initiation and IPN. Return `429 RATE_LIMITED`; exact limits are open. Cap concurrent holds indirectly through rate limits and the 10-minute expiry rule.

### 4.4 CORS, CSRF and errors [R]

- CORS uses an explicit allowlist of known client origins; credentials are allowed only where required.
- If cookie-auth requests are cross-site, use CSRF tokens plus `SameSite` cookie strategy; exact strategy depends on SA-04.
- Errors use the standard safe envelope: stable code, user-safe message and `requestId`; no stack traces, secrets, card data or PII.
- IPN accepts only the expected fields and verifies signature before any state change.

## 5. Database Security

### 5.1 Credentials and connection security [C/R]

- Atlas credentials and connection strings live only in environment/secret storage, never in source or client bundles.
- Separate credentials per environment; production credentials are not reused in previews.
- Connections use TLS and an IP/network allowlist appropriate to the deployment.
- Secrets are rotated on suspicion or compromise; rotation procedure is an operational detail [O].

### 5.2 Least privilege [R]

| Identity | Access |
|---|---|
| Application DB user | CRUD on domain collections; no drop/database-admin rights |
| Audit writer | Insert-only on `auditLogs` where the provider permits it |
| Migration/seed identity | Used only in controlled CI/admin processes, not by the running app |
| Client | No direct database access of any kind |

### 5.3 Data validation and integrity [R]

MongoDB schema validation enforces types, required fields and enums; unique indexes enforce business keys. Cross-document rules (capacity, hold transitions, ownership) are enforced by server transactions. User input is never accepted as a raw query operator. Admin writes are validated and audited (FR-048).

### 5.4 Passenger PII and backups [C/R]

- Only required PII is stored; `passengerSnapshot` exists for ticket accuracy and is not exposed to other users.
- Audit `before`/`after` values exclude PII.
- Provider-managed encryption at rest is relied upon; field-level encryption is not introduced for this MVP.
- Automated provider backups with restricted restore access are recommended; exact retention/backup policy is undefined (NFR-010) [O].

## 6. Booking and Payment Security

### 6.1 Seat and fare integrity [C/R]

- `journeys` counters are the only authority for availability; clients never submit `availableSeats`, `heldCount`, `confirmedCount` or fare totals.
- Fare is recomputed server-side from embedded route segments, active slabs, service charge and multiplier, then snapshotted onto the booking.
- Booking creation uses a conditional atomic increment inside a transaction; with one seat left only one request succeeds.
- Booking state transitions are server-controlled; no arbitrary booking update, cancel or refund API exists.
- Ownership and `holdExpiresAt > now` guards prevent cross-user modification and late confirmation.

### 6.2 Payment verification [C/R]

- Checkout is hosted by SSLCOMMERZ sandbox; the system never collects or stores card data (FR-034).
- The browser return is display-only; only a signature-verified IPN can confirm a booking (FR-035).
- IPN validation checks hash/signature, gateway transaction id, amount against `fareSnapshot` and callback identifier.
- Unique `gatewayTransactionId`, `processedCallbacks` and guarded booking transition prevent replay/duplicate confirmation (FR-036).
- Invalid signature or failed transaction leaves the booking `payment_failed` or `expired` and releases the hold once.
- A valid but late IPN is recorded with `bookingApplied: false` and audited; reconciliation policy remains open (FR-038).
- Frontend payment success messages are never treated as proof of payment.

### 6.3 Callback endpoint hardening [R]

IPN has no user session and authenticates by signature only. Limit body size, rate limit the endpoint, parse only expected fields, and keep the hash secret server-side. Do not log raw callback payloads containing PII.

## 7. Application and Infrastructure Security

### 7.1 Secrets and communication [C/R]

- Use environment/secret storage per deployment; no secrets in source, logs or client bundles.
- Enforce HTTPS and HSTS; cookies are `Secure`/`HttpOnly`.
- CORS allowlist and cookie `SameSite`/CSRF strategy depend on the unresolved origin decision (SA-04).
- External adapters call fixed provider endpoints; user-controlled URLs are never fetched (SSRF avoidance).

### 7.2 Deployment and dependencies [C/R]

- Separate client/server deployments expose only the API surface in Section 4 of the API contract.
- Disable verbose debug/error output in production; use safe error envelopes.
- Use lockfiles, minimal dependencies and automated vulnerability scanning; patch Critical/High findings before release.
- Admin pages and APIs are restricted to the admin role; Operator access remains disabled until defined.

### 7.3 Logging, monitoring and response [R]

- Structured application logs include `requestId` and error codes only; no passwords, tokens, card data, PII or raw gateway secrets.
- Append-only audit logs record material actions separately from operational logs (FR-043/044).
- Alert on repeated failed logins, role/ownership denials, invalid IPN signatures, duplicate callback anomalies, unusual hold activity and database errors.
- Incident response outline: contain (revoke sessions/rotate affected secrets), investigate audit logs, remediate, verify, and record lessons. Formal process is [O].

## 8. Security Checklist

### Development

- [ ] All inputs validated server-side; NoSQL operator keys rejected
- [ ] Role and ownership checks on every protected endpoint
- [ ] Fare and availability computed only on the server
- [ ] Booking transitions guarded by transaction/`holdReleased`/hold deadline
- [ ] IPN signature, amount and transaction verification tested
- [ ] No secrets, card data or PII in code, errors or logs
- [ ] Dependency scan clean for Critical/High issues

### Deployment

- [ ] HTTPS/HSTS enabled; cookies `Secure`/`HttpOnly`
- [ ] CORS allowlist and cookie/CSRF strategy resolved and applied
- [ ] Atlas credentials in secret store; TLS and network allowlist configured
- [ ] Least-privilege DB users; audit collection insert-only where possible
- [ ] Separate credentials per environment; debug output disabled
- [ ] Monitoring and alerting active

### Production readiness

- [ ] All P0 threats in Section 1.3 mitigated and tested
- [ ] RBAC, IDOR, session and IPN replay tests pass
- [ ] No PII/card data in logs or error responses
- [ ] Payment replay and late-callback behaviour accepted
- [ ] Backup/restore access verified; retention decision accepted
- [ ] Open security decisions formally accepted by product owner

## Decision log

| ID | Topic | Decision | Status |
|---|---|---|---|
| SEC-01 | Security assets, attack surfaces and threat priorities | STRIDE-prioritised threat model with OWASP mapping | Approved 2026-11-29 |
| SEC-02 | Deferred security decisions | Auth origin, session durations, password policy, lockout thresholds, rate limits, audit visibility, backup/retention | Open |
