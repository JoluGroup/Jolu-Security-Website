# Upstash capacity and cost (Release 05, lane I)

Prepared 2026-11-30. Read-only: no Upstash account was opened, nothing was provisioned or purchased, no command was sent to any database. Provider facts were read from official Upstash pages on 2026-11-30 (the Upstash pages show no "last updated" date). Anything not read from an official page is labelled UNVERIFIED.

Related, not repeated here: `docs/enquiry/quota-exhaustion.md` (the APP's own site-wide cap, not the provider quota), `docs/enquiry/daily-limit.md` (80/day, 30/hour design), `docs/enquiry/upstash-smoke-test.md` (owner smoke test), `docs/enquiry/trusted-client-ip.md`, `docs/release04b/operational-readiness.md` section C.

**The $5 pay-as-you-go budget is a paid FALLBACK, not spending authorisation.** Nothing here authorises adding a payment method, upgrading a database or spending any amount. The owner's approval is required, separately, before any spend.

## 1. Provider limits (VERIFIED from official pages)

| Item | Free tier | Pay-as-you-go (PAYG) | Source |
| --- | --- | --- | --- |
| Commands per month | 500K | $0.20 per 100K, no free allowance stated | pricing page; pricing FAQ |
| Commands per day | No daily limit (the old daily limit is gone; "ERR max daily request limit exceeded" is legacy) | n/a | /docs/redis/troubleshooting/max_daily_request_limit |
| Commands per second | 10,000 | not read for PAYG (UNVERIFIED) | /docs/redis/overall/billing |
| Data size | 250 MB (comparison table says 256 MB) | $0.25/GB, counted on every replica | pricing page |
| Bandwidth | 10 GB per month | free to 200 GB, then $0.03/GB | pricing page |
| Max request size / record | 10 MB / 100 MB | same | pricing page |
| Databases per account | 1 | first 10 free of per-database fee; $0.50/month each after (max 100) | pricing page |
| Regions | Not stated on the pricing page. Global Database lists 14 AWS regions (us-east-1 ... af-south-1, eu-west-1, eu-central-1 Frankfurt, eu-west-2 London); whether a free database can choose its primary region is UNVERIFIED | | /docs/redis/features/globaldatabase |
| Budget | Not available ("only for the pay-as-you-go plan") | Per database; no account-wide budget; email at 70% and 90%; at the cap the database is rate limited, not billed further | pricing page; /docs/redis/overall/billing |
| At the limit | Free: commands "return an exception": `ReplyError: ERR max requests limit exceeded`. It is a HARD STOP of commands, not throttling (throttling is only for the per-second limit). When the monthly count resets is NOT stated (UNVERIFIED) | Emails sent when limits exceeded; "may rate limit depending on the case" | /docs/redis/troubleshooting/max_requests_limit; /docs/redis/help/faq; pricing page |
| Inactivity | Free databases are **archived after a minimum of 30 days of inactivity** (backed up and the instance removed; warning emails first; restorable from the console). What counts as "activity" is UNVERIFIED | Paid plan recommended for long idle periods | /docs/redis/help/faq |
| Payment method | Adding the first payment method moves EVERY free resource on the account to paid; an account with a payment method cannot have free databases | | /docs/redis/overall/billing |

URLs: https://upstash.com/pricing/redis , https://upstash.com/docs/redis/overall/billing , https://upstash.com/docs/redis/help/faq , https://upstash.com/docs/redis/troubleshooting/max_requests_limit (all read 2026-11-30).

### How commands are counted (VERIFIED, https://upstash.com/docs/redis/overall/billing, read 2026-11-30)

- One command = one billable request, over REST or the Redis protocol.
- `EVAL` is billed as ONE command PLUS ONE for every `redis.call` / `redis.pcall` inside the script (a script with a GET and a SET = 3).
- A transaction of N commands is billed N + 2 (MULTI and EXEC count), and this "also applies to transactions sent to the REST API's `/multi-exec` endpoint". A transaction aborted at EXEC is still billed.
- Consequence: the answer to "Lua EVAL as 1 or per internal op" is per internal op. The older assumption of "1 per EVAL" would undercount by 3 to 5x. Every figure below uses the official rule.

## 2. Commands issued per enquiry attempt (from the code)

Code read: `app/api/enquiry/route.ts`, `lib/enquiry/rate-limit.ts` (`upstashHit`, `upstashPeek`, `ADMIT_SCRIPT`), `lib/enquiry/dedup.ts` (`beginDedup`, `FINALIZE_SCRIPT`). Every Redis call goes through `upstashPost`, i.e. one `/multi-exec`.

Building blocks (billed commands):

| Block | Redis content | Billed |
| --- | --- | --- |
| DEDUP claim (`beginDedup`) | `/multi-exec` [SET lock NX EX, GET state] | 2 + 2 = **4** |
| ADMIT (`checkGlobalRateLimit`) admitted, both counters exist | `/multi-exec` [EVAL]: 2 + 1 + script calls (PTTL, GET for each of 2 counters = 4; SET x2, INCR x2 = 4; total 8) | **11** (9 when both counters are new, 10 when one is) |
| ADMIT refused (a cap reached) | 2 + 1 + 4 script calls (two PTTL, two GET; nothing incremented) | **7** |
| FINALIZE with a result (`sent`/`unsure`) | `/multi-exec` [EVAL]: 2 + 1 + calls (GET lock, GET state, SET state, DEL lock = 4) | **7** (6 if a state already exists and is not upgraded) |
| FINALIZE releasing only (duplicate, failed, global refusal) | 2 + 1 + calls (GET lock, DEL lock = 2) | **5** |
| CLIENT peek (trusted-client mode only) | `/multi-exec` [GET, PTTL, GET, PTTL] | 4 + 2 = **6** |
| CLIENT hit (trusted-client mode only) | `/multi-exec` [SET NX EX, INCR, PTTL] | 3 + 2 = **5** |

Per path. "Shared" = `ENQUIRY_TRUSTED_PROXY` unset or `none` (the documented default; every client shares one identity, `checkClientRateLimit` makes no Redis call). "Trusted" = a trusted mode is on (+11 per request that reaches the limiter: peek 6 + hit 5).

| Path (live mode, Redis configured) | HTTP | Shared | Trusted | Derivation |
| --- | --- | --- | --- | --- |
| Junk: bad type/JSON/validation/honeypot/oversize/cross-origin/not configured | 4xx | **0** | 11 | Rejected before any Redis call (global charge happens after validation) |
| Accepted (200) | 200 | **22** (20 if both counters are new) | 33 | DEDUP 4 + ADMIT 11 + FINALIZE sent 7 |
| Duplicate (same enquiry within 10 min) | 200 | **9** | 20 | DEDUP 4 + release 5 (locked then found "sent") |
| In progress (double-click while sending) | 409 | **4** | 15 | DEDUP 4 only |
| Global hourly-limited | 429 | **16** | 6 if the lockout peek catches it, else 27 | DEDUP 4 + ADMIT refused 7 + release 5 |
| Global daily-limited | 429 | **16** | same as above | same script path as hourly |
| Client-limited | 429 | not applicable (inactive) | **11** | peek 6 + hit 5, then refused; counter still increments |
| Provider rejected (4xx) | 502 | **20** | 31 | DEDUP 4 + ADMIT 11 + release 5 |
| Provider uncertain (timeout/5xx/408/409/bad id) | 202 | **22** | 33 | DEDUP 4 + ADMIT 11 + FINALIZE unsure 7; a retry within 10 min costs the same again (21 or 22) |
| Unexpected throw after delivery began | 202 | +7 on top of the path | | `recoverFromUnexpectedError` runs one more FINALIZE |
| Redis unavailable or quota exhausted | 503 | 0 billed (call fails) | | `upstashPost` returns null -> `unavailable` |
| Test mode (previews; Upstash vars present) | 200 | **11** (ADMIT only; 0 if no Upstash vars, memory limiter) | 22 | no dedup, no finalize |

Verification status: counts are derived from reading the code and applying the official billing rule (VERIFIED rule, DERIVED counts). They were NOT measured against a real Upstash database. The owner smoke test or the single live test can confirm them: read the database's command counter in the Upstash console before and after one accepted enquiry; expect +22 (+/- the 2-command difference when counters are new). Mark PENDING until observed.

## 3. Monthly consumption

Maximum legitimate volume: the daily cap (80 per fixed 24 h window) binds before the hourly cap (30/h x 24 = 720). Windows start at the first admitted request and last exactly 24 h, so at most one window per 24 h: **2,400 accepted in 30 days, 2,480 in 31 days**.

| Scenario (31 days) | Enquiries | Commands/enquiry | Commands/month | Share of free 500K |
| --- | --- | --- | --- | --- |
| Hard maximum accepted, shared mode | 2,480 | 22 | 54,560 | 10.9% |
| Same, trusted mode | 2,480 | 33 | 81,840 | 16.4% |
| Maximum, each enquiry also double-submitted once (shared) | 2,480 | 22 + 9 = 31 | 76,880 | 15.4% |
| Realistic (assumption, UNVERIFIED): 3 enquiries/day | 93 | 22 | 2,046 | 0.4% |

Abuse (valid-looking, varied enquiries that pass validation; the shared cap cannot stop these, see `quota-exhaustion.md`). Once a cap is reached each costs **16** commands (shared). Headroom after the legitimate maximum is 500,000 - 54,560 = 445,440 commands = 27,840 such requests per month, about one every 96 seconds.

| Sustained abuse rate | Requests in 31 days | Commands | Free 500K exhausted after |
| --- | --- | --- | --- |
| 1 per 10 min | 4,464 | 71,424 | not exhausted |
| 1 per min | 44,640 | 714,240 | about 21 days (with legit load) |
| 1 per second | 2,678,400 | 42.9M | 8.7 hours (500,000 / 16 / 3,600) |
| 10 per second | 26.8M | 428M | 52 minutes |

Trusted mode does not rescue the quota: a flooding client still costs 6 (lockout peek) to 11 (client-limited) commands per request, and every request reaches the function. Only an edge rule that blocks before the function runs avoids Redis cost (section 7).

PAYG arithmetic (FALLBACK only, not authorised): $0.20 per 100K. Legitimate maximum 54,560 commands = $0.11 per month. Abuse at 1 req/s, 42.9M commands = $85.8 uncapped. The $5 budget equals 2.5M commands (5 / 0.20 x 100K), reached after 156,250 abusive requests (43 hours at 1/s), then the database is rate limited. So neither tier survives a sustained flood; PAYG only delays it and bounds the bill.

## 4. Storage footprint (key patterns from the code)

| Key | Written by | TTL | Value | Approx. size |
| --- | --- | --- | --- | --- |
| `enquiry:rl:global` | ADMIT | 3600 s (fixed, set once) | counter | under 100 B |
| `enquiry:rl:global:day` | ADMIT | 86400 s | counter | under 100 B |
| `enquiry:rl:c:<32 hex>` | CLIENT hit (trusted only) | 600 s | counter | about 100 B each |
| `enquiry:dd:s:<32 hex>` | FINALIZE | 600 s | `sent:JS-YYYYMMDD-XXXXXXXXXXXX` | about 100 B |
| `enquiry:dd:l:<32 hex>` | DEDUP claim | 30 s, deleted on finalize | 33-char owner token | about 100 B |

No visitor data is stored (HMAC hashes only). Everything expires: steady state is a few hundred bytes; even 100,000 concurrent keys would be about 10 MB, versus 250 MB. Storage is not a constraint. Bandwidth: the two scripts are about 0.85 KB and 0.45 KB of text per call (measured from the source), so about 2 KB per accepted enquiry; 2,480 enquiries is about 5 MB, and 31,250 abuse requests about 70 MB, against 10 GB. Request size (10 MB) is irrelevant.

## 5. Behaviour when the provider quota is exhausted or the database is archived

DERIVED from code plus the official error behaviour: Upstash answers with an exception; `upstashPost` returns null for a non-OK response or any `error` item; callers map this to `unavailable`.

| Situation | App result | Email sent? | Commercial consequence |
| --- | --- | --- | --- |
| Monthly commands exhausted (free) | every valid enquiry: 503 `unavailable` ("nothing was sent"); junk still 4xx | No | Real enquiries are LOST (visitor is told honestly and offered phone and WhatsApp), until the quota resets (timing UNVERIFIED) or an upgrade |
| Database archived after 30+ days idle | same 503 until a new database is restored and the two env vars changed | No | A quiet month could lock out the first enquiry; a real risk for a low-traffic site |
| Upstash outage | same | No | same |
| Budget reached on PAYG | rate limited: same 503s | No | same |

This is fail-closed by design: a lost enquiry is never reported as success (no false "accepted"). The cost is a lost lead, not a wrong answer. A lost enquiry is not recoverable by the app (no queue). Mitigations: phone and WhatsApp on the form (already), alerts (section 7), keep-alive for the idle-archive risk (section 8).

## 6. Preview and production isolation

- Free tier allows ONE database, so a separate preview database is impossible without a payment method. It is also unnecessary: previews run `ENQUIRY_DELIVERY=test` + `ENQUIRY_ALLOW_PRODUCTION_TEST=true` and, with NO Upstash variables, use the in-memory limiter and send nothing (`.env.example`). The key names are identical across environments (`enquiry:rl:*`, `enquiry:dd:*`), so sharing one database between preview and production would mix counters. Do not give the Preview scope the Upstash variables.
- Recommendation (Vercel env scopes): `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` scoped to **Production only**, token stored as a Secret (Vercel's write-only type, formerly "Sensitive"; https://vercel.com/docs/environment-variables/sensitive-environment-variables, last_updated 2026-08-28). Preview and Development: none.
- If the owner later approves PAYG: separate databases for production and preview are then possible (first 10 databases carry no per-database fee), each with its own $5 budget (budgets are per database). Smoke test (`upstash-smoke.mjs`) goes against a throwaway or the production database per its own doc.
- Secret handling: the owner creates the database and pastes the values into Vercel. Claude never sees or asks for the URL or token.

## 7. Monitoring and alerts

| Capability | Status |
| --- | --- |
| Email at 70% and 90% of the budget | VERIFIED, PAYG only (billing and pricing pages) |
| Email when limits are exceeded | VERIFIED for PAYG ("We send email notifications when limits are exceeded"); free-tier exceed notification UNVERIFIED |
| Warning emails before free-database archival | VERIFIED (FAQ) |
| Console usage/metrics graphs; free-tier alert thresholds; Prometheus/Datadog export | UNVERIFIED (the monitoring docs page could not be read) |
| Per-API-call metrics | None: Upstash does not expose them ("we do not expose any metrics specific to API calls") |

What to configure (owner, console): a contact email Upstash reads; check the Usage tab weekly; if PAYG is ever approved, set the $5 budget on each database before sending traffic and confirm the 70%/90% emails reach the owner. Complement (owner action, no code): a Vercel WAF rate-limit rule on `POST /api/enquiry`, evaluated before the function (WAF rate limiting is on all plans; Hobby: 1 rule per project; Pro: 40; window 10 s to 10 min, fixed window, counted per region; https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting, last_updated 2026-08-28). A request blocked at the edge costs no Redis commands. Suggested: 5 requests per 10 minutes per IP, action Deny or Challenge, first in Log mode.

## 8. Recommendation

| Question | Answer |
| --- | --- |
| Is the free tier suitable for the configured caps? | **Yes for legitimate load.** Hard maximum 54,560 commands/month (10.9% of 500K; 16.4% trusted; 15.4% with double-submits). Realistic load is under 1%. Storage and bandwidth are negligible. |
| Does it protect against abuse? | **No, on any tier.** About one valid-looking request per 96 s consumes the headroom; 1 req/s exhausts 500K in 8.7 h. The defence is the Vercel WAF rule, not Upstash. |
| What fails on quota exhaustion? | Enquiries (503, honest, nothing sent). Not false success. |
| Hidden risk | Free database archived after 30 days of inactivity. Mitigate: owner calendar reminder to submit nothing but to check the console monthly; or accept that a quiet site must be re-checked; or a keep-alive. A keep-alive is new code or an external scheduler = NOT part of this lane, owner decision. A paid plan is the vendor's own recommendation for long idle periods. |
| Adopt now | Free tier, one production database, Production-scoped Secret values, WAF rule, no payment method on the Upstash account (a payment method converts all free resources to paid). |
| PAYG $5 budget | Paid FALLBACK only if the free tier proves insufficient or archival bites. Needs separate owner spending authorisation. |

Status: free-tier limits VERIFIED; command counts DERIVED (PENDING measurement); alerts on free tier UNVERIFIED; provisioning BLOCKED on owner sign-in.
