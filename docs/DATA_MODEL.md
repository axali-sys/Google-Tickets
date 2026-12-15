# Google Tickets — Backend Data Model (Draft)

Status: design only. No database has been provisioned and no live ticket data is being stored.

## Product boundary

Google Tickets is an independent event and ticket-management application. It is not an official Google product. Google Wallet may be supported as an optional delivery destination for compatible tickets.

## Core records

- **profiles** — authenticated account profile; privileged roles are assigned server-side.
- **organizations** — event organiser or venue account.
- **organization_members** — membership with roles: owner, admin, event_manager, check_in_staff, viewer.
- **venues** — optional venue records owned by an organization.
- **events** — event details, venue, schedule, publication state, and organiser.
- **ticket_types** — price label/currency, capacity, sales window, and event association. A price field does not enable payment processing.
- **tickets** — one ticket instance with an opaque identifier, status, ticket type, and minimal holder details.
- **ticket_scans** — append-only check-in attempts, including ticket, event, staff actor, timestamp, and result.
- **wallet_links** — optional provider references and delivery state; no secrets.
- **audit_events** — security-relevant administrative actions.

## Relationships

- A profile can belong to multiple organizations.
- An organization has many members, venues, and events.
- An event has many ticket types.
- A ticket type belongs to one event and can have many tickets.
- A ticket belongs to one event and one ticket type.
- A ticket may have multiple scan attempts; successful check-in is enforced atomically so the same ticket cannot be admitted twice.
- A ticket may have one or more provider wallet links.

## Security and integrity rules

1. Every organization-owned record is scoped through verified membership.
2. Enable row-level security on all exposed tables before granting client access.
3. Use server-side authorization for event management, ticket issuance, refunds, and check-in privileges.
4. Ticket QR payloads must contain an opaque, signed or otherwise verifiable token; never encode personal details or a predictable ticket ID.
5. Check-in must be atomic and idempotent. A second successful scan must be rejected as already checked in.
6. Keep signing secrets and provider credentials server-side.
7. Store only necessary attendee data and define retention/deletion rules.
8. Record staff identity and outcome for every scan attempt.
9. Do not treat a client-side demo scan as proof of a real ticket.

## Initial status values

- Event: draft, published, cancelled, completed.
- Ticket: pending, valid, checked_in, cancelled, refunded, expired.
- Scan: accepted, already_checked_in, invalid, cancelled, wrong_event, expired.
- Wallet link: not_requested, pending, active, failed, revoked.

## Not in the starter scope

Live payments, refunds, resale, fraud scoring, real QR scanning, and real Google Wallet issuance. These require separate implementation and verification.
