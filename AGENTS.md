# Project Instructions

## 1. Project Overview

- Customer-facing railway ticket booking web app for a single operator: public browse/search, passenger registration/login, distance-based fares, seat hold, SSLCOMMERZ sandbox checkout, e-ticket email and booking history.
- Admin management lives in the web app: stations, routes, trains, schedules, fare configuration, capacity and read-only bookings.
- Roles are `Passenger`, `Operator` and `Admin`. Public browsing is an access mode, not a role; Operator permissions are still open.

## 2. Technology Stack

- Next.js and TypeScript in both applications.
- Tailwind CSS in the frontend.
- MongoDB Atlas, Better Auth with server-managed sessions, SSLCOMMERZ sandbox hosted checkout, Resend behind a provider-agnostic email interface, and Vercel serverless deployment.

## 3. Project Structure

- `.opencode/` — OpenCode configuration; currently empty.
- `docs/` — approved project documentation and source of truth; `docs/README.md` is the index.
- `api/` — API-only Next.js application; owns `/api/v1` and all server-side business logic.
- `web/` — frontend Next.js application; owns public, passenger and admin screens.
- Current state: `api/` is only a folder skeleton (no `package.json`, `tsconfig.json` or `next.config.ts`); `web/` is configured. There is no root manifest, lockfile, CI, installed dependency, test or lint script.

## 4. Architecture Rules

- Keep `api/` and `web/` independently deployable; no monolith, shared package or root workspace.
- Follow `docs/05-system-architecture.md` and `docs/08-api-contracts.md`.
- Keep business logic and authoritative validation on the server; the frontend owns rendering, input capture and display of server state.
- Booking orchestrates; Inventory owns availability; Payment owns confirmation; email is sent only after verified payment.
- Never trust browser payment return: only server-verified SSLCOMMERZ callbacks can confirm a booking.

## 5. Coding Standards

- Write simple, readable and maintainable TypeScript.
- Use meaningful names; avoid unnecessary abstractions and complex patterns.
- Follow existing project conventions and approved types/contracts.
- Do not introduce unapproved technologies, features or dependencies.

## 6. Security Rules

- Validate all incoming data server-side.
- Enforce Better Auth authentication and server-side role/ownership checks on every protected request; UI hiding is not authorization.
- Keep secrets in environment variables only; never commit or log them. Never collect or store card data.
- Use guarded atomic inventory updates so concurrent requests cannot duplicate seat allocation; enforce the 10-minute hold.
- Verify SSLCOMMERZ payments server-side with hash/signature checks and make callbacks idempotent.

## 7. Development Rules

- Read relevant documentation before implementing features. Existing approved docs are the source of truth; do not edit them without permission.
- Inspect existing code before modifying it and follow `docs/10-execution-plan.md` and `docs/11-epic-sprint-planning.md` task dependencies.
- Make small, focused changes; do not refactor unrelated code.
- Do not create unnecessary files or dependencies, and do not implement features that are not approved.
- Treat open items in the docs as open; do not invent missing business rules or values.

## 8. Commands

- From `web/`: `npm run dev`, `npm run build`, `npm run start`, `npm run typecheck`.
- There is no root command and no `api/` command yet; do not invent one.
- No test or lint scripts exist yet; add them only when approved.

## 9. Testing Rules

- Test implemented functionality and verify important business rules and edge cases: double booking, hold expiry, payment idempotency, ownership and role enforcement.
- Run relevant TypeScript checks (`npm run typecheck` in the touched app) before reporting completion.
- Fix regressions before considering a task complete.

## 10. Agent Communication

- Explain the implementation approach before complex changes.
- Ask for clarification when requirements are unclear or conflicting.
- Report changed files and completed work.
- Report tests performed and any remaining issues.
