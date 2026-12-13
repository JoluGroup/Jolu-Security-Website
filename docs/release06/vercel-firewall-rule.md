# Vercel firewall rule design for `POST /api/enquiry` (lane OPS6)

Prepared 2026-12-07. DESIGN ONLY. **NOT ACTIVATED.** Nothing was created, saved or published in Vercel; no Vercel account was opened. Facts from official pages read 2026-12-07 (dates are the page's `last_updated`): https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting (2026-08-28), https://vercel.com/docs/vercel-firewall/vercel-waf/custom-rules (2026-09-10), https://vercel.com/docs/vercel-firewall/vercel-waf/usage-and-pricing (2026-06-16), https://vercel.com/docs/plans/hobby (2026-11-12). Anything not on those pages is UNVERIFIED. Builds on `docs/enquiry/quota-exhaustion.md` option F and `docs/release05/upstash-capacity.md` section 7.

## 1. Rule specification (dashboard fields)

Dashboard path (rate-limiting page): project, Firewall, Configure, **+ New Rule**.

| Field | Value | Basis |
| --- | --- | --- |
| Name | `enquiry-post-rate-limit` | free text |
| If condition 1 | Request Path **Equals** `/api/enquiry` | page example uses Request Path Equals for one API route |
| If condition 2 (AND) | Request Method **Equals** `POST` | "All conditions must be true"; method is a request parameter (field list at /docs/vercel-firewall/vercel-waf/rule-configuration was not read: UNVERIFIED that the label is exactly "Request Method") |
| Then | **Rate Limit** | first-time creation shows a "Rate Limiting Pricing" dialog to confirm |
| Algorithm | **Fixed Window** | the only algorithm on Hobby and Pro; Token Bucket is Enterprise |
| Time window | **600 s** (10 minutes) | Hobby and Pro window range 10 s to 10 min |
| Request limit | **5** initially | see section 5 |
| Key | **IP** | IP and JA4 Digest are the keys on Hobby and Pro; User Agent and header keys are Enterprise (or Pro Priority projects) |
| Follow-up action | Stage 1 **Log**; stage 2 **Too Many Requests (429)** | page: the 429 is the default; Log, Deny (403), Challenge are the alternatives; Log "will not perform any blocks" |
| Persistent action | none initially | "Persistent Actions" (time-based IP block after a deny or rate limit) are Enterprise and Pro; no timeframe is set by default |
| Publish | Save Rule, Review Changes, Publish | the page: changes apply to production without redeployment |

A rate-limit rule needs a follow-up action (custom-rules page: "include a follow-up action that logs, denies, challenges, or returns a 429 response"). Do not choose **Challenge** for this path: the form submits with `fetch` and expects JSON (`components/enquiry-form.tsx` parses the body and shows a generic error if it cannot), so a browser challenge page cannot be solved by that request (inference, UNVERIFIED). Prefer 429. The form's behaviour on Vercel's own 429 body (not the app's JSON) is untested: it takes the `.json().catch(() => null)` path and shows its generic failure message with the details kept in the form (code read, not run). Observe this once on a preview-less test after enforcement, using the owner's browser.

Plan limits (VERIFIED): Hobby 3 custom rules of which 1 may be a rate-limit rule, rate limiting includes 1,000,000 allowed requests; Pro 40 rules, rate limiting "Usage-based" and "Regional" priced (the unit price is not on the pages read: UNVERIFIED); custom rules themselves are free on all plans. WAF-denied, challenged or rate-limited traffic "does not incur CDN Requests or Fast Data Transfer". `vercel.json` `routes` with `mitigate` can only express `deny` or `challenge`, so this rule has to be created in the dashboard (or the REST API: schema not read, UNVERIFIED).

Fixed-window caveat for the owner: counters are tracked "on a per-region basis"; traffic with one key in several regions can exceed the configured limit in each region. A burst can also straddle two adjacent windows (up to 2 x 5 = 10 across a boundary).

## 2. Why it complements, and does not replace, the application limits

All of the following are read from `lib/enquiry/rate-limit.ts`, `lib/enquiry/dedup.ts`, `app/api/enquiry/route.ts` and `docs/enquiry/daily-limit.md`.

| Control | Where | What it stops | What it cannot stop |
| --- | --- | --- | --- |
| Edge rate limit (this rule) | Vercel, before the function runs | One IP flooding: the request costs no function invocation and no Redis command | A distributed flood (many IPs); anyone reaching `*.vercel.app` is also covered (rules are project-wide), but counters are per region |
| Per-client limit 5 per 600 s | App | A single client identity | INACTIVE while `ENQUIRY_TRUSTED_PROXY` is unset or `none`: every visitor shares one identity and no client counter is read or written |
| Site-wide hourly 30 per 3600 s and daily 80 per 86400 s | App, Redis, one atomic script | The email volume and cost: at most 30 per hour and 80 per 24 h reach Resend | Lockout: valid-looking varied enquiries can use all the slots for up to 24 h |
| Redis fail-closed | App | Any Redis error or exhausted quota gives 503, nothing is sent | A lost real enquiry (no queue) |
| Dedup (10 min lock/state) | App | Double-submits and retries do not send twice or spend slots | Varied content |
| Validation, honeypot, referral validation, 16 KiB body cap, origin check | App, before any Redis call | Junk costs 0 Redis commands | Spend of function invocations |
| Resend limits | Provider | 100/day free, 10 requests/s | n/a |

The edge rule protects what the app cannot see cheaply: the function invocation and, above all, the Redis commands burned by refused requests. It does not replace the application caps because (1) rules are project configuration that can be disabled or mis-scoped, (2) edge counters are per region and approximate, (3) it cannot protect the email caps for a distributed attacker, and (4) the caps are the last line before Resend. Keep both.

## 3. Arithmetic: how it limits abuse-related Redis consumption

Per-request Redis cost in the default shared mode (`ENQUIRY_TRUSTED_PROXY` unset or `none`; derived in `upstash-capacity.md` section 2 from the code and Upstash's billing rule: EVAL = 1 + one per internal call, transaction of N = N + 2):

| Request outcome | Redis commands | Where it is decided |
| --- | --- | --- |
| Blocked at the edge by this rule | **0** | before the function |
| Junk (fails validation, honeypot, oversize, cross-origin) | 0 | in the function, before any Redis call (but one invocation) |
| Valid-looking, refused because the hourly or daily cap is reached (429) | **16** (dedup claim 4 + admit refused 7 + release 5) | in the function |
| Accepted | 22 (20 if both counters are new) | |

Free-tier headroom after the legitimate maximum (54,560 per 31 days) is 445,440 commands = 27,840 capped requests per month.

Single-IP flood of valid-looking varied enquiries once the caps are full:

| Rate | No edge rule | Edge rule 5 per 600 s per IP |
| --- | --- | --- |
| 1 request/second (2,678,400 per 31 days) | 16 commands/s, 500,000 exhausted in about 8.7 hours | at most 5 per 600 s reach the app, 0.83% of the requests: 80 commands per 10 min = 11,520 per day, **357,120 per 31 days**; 500K is not reached by this IP alone |
| 10 requests/second | exhausted in about 52 minutes | the same 357,120 per 31 days (the limit, not the attack rate, sets the cost) |

Worst case for one IP that stays exactly at the limit all month: 5 x 6 x 24 = 720 requests per day x 31 = 22,320 requests x 16 = 357,120 commands (71% of the 500K free quota). Tighter limits cut this proportionally (3 per 600 s: 214,272; 2 per 600 s: 142,848; each plus the legitimate load of up to 54,560). Therefore the edge rule bounds a SINGLE attacker but not a distributed one: k such IPs multiply the figure by k (k = 2 already approaches the quota). The honest statement is "the rule removes the cheap single-source flood; a distributed attacker still needs the owner's alert and, if necessary, Vercel Attack Challenge Mode (https://vercel.com/docs/vercel-firewall/attack-mode, not read: UNVERIFIED) or a temporary tighter limit". Phone and WhatsApp remain the visitor fallback.

### The `ENQUIRY_TRUSTED_PROXY` interplay (value UNKNOWN)

The engineering handover reports that `ENQUIRY_TRUSTED_PROXY` exists in Vercel Production; its value was never read (UNKNOWN). The code (`lib/enquiry/client-ip.ts`): unset, unknown text or `none` is shared mode; `vercel` keys by `x-vercel-forwarded-for`/`x-real-ip`; `forwarded-for:<N>` uses the Nth entry from the right.

| Mode | Extra cost | Consequence with the edge rule |
| --- | --- | --- |
| Shared (`none` or unset) | none | Table above applies. Per-client limit inactive; the edge rule is the only per-source control |
| `vercel` (or `forwarded-for:N`) | +11 per request that reaches the limiter (client peek 6 + hit 5): capped request 27 instead of 16, accepted 33 instead of 22 | One IP at the edge limit: 720 x 27 = 19,440 per day = **602,640 per 31 days (above 500K)**. The per-client app limit (5 per 600 s) equals the edge limit so it adds cost without adding protection. Also, `docs/enquiry/trusted-client-ip.md` says do not enable it unless DNS is direct (no orange cloud) and the header test was done; behind Cloudflare's proxy all visitors collapse to one key |

Recommendation: the owner reads the value (a Config value, not a secret) and reports only that value. Expected and recommended: unset or `none`. If it is `vercel`, either set it to `none` and redeploy, or complete the three conditions in `trusted-client-ip.md` before launch and re-run the arithmetic with 27 per capped request.

## 4. Recommended initial thresholds and rationale

| Parameter | Initial | Rationale |
| --- | --- | --- |
| Limit and window | 5 per 600 s per IP | Mirrors the app's documented per-client default (5 per 10 minutes), the owner-proposed figure in `quota-exhaustion.md`; a legitimate visitor submits once, retries after a validation or network error at most a few times; the 5th gives room for a corrected form |
| Counting | all POSTs, not only successful ones | response conditions are Enterprise or Priority only (UNVERIFIED for this plan); not needed |
| Key | IP | the only practical key on Hobby and Pro besides JA4 |
| Concern: shared IPs | offices, schools and mobile carrier NAT can place many real visitors behind one IP (an inference for Kenyan mobile networks: UNVERIFIED). 5 per 10 minutes per IP is generous for enquiries (low volume), but the Log phase must look for legitimate bursts from one IP | |
| Tighten later | 3 per 600 s if Log shows no legitimate IP above 2 | cuts the single-IP worst case from 357K to 214K |
| Do NOT | enable persistent actions initially | a time-based block on a shared IP could lock out unrelated visitors; revisit after observation |

## 5. Rollout

| Stage | Action | Exit criterion | Who |
| --- | --- | --- | --- |
| 0 | Prerequisite: production deployment exists (rule applies to production traffic); read `ENQUIRY_TRUSTED_PROXY` | value recorded | owner |
| 1 Log | Create the rule with action Log; Publish | rule appears in the Firewall overview traffic grouping (best practice: observe the 10-minute live traffic first) | owner |
| 2 Test in Log | Owner submits two or three test requests from one network (for example the real form once, then `curl -s -o /dev/null -w "%{http_code}\n" -X POST https://<production-host>/api/enquiry -H "content-type: application/json" -d "{}"` six times; the empty body is a junk request: 400 from the app, 0 Redis commands, no email); confirm the 6th appears as matched in the Firewall view while still answering 400 | counts match | owner + engineering |
| 3 Observe | Keep in Log for at least 7 days after launch (or until 50 real enquiries, whichever is later); read the matched-request panel daily | no legitimate IP above the limit; note any trailing-slash variant `/api/enquiry/` in the traffic (the rule matches the exact path; a variant, if the app serves one, would need a second condition: UNVERIFIED) | owner + engineering |
| 4 Enforce | Change the action to Too Many Requests (429); Save, Review Changes, Publish | the 6th curl in 10 minutes returns 429 from Vercel, the real form still works once | owner |
| 5 Post-enforce | Watch the Firewall view and Upstash counter for the first 48 hours; compare accepted enquiries in logs against Resend | no legitimate enquiry lost | engineering |

## 6. Rollback

Dashboard: Firewall, Configure, open the rule, set the action back to Log or Disable or Delete the rule, Review Changes, Publish. Custom-rule save, delete and disable "have immediate effect" and need no redeployment (custom-rules page). Effect of rollback: abuse again reaches the function and Redis (section 3 figures). A false positive (a real visitor receives 429) is resolved by switching to Log; the visitor can use phone or WhatsApp meanwhile. A dashboard configuration version history may exist (UNVERIFIED, not read).

## 7. Status

| Item | Status |
| --- | --- |
| Rule design | DESIGN COMPLETE |
| Field names and plan limits | VERIFIED against official pages 2026-12-07; "Request Method" label and REST schema UNVERIFIED |
| Pricing of rate limiting on Pro | UNVERIFIED (shown only as Regional, usage-based) |
| `ENQUIRY_TRUSTED_PROXY` value | UNKNOWN; owner must read |
| Activation | NOT ACTIVATED; needs the owner (project settings) |
| Live proof that Vercel 429 is handled gracefully by the form | PENDING (code read only) |
