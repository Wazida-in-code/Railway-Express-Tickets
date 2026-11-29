# 03 — Non-Functional Requirements: Railway Ticket Booking System

**Status:** Approved · **Date:** 2026-11-29

| ID | Area | Requirement / target |
|---|---|---|
| NFR-01 | Performance | Relaxed demo targets: all key flows (search, booking, payment return, history, admin CRUD) complete within **5 seconds** under moderate load. |
| NFR-02 | Capacity | Support thousands of registered users and moderate concurrent traffic; read-heavy catalog data may be cached; availability must remain authoritative. |
| NFR-03 | Correctness | Atomic seat reservation; no confirmed booking may exceed capacity; all payment callbacks idempotent; unique booking references. |
| NFR-04 | Security | Better Auth for identity; server-side role checks for Passenger, Operator and Admin roles (Operator permissions TBD); SSLCOMMERZ hash/signature verification; no card data stored; PII not exposed in APIs or logs. |
| NFR-05 | Reliability | Sandbox payment status determined by validated callbacks; failed/abandoned checkouts must not leave confirmed bookings; email failures logged. |
| NFR-06 | Usability | Responsive Tailwind UI usable on desktop and mobile browsers; clear errors for invalid search/booking input. |
| NFR-07 | Accessibility | Proposed: WCAG 2.1 AA basics (keyboard navigation, labels, contrast) — **confirm target**. |
| NFR-08 | Maintainability | TypeScript types, modular structure, beginner-friendly documented MongoDB Atlas layer, setup/environment documentation. |
| NFR-09 | Observability | Append-only audit logs plus application error logging for payment/email failures. |
| NFR-10 | Privacy & retention | Proposed: retain booking/PII data only as long as needed; exact retention and backup policy **TBD**. |
| NFR-11 | Deployment | Vercel serverless; no long-running background workers; external MongoDB Atlas. |
| NFR-12 | Time zone | All schedule dates, journey times and audit timestamps in **Asia/Dhaka**. |
| NFR-13 | Compatibility | Modern evergreen browsers; no native mobile app in MVP. |

## Acceptance

- Load test shows key flows under 5 seconds under moderate load.
- Concurrent booking test shows no overselling and no duplicate confirmed bookings.
- Security review confirms no card data is stored and no unauthorised role access is possible.

## Open items

- Uptime/availability target.
- Backup policy and RPO/RTO.
- Accessibility level confirmation.
- Data retention period.
- Monitoring/alerting tooling.
- Rate limiting.
