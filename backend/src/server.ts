import express from "express";
import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { google } from "googleapis";
import { z } from "zod";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));
const port = Number(process.env.PORT ?? 8080);
const issuerId = process.env.GOOGLE_WALLET_ISSUER_ID ?? "";
const ownerUids = new Set((process.env.OWNER_UIDS ?? "").split(",").map(v => v.trim()).filter(Boolean));

if (process.env.GOOGLE_CLOUD_PROJECT && getApps().length === 0) {
  initializeApp({ credential: applicationDefault(), projectId: process.env.GOOGLE_CLOUD_PROJECT });
}
const authReady = getApps().length > 0;

app.get("/health", (_req, res) => res.json({ service: "google-tickets-api", status: "ok" }));
app.get("/api/readiness", (_req, res) => res.json({
  authentication: authReady ? "configured" : "not_configured",
  ownerAuthorization: ownerUids.size ? "configured" : "not_configured",
  walletIssuer: issuerId ? "configured" : "not_configured",
  walletApi: "not_verified",
  liveIssuance: false,
  ticketValidation: false,
  note: "Live ticket issuance and admission validation remain disabled until issuer, identity, and transactional storage are verified."
}));

app.use("/api", async (req, res, next) => {
  try {
    if (!authReady) return res.status(503).json({ error: "Authentication is not configured." });
    const header = req.header("authorization") ?? "";
    const match = header.match(/^Bearer\s+(.+)$/i);
    if (!match) return res.status(401).json({ error: "Sign-in required." });
    const decoded = await getAuth().verifyIdToken(match[1]);
    if (ownerUids.size === 0 || !ownerUids.has(decoded.uid)) return res.status(403).json({ error: "Owner access is not configured for this account." });
    res.locals.uid = decoded.uid;
    next();
  } catch { return res.status(401).json({ error: "Invalid or expired sign-in token." }); }
});

app.get("/api/wallet/status", (_req, res) => res.json({
  issuerId: issuerId || null,
  api: "Google Wallet event tickets",
  configured: Boolean(issuerId),
  issuanceEnabled: false,
  message: "Issuer ID and server identity must be verified before event ticket issuance."
}));


// Read-only check against the Google Wallet issuer endpoint. This does not create passes or tickets.
app.post("/api/wallet/verify-issuer", async (_req, res) => {
  if (!issuerId) return res.status(503).json({ verified: false, error: "GOOGLE_WALLET_ISSUER_ID is not configured." });
  try {
    const auth = new google.auth.GoogleAuth({ scopes: ["https://www.googleapis.com/auth/wallet_object.issuer"] });
    const authClient = await auth.getClient();
    const walletClient = google.walletobjects({ version: "v1", auth: authClient });
    const response = await walletClient.issuer.get({ resourceId: issuerId });
    return res.json({ verified: true, issuerId, issuerName: response.data.name ?? null, message: "Google Wallet issuer is reachable with this server identity. Publishing approval is a separate check." });
  } catch {
    return res.status(502).json({ verified: false, issuerId, error: "Google Wallet could not verify this issuer using the server identity. Check API enablement, service identity permissions, and issuer sharing." });
  }
});

const ticketDraftSchema = z.object({
  eventSuffix: z.string().regex(/^[A-Za-z0-9._-]{1,64}$/),
  ticketSuffix: z.string().regex(/^[A-Za-z0-9._-]{1,64}$/),
  eventName: z.string().min(1).max(100),
  venueName: z.string().min(1).max(100),
  startDateTime: z.string().datetime(),
  ticketHolderName: z.string().min(1).max(100)
});

app.post("/api/wallet/event-ticket/draft", (req, res) => {
  const parsed = ticketDraftSchema.safeParse(req.body);
  if (!parsed.success) return res.status(422).json({ error: "Invalid event ticket draft.", details: parsed.error.flatten() });
  if (!issuerId) return res.status(503).json({ error: "Google Wallet issuer is not configured." });
  return res.status(501).json({ error: "Wallet issuance is deliberately disabled until the registered issuer ID, Google service identity, and transactional ticket store are verified.", readiness: "/api/readiness" });
});

app.listen(port, () => console.log(`Google Tickets API listening on ${port}`));
