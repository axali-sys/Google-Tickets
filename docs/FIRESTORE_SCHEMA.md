# Google Tickets — Firestore Design

Design-only document. This file does not create a Firebase project, database, indexes, or billing resources.

## Database boundary

Use the dedicated `google-tickets-dev` Firebase/Google Cloud project only. Do not share collections or service identities with Google Passes. The two products may use the same approved Wallet issuer identity, but their operational data remains separate.

## Collections

- `profiles/{uid}`: display name, email snapshot if needed, createdAt, updatedAt. Never trust profile fields for authorization.
- `organizations/{orgId}`: organiser name, ownerUid, status, createdAt, updatedAt.
- `organizations/{orgId}/members/{uid}`: role (owner/admin/event_manager/check_in_staff/viewer), status, createdAt.
- `organizations/{orgId}/venues/{venueId}`: name, address, timezone, capacity, createdAt, updatedAt.
- `organizations/{orgId}/events/{eventId}`: name, description, venue reference, startAt, endAt, timezone, status, createdAt, updatedAt.
- `organizations/{orgId}/events/{eventId}/ticketTypes/{typeId}`: name, capacity, currency, displayPrice, salesStartAt, salesEndAt, status. Price metadata does not implement payment processing.
- `organizations/{orgId}/events/{eventId}/tickets/{ticketId}`: ticketTypeId, opaque ticketCodeHash, minimal holder data, status, walletObjectSuffix, createdAt, checkedInAt.
- `organizations/{orgId}/events/{eventId}/scanAttempts/{scanId}`: ticketId, staffUid, result, scannedAt, deviceReference. Append-only.
- `organizations/{orgId}/walletLinks/{linkId}`: eventId, ticketId, provider, providerObjectId, state, timestamps. Never store signing keys or credentials.
- `organizations/{orgId}/auditEvents/{eventId}`: actorUid, action, targetType, targetId, createdAt, minimal metadata.

## Access model

The backend must verify Firebase ID tokens and check organization membership on every operation. Event management is owner/admin/event_manager; check-in is owner/admin/check_in_staff; viewers are read-only. The current API scaffold is owner-UID allowlist only and must not be represented as full organization authorization.

## Ticket integrity

Generate cryptographically random ticket tokens and store only a secure hash for lookup. Do not encode attendee personal information or predictable database IDs in QR payloads. Check-in must run as a Firestore transaction: read current ticket state, reject if not valid or already checked in, then update status and append a scan record atomically. Use an idempotency key to prevent duplicate submissions. Do not implement this as a client-only operation.

## Client rules

The initial client security posture is deny-all. All database access must go through the authenticated backend until granular organization membership rules have been independently reviewed. Firebase Admin SDK calls bypass Firestore Security Rules, so backend authorization is mandatory.

## Before enabling

Confirm Firebase is enabled in this project, choose an available region, review pricing/free quotas, create the database only with owner approval, deploy reviewed rules and indexes, configure application default credentials, and test cross-organization access denial. No such resources are created by this design document.
