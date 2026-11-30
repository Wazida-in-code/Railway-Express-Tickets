# Project Instructions

## Structure

- Use `api/` for the Next.js API-only backend and `web/` for the Next.js frontend.
- Keep the two applications independent: no monolith, no shared package, no root workspace `package.json`.
- Keep `docs/` as the source of truth for requirements and architecture.
- Keep `.opencode/` for OpenCode configuration.

## Stack

- Use Next.js and TypeScript in both applications.
- Use Tailwind CSS in `web/` only.

## Folder roles

- `api/src/app/api/` holds route handlers.
- `api/src/modules/` holds logical domain modules from the approved architecture.
- `api/src/config/`, `api/src/lib/`, and `api/src/types/` hold configuration, shared server helpers, and server-side types.
- `web/src/app/` holds screens.
- `web/src/components/` holds reusable UI components.
- `web/src/lib/` and `web/src/types/` hold client helpers and front-end-facing types.

## Rules

- Do not add feature-specific pages, routes, schemas, or placeholder implementations before they are approved.
- Do not add cancellation, refund, rescheduling, RAC/waitlist, quotas, PNR, Coach, Seat, seat maps, or interactive seat selection.
- Prefer simple, beginner-friendly solutions and small approval-gated changes.
