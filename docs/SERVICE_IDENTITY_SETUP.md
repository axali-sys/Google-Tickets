# Google Tickets — service identity setup

This guide applies only to the `google-tickets-dev` project and the Google Tickets backend.

## Identity

Create a dedicated Google Cloud service account in project `google-tickets-dev`:

- Suggested display name: Google Tickets Wallet API
- Suggested service account ID: `google-tickets-wallet`
- Expected email: `google-tickets-wallet@google-tickets-dev.iam.gserviceaccount.com`

Do not reuse the Google Passes service account.

## Setup in Google Cloud Console

1. Open https://console.cloud.google.com/iam-admin/serviceaccounts?project=google-tickets-dev
2. Confirm the selected project is `google-tickets-dev`.
3. Create the service account using the identity above.
4. Do not grant project-wide Owner or Editor roles.
5. Do not create or download a JSON key during this setup step.

## Authorize it for the shared Wallet issuer

1. Open https://pay.google.com/business/console/
2. Open the Wallet API issuer account.
3. Go to **Users** and choose **Invite a user**.
4. Enter the exact service account email created above.
5. Select **Developer**, not Admin, and send the invitation.
6. Confirm the invitation is accepted/active before attempting API verification.

The shared issuer ID configured for this app is `3388000000023265040`. Its access has not yet been independently verified.

## Credential and deployment safety

- Keep this identity separate from Google Passes.
- Never commit service-account JSON, private keys, access tokens, or credentials to Git.
- The backend verification route uses Google Application Default Credentials (ADC). It still needs a real runtime identity and issuer authorization; the route has not yet been deployed or tested.
- Google’s REST API setup guide currently documents service-account keys for REST authentication and JWT signing. Before enabling ticket issuance, choose and test a secure server-side signing approach. Do not assume that attaching a Cloud Run service identity alone supplies JWT signing capability.
- Do not put credentials in frontend environment variables or browser code.
- No Cloud Run service, database, billing account, or production resource is created by this guide.

## Verification gate

After the service account exists, its issuer invitation is active, and a backend runtime identity is configured, deploy only to a development environment with explicit approval. Then call the owner-authenticated `POST /api/wallet/verify-issuer` route and inspect the result. Until that test succeeds, issuer access remains **unverified**.

## Official references

- https://developers.google.com/wallet/generic/getting-started/auth/rest
- https://developers.google.com/wallet/generic/getting-started/issuer-onboarding
