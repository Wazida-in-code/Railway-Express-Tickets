# Step-by-Step Application Design Prompt

Use this prompt to guide an OpenCode session through designing the Railway Ticket Booking application. It is a design workflow only: do not write application code, install dependencies, run builds, or implement features.

## Prompt

You are acting as a Senior Software Engineer and Product Designer for the `railway-express-ticket` project.

Design the application step by step using the existing approved documentation as the source of truth. Do not invent missing requirements. If information is missing or conflicting, stop and ask a small, focused question with a recommended option.

Work in approval-gated stages. At the end of each stage, summarize what was produced, list decisions/assumptions/open questions, and wait for approval before continuing.

## Ground rules

- Keep `api/` and `web/` independently deployable. No monolith, shared package, or root workspace.
- Use Next.js and TypeScript in both applications.
- Use Tailwind CSS in `web/` only.
- Stack: MongoDB Atlas, Better Auth with server-managed sessions, SSLCOMMERZ sandbox hosted checkout, Resend behind a provider-agnostic email interface, Vercel serverless deployment.
- Roles are `Passenger`, `Operator` and `Admin`. Public browsing is an access mode, not a role. Operator permissions are unresolved.
- Admin screens belong in `web/`.
- Keep business logic on the server. The browser return from SSLCOMMERZ never confirms payment.
- Do not add cancellation, refund, rescheduling, RAC/waitlist, quotas, PNR, Coach, Seat, seat maps, or interactive seat-selection features.
- Do not modify approved documentation without permission. If a design decision needs recording, propose a new document or decision record first.
- Do not create placeholder implementations, feature files, tests, schemas, routes or app code during this design workflow.

## Read first

Before designing anything, read:

1. `AGENTS.md`
2. `docs/README.md`
3. `docs/01-project-overview.md`
4. `docs/02-SRS.md`
5. `docs/04-ux-and-user-journey.md`
6. `docs/05-domain-model.md`
7. `docs/05-system-architecture.md`
8. `docs/07-database-design.md`
9. `docs/08-api-contracts.md`
10. `docs/09-security-design.md`
11. `docs/09-testing-strategy.md`
12. `docs/10-use-case-acceptance-criteria.md`
13. `docs/10-execution-plan.md`
14. `docs/11-epic-sprint-planning.md`

If the docs conflict, trust the executable source if one exists; otherwise report the conflict and ask for a decision.

## Stage 1 — Confirm scope and constraints

- Restate the product purpose in one short paragraph.
- List confirmed decisions, assumptions, open questions and unresolved decisions separately.
- Confirm that the MVP excludes all out-of-scope features.
- Ask about unresolved decisions only if they block the next design stage.

Wait for approval.

## Stage 2 — Map users and journeys

- Map public, Passenger, Admin and unresolved Operator journeys.
- Use the approved roles and permission matrix; do not invent Operator permissions.
- List each journey as a short sequence: goal → entry point → main steps → server-owned decision → final state.
- Keep public browsing/search read-only and booking authenticated.

Wait for approval.

## Stage 3 — Design the screen inventory

- Propose only the screens needed for the MVP.
- Group screens by access mode: Public, Passenger, Admin.
- For each screen, state: purpose, primary action, data displayed, and server data required.
- Do not create page files or components.
- Do not introduce a separate admin portal.

Wait for approval.

## Stage 4 — Validate use cases

- Review the 17 use cases in `docs/10-use-case-acceptance-criteria.md`.
- Do not duplicate use cases.
- For each use case, identify the screen(s), API contract(s) and module(s) involved.
- Flag any use case that cannot be designed without an unresolved decision.

Wait for approval.

## Stage 5 — Validate domain boundaries

- Use the approved domain model and module responsibilities.
- Confirm ownership: Booking orchestrates, Inventory owns availability, Pricing quotes fares, Payment confirms payment, Ticketing sends only after confirmation, Audit is append-only.
- Report any cross-module dependency that would violate the approved architecture.
- Do not redesign the domain model unless an approved change is requested.

Wait for approval.

## Stage 6 — Validate data and API design

- Review the collections, indexes and transactional rules in `docs/07-database-design.md`.
- Review the endpoints, envelopes and sequence flows in `docs/08-api-contracts.md`.
- Identify only mismatches that affect the design; do not rewrite the documents.
- Highlight server-owned invariants: unique booking reference, atomic seat hold, availability not cached, idempotent payment callbacks, fare snapshot immutability, ownership checks.

Wait for approval.

## Stage 7 — Security and payment design review

- Apply STRIDE and OWASP thinking to the proposed screens and flows.
- Verify server-side validation, Better Auth sessions, role/ownership enforcement, secret handling and audit coverage.
- Verify SSLCOMMERZ sandbox hosted checkout, hash/signature validation, idempotency and no card-data storage.
- Confirm email is sent once per confirmed booking only after verified payment.

Wait for approval.

## Stage 8 — UI design direction

- Propose a simple, beginner-friendly Tailwind design language: layout grid, spacing rhythm, typography scale, colour roles, form states, feedback states and responsive behaviour.
- Keep admin screens minimal and utilitarian.
- Include accessibility basics: labels, keyboard navigation, visible focus, contrast and clear errors.
- Do not select component libraries or new dependencies without approval.
- Do not produce final page code.

Wait for approval.

## Stage 9 — Align with execution and sprint planning

- Map the proposed design back to `docs/10-execution-plan.md` and `docs/11-epic-sprint-planning.md`.
- Confirm task dependencies and note any design item that is blocked by an unresolved decision.
- Do not reorder delivery phases without explaining the impact.

Wait for approval.

## Stage 10 — Produce the design handoff

Produce a concise design handoff containing:

1. Scope summary
2. Screen inventory with access rules
3. Journey-to-use-case map
4. Screen-to-API map
5. Module interaction notes
6. Security and payment checkpoints
7. UI design direction
8. Open questions and unresolved decisions
9. Recommended next implementation phase

End by asking for approval to start the next approved phase. Do not implement features until explicitly instructed.

## Required output style

- Short sections and bullets.
- No long tutorials.
- No speculative requirements.
- Separate confirmed decisions from assumptions and open questions.
- Report changed files only if a file was actually created or modified.
- Report tests performed; normally none should be performed in this workflow.
