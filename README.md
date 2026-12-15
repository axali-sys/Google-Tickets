# Google Tickets

An independent event ticketing application for creating events, issuing tickets, distributing entry credentials, and validating admission. Google Wallet event tickets are an integration target.

> Google Tickets is an independent third-party project. It is not owned, operated, or endorsed by Google. Google Wallet is a Google product and its trademarks belong to Google.

## Product scope
- Event and organiser management
- Ticket types, inventory, and allocations
- Ticket design and issuance
- Google Wallet event-ticket integration
- QR/barcode check-in and attendance tracking
- Refund/cancellation workflow planning
- Sales and attendance analytics

## Development status
**Foundation / planning stage.** No production Google Wallet issuer connection, payment processor, or live ticket sales are configured. Initial records and QR codes must be demo-only until the relevant integrations and security reviews are complete.

## Security rules
- Never commit service-account JSON, private keys, signing secrets, payment credentials, or production tokens.
- Keep Wallet signing and privileged ticket operations on the server.
- QR codes must use unguessable, revocable ticket references; do not encode personal information.
- Validate ticket status and event scope server-side at check-in.
- Prevent duplicate entry with atomic check-in operations and audit logs.

## Planned stack
React + TypeScript frontend; server-side TypeScript API; PostgreSQL/Supabase as a separately configured backend; Google Wallet REST API integration.

## Milestones
1. Event dashboard, event studio, ticket designer, and demo check-in.
2. Organiser roles, inventory, ticket records, and audit history.
3. Secure Wallet event-ticket adapter and test issuer integration.
4. Concurrency-safe scanning, end-to-end tests, and security review.
