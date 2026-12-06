# Resend delivery plan for Jolu Security (Release 05, lane I)

Prepared 2026-11-30. Read-only: no Resend account was opened, no key created, no email sent. Provider facts from official Resend pages read 2026-11-30 (pages are undated unless stated). Anything else is UNVERIFIED. Existing material to read first: `docs/release04b/operational-readiness.md` (sections B and C), `lib/enquiry/deliver.ts`, `app/api/enquiry/route.ts`, `.env.example`.

## 1. Secret handling rule (binding)

- The OWNER creates the Resend API key in the Resend dashboard and pastes it into Vercel as a Production-only Secret (write-only after saving; formerly "Sensitive"; https://vercel.com/docs/environment-variables/sensitive-environment-variables, last_updated 2026-08-28).
- Claude never sees, asks for, receives or logs the value. It is not pasted in chat, a ticket, a commit or a document.
- Do NOT reuse the `jolu-machineries-api-staging` key (a different site's staging key). The Security site gets its own key.
- Resend: a key value cannot be viewed after creation (https://resend.com/docs/dashboard/api-keys/introduction), so the owner pastes it into Vercel at creation. Delete keys unused for 30 days (same page).

## 2. Dedicated sending configuration

| Item | Plan | Status |
| --- | --- | --- |
| API key name | e.g. `jolu-security-production` | PENDING owner |
| Permission | `sending_access` ("Can only send emails"; `full_access` can create, delete, get and update any resource). https://resend.com/docs/api-reference/api-keys/create-api-key | VERIFIED (docs) |
| Domain restriction | Restrict to `jolusecurity.com` ("Restrict an API key to send emails only from a specific domain"; applies with `sending_access`). Same page | VERIFIED (docs) |
| Sending domain | `jolusecurity.com` must be verified in this Resend team. Resend recommends a sending subdomain (https://resend.com/docs/dashboard/domains/introduction); the repo requires only that `ENQUIRY_FROM` is on a verified domain (`.env.example`) | PENDING owner sign-in |
| Existing DNS | `resend._domainkey` TXT (DKIM) present and `send.jolusecurity.com` records observed 2026-11-26 (see section 8). Whether they belong to THIS Resend team is unknown | UNVERIFIED |
| Plan limits | Free: 3,000 emails/month, **100/day**, 3 domains, 30-day log retention, 1 webhook endpoint. Pro: $20/month, 50,000/month, no daily limit, 10 domains, 5 webhooks. https://resend.com/pricing | VERIFIED (page) |
| Fit to caps | App maximum is 80 accepted per window and 30/hour (`docs/enquiry/daily-limit.md`), under Resend's free 100/day. Test emails also count against quota. Free tier is sufficient; no purchase needed | VERIFIED arithmetic |
| API rate limit | 10 requests/second per team, shared by all keys (https://resend.com/docs/api-reference/introduction) | VERIFIED |

## 3. Sender and recipient: what the repo actually documents

The repo documents NO concrete values. `.env.example` says only: "ENQUIRY_FROM must be on a domain verified in Resend", with `ENQUIRY_FROM=` and `ENQUIRY_TO=` empty; `getDeliveryConfig()` reads `RESEND_API_KEY`, `ENQUIRY_FROM`, `ENQUIRY_TO` and never invents a value. So:

| Variable | Proposed value | Status |
| --- | --- | --- |
| `ENQUIRY_FROM` | `enquiries@jolusecurity.com` (a PROPOSAL; `Jolu Security <enquiries@jolusecurity.com>` display form is also accepted by Resend) | PENDING owner decision. The address needs no mailbox, but replies go to the visitor via `reply_to`. |
| `ENQUIRY_TO` | The one mailbox that management confirms reads enquiries. Site contact in `lib/site-config.ts` is `info@jolusecurity.com`; management questionnaire A05 asks who reads it | PENDING management answer (A05) |

Mail continuity note: `jolusecurity.com` mail is currently on HostPinnacle (`mail.jolusecurity.com`, 162.213.251.177) and a migration to Namecheap is separate work. If `ENQUIRY_TO` is on the same domain, a Resend message to it rides the same MX; any MX change during the migration can drop enquiry mail. Keep a second, independent recipient (a mailbox on another provider) until delivery is proven after migration (owner decision).

## 4. Vercel environment variables (7 reported; NOT verified)

Per the engineering handover (treated as reported, not verified here; Vercel was not opened):

| # | Variable | Reported state | Scope and type to set | Note |
| --- | --- | --- | --- | --- |
| 1 | `ENQUIRY_DELIVERY` | exists, Production only | Production = `live` | Never `test` on production. Value not verified |
| 2 | `ENQUIRY_FROM` | exists, Production only | Production | Config type |
| 3 | `ENQUIRY_TO` | exists, Production only | Production | Config type |
| 4 | `ENQUIRY_TRUSTED_PROXY` | exists, Production only | Production | VALUE UNKNOWN. `docs/enquiry/trusted-client-ip.md` says do not enable; read the value. Shared mode costs 22 Redis commands per accepted enquiry; trusted adds 11 (`upstash-capacity.md`) |
| 5 | `RESEND_API_KEY` | MISSING | Production only, Secret | Owner creates, owner pastes |
| 6 | `UPSTASH_REDIS_REST_URL` | MISSING | Production only | Owner |
| 7 | `UPSTASH_REDIS_REST_TOKEN` | MISSING | Production only, Secret | Owner |

Preview: `ENQUIRY_DELIVERY=test` and `ENQUIRY_ALLOW_PRODUCTION_TEST=true`, no Resend or Upstash variables (previews then cannot send). Optional, explicit limits recommended by `daily-limit.md`: `ENQUIRY_GLOBAL_LIMIT=30`, `ENQUIRY_DAILY_LIMIT=80`. Environment variable changes apply only to NEW deployments: redeploy after setting them. Until all of 1, 2, 3, 5, 6, 7 are present the endpoint fails closed with 503 (safe, no send).

## 5. What the app does with each provider outcome (read from `deliver.ts` and `route.ts`)

| Provider result | `DeliveryOutcome` | Dedup state | Visitor HTTP | Log outcome |
| --- | --- | --- | --- | --- |
| 2xx with a message id | accepted | `sent:<ref>` | 200 `{ok, ref, state:"accepted"}` | `accepted` |
| 4xx other than 408/409 (bad key, unverified domain, quota 429, validation) | rejected (`providerStatus`, allowlisted `providerError`) | nothing recorded | 502 `delivery_failed` (nothing sent; retry allowed) | `delivery_failed` |
| 408 or 409 | uncertain `conflict` | `unsure:<ref>` | 202 `delivery_uncertain` + ref | `delivery_uncertain_conflict` |
| 5xx | uncertain `server_error` | `unsure` | 202 | `delivery_uncertain_server_error` |
| Timeout (10 s) / network error | uncertain `timeout` / `network` | `unsure` | 202 | `delivery_uncertain_timeout` / `_network` |
| 2xx without id | uncertain `bad_response` | `unsure` | 202 | `delivery_uncertain_bad_response` |

- Idempotency: the request carries `Idempotency-Key: <ref>`; an uncertain attempt's ref is reused on retry within 10 minutes. Resend's documentation says keys are kept 24 hours, 1-256 characters, a repeat returns the original result, same key with different payload gives 409 `invalid_idempotent_request`, concurrent use gives 409 `concurrent_idempotent_requests` (https://resend.com/docs/dashboard/emails/idempotency-keys, read 2026-11-30). This VERIFIES from documentation (not by a live test) the assumption `deliver.ts` calls "not verified". Note a 409 maps to "uncertain", which is safe.
- Resend error vocabulary (https://resend.com/docs/api-reference/errors): `restricted_api_key` 401 for a sending-only key used elsewhere; `validation_error` 403 for an unverified `from` domain; `daily_quota_exceeded`, `monthly_quota_exceeded`, `rate_limit_exceeded` all 429 (the app treats these as "rejected": nothing was sent). `invalid_from_address` does not appear on that page, though it is in the app's allowlist (harmless).
- "accepted" means Resend accepted it; it does NOT prove inbox delivery (stated in `deliver.ts`). A later bounce is invisible to the app.

## 6. Delivery, rejection and bounce verification test plan

Preconditions (all must hold): production env complete (section 4) and redeployed; owner present in an approved window; approved mailbox named; the deployment under test is the one that will serve the site (it may be the production `*.vercel.app` URL, before any DNS change). Previews cannot do this: they never contact Resend.

| Test | Steps | Evidence to record | Pass | Status |
| --- | --- | --- | --- | --- |
| T1 Acceptance (one real enquiry) | Owner submits ONE enquiry via the form with obviously test text, consent ticked, to the approved `ENQUIRY_TO` | (a) HTTP 200 body `{ok:true, ref:"JS-...", state:"accepted"}`; (b) Vercel runtime log line `{"scope":"enquiry","outcome":"accepted","ref":...}` (no visitor data); (c) Resend Emails log: message id, status Delivered; (d) mailbox receipt with subject `Website enquiry <ref>`; (e) header check on the received message: From = `ENQUIRY_FROM`, Reply-To = the test visitor address, `Authentication-Results` shows `spf=pass`, `dkim=pass` (d=jolusecurity.com) and `dmarc=pass`, Return-Path domain noted | All of a-e present | PENDING owner window |
| T1b Redis cost | Read the Upstash command counter before and after T1 | Delta equals 22 (20 if counters were new) | matches `upstash-capacity.md` | PENDING |
| T1c Duplicate | Immediately re-submit the identical enquiry | 200 with same ref and `duplicate:true`; Resend shows no second message; Redis delta 9 | no second email | PENDING |
| T2 Rejection (key restriction, outside the app) | Owner, in their own terminal with the new key (never pasted into chat): `GET https://api.resend.com/domains` expects 401 `restricted_api_key`; a send with a `from` on an unverified domain expects 403 `validation_error` | Status and error name only | Both refused | PENDING |
| T2b Rejection (app path) | Not reproducible live without breaking production config. The `rejected` to 502 mapping is covered by unit tests; do not set a wrong key on production | Test suite result | n/a | Covered by the unit tests in `tests/` (not re-run in this lane); live N/A |
| T3 Bounce (provider simulation) | Owner, own terminal, `sending_access` key: send one message from `ENQUIRY_FROM` to `bounced+r05@resend.dev` (Resend's documented test address: "Simulates the recipient's provider rejecting the email", SMTP 550 5.1.1; https://resend.com/docs/dashboard/emails/send-test-emails). Also `delivered+r05@resend.dev` and `complained+r05@resend.dev` if wanted | The API call returns 200 with an id; the Resend log then shows Bounced (asynchronous). Counts against quota, does not harm reputation | A bounce visible in the log within minutes | PENDING owner |
| T4 Mailbox-side bounce (optional) | Not run: it would need a real invalid address in `ENQUIRY_TO`. Skip; T3 proves the visibility path | | | NOT PLANNED |

Rules: exactly one real enquiry for T1; no load; stop on any failure; record outcomes in this file's table (owner or engineer). Claude does not submit the form, does not send mail and does not read the key.

## 7. Operational alerts

Today there are NO bounce or delivery alerts. The app logs only `accepted` at acceptance time.

| Option | Needs new code | Notes | Status |
| --- | --- | --- | --- |
| Manual daily check (recommended now) | No | Section 7a | proposed |
| Resend webhook for `email.bounced`, `email.complained`, `email.delivery_delayed` (also `email.failed`, `email.suppressed`) | **Yes, a new endpoint: OPTIONAL post-launch** | Event types verified at https://resend.com/docs/dashboard/webhooks/event-types. Free plan allows 1 endpoint | not built |
| Resend/Vercel built-in alerting on these events | Unknown | Not read; UNVERIFIED | UNVERIFIED |

Smallest webhook design (not built, owner approval and a separate change needed): `POST /api/resend-webhook`; read the RAW body; verify the Svix headers `svix-id`, `svix-timestamp`, `svix-signature` with `RESEND_WEBHOOK_SECRET` via the Resend SDK or `svix` (https://resend.com/docs/dashboard/webhooks/verify-webhooks-requests); on failure 400; on success log only `{scope:"resend_event", type, email_id}` and answer 200; store nothing; never log addresses or bodies. Someone must still read the log or a log drain: retry and timeout behaviour of Resend's webhook delivery was not found in the page read (UNVERIFIED). Cost: one route, one Secret variable, tests.

### 7a. Manual daily check (about 3 minutes)

1. Resend, Emails: filter by status other than Delivered for the last 24 h (free-plan retention is 30 days). Look for Bounced, Complained, Delayed, Failed.
2. Vercel, project, Runtime Logs for the last 24 h, search `"scope":"enquiry"`: count `accepted`; look for `delivery_failed`, `delivery_uncertain_*`, `rate_limited_*`, `rate_limit_unavailable`, `dedup_unavailable`. Runtime log retention is 1 hour on Hobby and 1 day on Pro (https://vercel.com/docs/plans/hobby, last_updated 2026-11-12), so on Hobby this check cannot be done daily from Vercel; another reason a Pro plan or a log drain matters.
3. Reconcile: Resend delivered count for `Website enquiry JS-` subjects against `accepted` log lines; mailbox shows the same refs.
4. Any `delivery_uncertain` ref: search the mailbox for the ref to see whether it arrived.

## 8. The `send.jolusecurity.com` DNS note (from operational-readiness.md section B)

Observed 2026-11-26: `send.jolusecurity.com` is a CNAME to `send.forge.rmta.net` with MX `10 feedback.forge.rmta.net`, not the Amazon SES feedback host Resend has historically issued. The existing note stands: confirm in the Resend account that this record belongs to the Resend domain before relying on it; do NOT change it. Not re-checked today (the public-resolver lookup was not possible from this environment; UNVERIFIED for 2026-11-30). If the records do not belong to Resend, T1's `Authentication-Results` and Return-Path check will expose it.
