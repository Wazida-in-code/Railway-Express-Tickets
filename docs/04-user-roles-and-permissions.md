# 04 — User Roles and Permissions: Railway Ticket Booking System

**Status:** Approved with pending role-definition item · **Date:** 2026-11-29

## 1. Roles

| Role | Description | MVP? |
|---|---|---|
| Passenger | Registered customer; book, pay, view own bookings | Yes |
| Operator | Staff role; responsibilities and permissions to be defined in a later discussion | Yes (role), permissions TBD |
| Admin | Staff with full access to minimal admin screens | Yes |
| Counter agent / Support | Future staff roles | Future |

*Public browsing and search are available to unauthenticated visitors as an access mode, not a user role. Login is required to book.*

## 2. Permission matrix

| Action | Public (unauthenticated) | Passenger | Operator | Admin |
|---|---|---|---|---|
| Browse trains/routes/fares/availability | ✅ | ✅ | TBD | ✅ |
| Register / login | Register to become passenger | Own account | TBD | Admin accounts created by TBD method |
| Search trains & fares | ✅ | ✅ | TBD | ✅ |
| Create booking (1 seat, 10-min hold) | ❌ | ✅ | TBD | ❌ |
| Complete payment / view payment status | ❌ | Own booking only | TBD | View-only in booking list |
| View own booking history / e-ticket | ❌ | ✅ | TBD | ❌ |
| View all bookings | ❌ | ❌ | TBD | ✅ |
| CRUD stations/routes/trains/schedules | ❌ | ❌ | TBD | ✅ |
| Configure fares/service charges | ❌ | ❌ | TBD | ✅ |
| Adjust inventory/capacity | ❌ | ❌ | TBD | ✅ |
| View audit logs | ❌ | ❌ | TBD | Open (proposed read-only) |
| Cancel / refund / reschedule | ❌ | ❌ | ❌ | ❌ (out of MVP) |

## 3. Enforcement rules

- Roles are server-side attributes; UI hiding is not authorization.
- Passengers may access only bookings where they are the owner.
- Admin pages/APIs require the `admin` role; passengers receive 403.
- Public access is limited to read-only browsing/search endpoints.
- Operator access rules must be finalised before implementation.

**Acceptance:** automated permission tests confirm that all defined "❌" cells are denied server-side, not just hidden in UI; Operator cells are tested once the role is defined.

## 4. Open items

- **Operator responsibilities and permissions (deferred by product owner).**
- Admin account creation method.
- Password reset and email verification.
- Audit-log visibility for admins.
- Whether admins may view payment details.
