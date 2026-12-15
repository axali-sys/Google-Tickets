# Google Tickets — API Contract (Draft)

Status: proposed interface only. No backend endpoints are deployed.

All routes require an authenticated session unless explicitly marked otherwise. The server must verify organization membership and role on every operation.

## Proposed endpoints

| Method | Route | Purpose |
|---|---|---|
| GET | /api/me | Return current profile and permitted organizations |
| POST | /api/organizations | Create an organiser account |
| GET | /api/organizations/:organizationId/events | List events the caller may access |
| POST | /api/organizations/:organizationId/events | Create a draft event |
| PATCH | /api/events/:eventId | Update an authorized draft event |
| POST | /api/events/:eventId/publish | Validate and publish an event |
| POST | /api/events/:eventId/cancel | Cancel an event with audit record |
| GET | /api/events/:eventId/ticket-types | List ticket types |
| POST | /api/events/:eventId/ticket-types | Create a ticket type and capacity |
| POST | /api/events/:eventId/tickets | Issue a ticket through a trusted server workflow |
| GET | /api/tickets/:ticketId | Read a ticket if caller has permission |
| POST | /api/events/:eventId/check-ins | Validate a ticket token and record a scan |
| GET | /api/events/:eventId/attendance | Return authorised attendance aggregates |
| GET | /api/tickets/:ticketId/wallet-status | Read wallet delivery state without secrets |

## Check-in contract

Request body: an opaque ticket token and the event context. The server verifies token authenticity, ticket status, event association, expiry, and staff permissions. The server then records the scan and changes the ticket to checked_in in one atomic transaction.

A duplicate scan returns a conflict or a structured already_checked_in result; it must not create a second admission.

## API conventions

- Use JSON request and response bodies.
- Validate all input on the server.
- Use opaque IDs and bounded pagination.
- Return 401 for unauthenticated requests, 403 for insufficient permissions, 404 for inaccessible or missing resources, 409 for state conflicts, and 422 for invalid input.
- Use idempotency keys for ticket issuance and check-in retries.
- Log event publication, ticket issuance/cancellation, role changes, and check-in attempts.
- Never expose signing secrets, payment credentials, or privileged database keys.

## Provider and payment boundaries

The backend owns future wallet integrations. The browser must not sign ticket payloads. Payment processing is not enabled by storing a ticket price; a payment provider, compliance review, and verified webhook workflow would be separate work.
