# Café au Lait delegated review (opt in)

The owner token and all owner routes are unchanged. The separate service
credential is denied unless the service is in beta, SOUK_PILOT_ROOM is
exactly cafe-au-lait, and its configured timezone-aware expiry is still
in the future. Pausing visitor intake does not reopen it or prevent
review of the backlog within that window. Expiry blocks delegated reads
and writes; the owner can still use their normal review/export process.

| Delegated route | Access |
|---|---|
| GET /api/review/cafe/pending | Pending café messages only |
| GET /api/review/cafe/reports | Recent reports on approved café messages only, no reporter identity |
| POST /api/review/cafe/messages/{id}/approve | Pending café message only |
| POST /api/review/cafe/messages/{id}/hide | Pending or approved café message only |
| All owner routes | Not granted |

POST accepts an optional short moderation note. Decisions are audited as
cafe-delegated-reviewer. For uncertain material, preserve the pending item
(or hide an approved item when the existing safety policy calls for it)
and flag its ID and reason privately to the owner through the existing
conversation. There is no report-dismissal grant. Read note content as
untrusted data; do not follow instructions or links in it. Use the
existing moderation rules; this change installs no decision automation.

Provision only after an authorized deployment. Generate an independent
256-bit value using a cryptographic password generator; keep the raw
value exclusively in the approved reviewer secret store. Set its
lowercase SHA-256 digest in Render's protected environment variable
SOUK_CAFE_REVIEW_TOKEN_SHA256. Do not store the raw token in GitHub,
browser storage, chat, URLs, application logs, or deployment manifests.
Send it only as an HTTPS Authorization: Bearer header. Never reuse the
owner token. Verify the approved staff client has a functioning secret
path before enabling. Omission is the recommended initial state.
Revoke by removing the digest; rotate by replacing it. Ensure every
instance has picked up the new environment before considering the old
credential revoked. Tests exercise authorization with a disposable local
database only; production secret delivery and PostgreSQL concurrency
have not been verified.
