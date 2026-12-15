# Google Tickets — Architecture

## Boundaries
Google Tickets owns event setup, ticket inventory, issuance, distribution, validation, attendance, and ticketing analytics. Google Wallet is an external destination for supported event-ticket objects.

## Core modules
- Organiser console: events, venues, ticket types, inventory, attendees.
- Ticket studio: design, ticket rules, allocations, issuance.
- API: authentication, authorization, inventory, issuance, cancellation, check-in.
- Scanner client: authenticated scanning and check-in feedback.
- Persistence: organisers, events, ticket types, ticket instances, check-ins, audit events.
- Wallet adapter: server-only Google Wallet integration.

## Ticket integrity
Each ticket receives a cryptographically random opaque identifier. QR/barcode payloads must not contain names, email addresses, or other personal data. The server resolves the identifier, checks event and ticket status, and performs an atomic check-in to prevent reuse.

## Inventory integrity
Ticket allocation and issuance must use transactional operations to prevent overselling. Record state transitions and privileged changes in an append-only audit trail.

## Initial mode
Demo data and simulated check-in only. Do not accept payment or claim a live ticket has been issued until the relevant service confirms success.

## Security
Enforce organiser and event-level permissions on the server. Rate-limit scan and issuance endpoints. Keep secrets server-side. Design cancellation, revocation, refund, and dispute workflows before production.
