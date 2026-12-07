# Release 06 consolidated operational activation checklist (lane OPS6)

Prepared 2026-12-07. READ-ONLY, DOCUMENTATION ONLY. No account was signed in to, nothing was provisioned, purchased, activated, changed or sent, and no command was run against any provider. Provider facts were read from official pages on 2026-12-07 (dates and URLs cited); anything not read from an official page is labelled UNVERIFIED. Status words: VERIFIED (read from an official page or the code), PENDING, BLOCKED (needs the owner), NOT AUTHORISED (spend or a live change nobody has approved).

Builds on, and does not duplicate: `docs/release05/{upstash-capacity,resend-delivery,hosting-and-dns,github-governance,launch-checklist-r05}.md`, `docs/release04b/{operational-readiness,legacy-containment-runbook}.md`, `docs/enquiry/*.md`, `docs/management/engineering-checklist.md`. Order of steps and gates: `launch-sequencing.md`. Edge rule detail: `vercel-firewall-rule.md`. One request to the owner: `owner-action-request.md`.

Standing rules: (1) Secrets are created and pasted by the owner into the provider or Vercel; Claude never sees, asks for or logs a value. (2) Spending of any kind is NOT authorised by this document. (3) Preview protection stays on. (4) A merge to `main` is production-affecting (Vercel builds production from `main`). (5) Evidence is recorded as status codes, names, counts and screenshots without secrets.

---

## A. Resend (enquiry delivery)

Existing detail: `docs/release05/resend-delivery.md` (sections 2 to 7). Code facts re-read 2026-12-07: `lib/enquiry/deliver.ts` reads `RESEND_API_KEY`, `ENQUIRY_FROM`, `ENQUIRY_TO`; `.env.example` says `ENQUIRY_FROM` must be on a domain verified in Resend; live mode never sends without `ENQUIRY_DELIVERY=live`.

| ID | Item | Owner action | Engineering action | Prerequisites | Verification evidence | Rollback | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A1 | Resend account and sending domain | Sign in; confirm the account is the company's; confirm `jolusecurity.com` (or a sending subdomain) is verified in THIS team, and that the existing `resend._domainkey` and `send.jolusecurity.com` records belong to it (observed 2026-11-26: `send` CNAME to `send.forge.rmta.net`, MX `10 feedback.forge.rmta.net`, not the host Resend has historically issued) | None. Do not edit any DNS record | Cloudflare read access or the Resend domain page | Screenshot of the domain page showing Verified; list of the records Resend expects vs the zone export | Do not change records; if they do not belong to this team, stop and decide (owner) before any key is created | BLOCKED owner sign-in; record ownership UNVERIFIED |
| A2 | Dedicated Security API key | Create a NEW key, e.g. name `jolu-security-production`, permission `sending_access`, restricted to the `jolusecurity.com` domain. Do NOT reuse `jolu-machineries-api-staging` (another site's staging key) | None | A1 | Key list shows name, permission "Sending access", domain; the value is never displayed again (https://resend.com/docs/dashboard/api-keys/introduction) | Delete the key in Resend (a key unused for 30 days should be deleted, same page); production then fails closed with 503, nothing is sent | PENDING owner. `sending_access` and domain restriction VERIFIED against https://resend.com/docs/api-reference/api-keys/create-api-key (read 2026-11-30; not re-read 2026-12-07) |
| A3 | Sender and recipient decision | Approve `ENQUIRY_FROM` (proposal `enquiries@jolusecurity.com`, a PROPOSAL not a repo fact) and name the `ENQUIRY_TO` mailbox (management questionnaire A05). Name a second recipient on a DIFFERENT mail provider while the HostPinnacle to Namecheap migration is unfinished (see G, F) | None | Management answer A05 | Written decision in the owner's records, no secret involved | Change the variable and redeploy | PENDING management |
| A4 | Install in Vercel | In Vercel project settings, Environment Variables: add `RESEND_API_KEY` as type **Secret** (write-only after saving), target **Production only** (untick Preview and Development; Vercel now allows Secrets in Development, so untick it deliberately). Confirm `ENQUIRY_DELIVERY=live`, `ENQUIRY_FROM`, `ENQUIRY_TO` are set in Production as **Config**. Leave Preview as `ENQUIRY_DELIVERY=test` + `ENQUIRY_ALLOW_PRODUCTION_TEST=true` with NO Resend or Upstash variables. Redeploy after setting (new values apply only to new deployments) | Provide the variable list; check only that the NAMES exist (never the value). Production redeploy is itself production-affecting: see `launch-sequencing.md` step 4 | A2, A3 | Variable list screenshot with the Secret label and Production-only scope (https://vercel.com/docs/environment-variables/sensitive-environment-variables, last_updated 2026-08-28) | Remove or blank the variable and redeploy: endpoint returns 503 `not_configured` (safe) | PENDING owner. Reported state of the 7 variables was never verified in Vercel (`resend-delivery.md` section 4) |
| A5 | Plan and quota check | Read the plan on the Resend account. Free: 3,000 emails/month, 100/day (https://resend.com/pricing, read 2026-11-30; not re-read) | None | A1 | App maximum is 80 accepted per 24 h window, under 100/day. Test and bounce-simulation emails count against the quota | n/a | VERIFIED arithmetic; no purchase needed |
| A6 | Delivery verification (T1, T1c) | Present in an approved window; submit ONE obviously-test enquiry through the live form on the production deployment (its `*.vercel.app` URL, before DNS change), consent ticked, to the approved mailbox; then submit the identical enquiry again | Prepare the evidence sheet; read Vercel runtime log lines (no visitor data) | A4 redeploy done; Upstash done (B); `ENQUIRY_TRUSTED_PROXY` value read (B8) | (a) HTTP 200 `{ok:true, ref:"JS-...", state:"accepted"}`; (b) log `{"scope":"enquiry","outcome":"accepted"}`; (c) Resend Emails log shows Delivered with a message id; (d) mailbox receipt, subject `Website enquiry <ref>`; (e) received headers: From = `ENQUIRY_FROM`, Reply-To = visitor, `spf=pass`, `dkim=pass` (d=jolusecurity.com), `dmarc=pass`. Duplicate: 200 with same ref, `duplicate:true`, no second email in Resend | None possible once sent; stop on any failure; set `ENQUIRY_DELIVERY` back to unset to fail closed | PENDING owner window |
| A7 | Rejection verification | Owner, in own terminal with the new key (never pasted in chat): `GET https://api.resend.com/domains` should answer 401 `restricted_api_key`; a send with a `from` on an unverified domain should answer 403 `validation_error` (error names at https://resend.com/docs/api-reference/errors, read 2026-11-30) | The app's `rejected` to 502 mapping is covered by unit tests; do NOT set a wrong key on production to test it live | A2 | Status code and error name only | n/a | PENDING owner |
| A8 | Bounce and delivered simulation | Owner, own terminal, `sending_access` key: send from `ENQUIRY_FROM` to `delivered+r06@resend.dev` and `bounced+r06@resend.dev` (documented test addresses; `bounced` simulates SMTP 550 5.1.1 "Unknown User"; `complained+...` and `suppressed@resend.dev` also exist; labels after `+` work except for `suppressed`; test emails count against quota; https://resend.com/docs/dashboard/emails/send-test-emails, read 2026-12-07) | None | A2 | API returns 200 with an id; the Resend log then shows Delivered / Bounced asynchronously | n/a | PENDING owner |
| A9 | Monitoring and alerts | Daily manual check for the first two weeks (about 3 minutes): Resend Emails filtered to non-Delivered; Vercel runtime logs for `"scope":"enquiry"` outcomes `accepted`, `delivery_failed`, `delivery_uncertain_*`, `rate_limited_*`, `rate_limit_unavailable`, `dedup_unavailable`; reconcile refs with the mailbox | Optional bounce webhook (`email.bounced`, `email.complained`, `email.delivery_delayed`) needs a NEW route and a Secret: separate change, owner approval | Runtime log retention is 1 hour on Hobby and 1 day on Pro (https://vercel.com/docs/plans/hobby, last_updated 2026-11-12): on Hobby the daily log check is not possible | Dated entries in the owner's log | n/a | PENDING; webhook NOT BUILT |
| A10 | Never expose secrets | Keys only in Vercel (Secret) and the owner's password manager; rotate by editing the Secret with a new value and redeploying; revoke the old key in Resend | Secret scan is part of CI and the release review; no value in docs, commits, chat or logs | n/a | `git grep` for `re_` key prefixes returns nothing (engineering check, repo only) | Revoke the key at once if exposed | Standing |

## B. Upstash (durable rate limiting)

Existing detail: `docs/release05/upstash-capacity.md`. Provider facts re-checked 2026-12-07.

Free-tier quotas (pricing page https://upstash.com/pricing/redis, read 2026-12-07 via stored copy): 500K commands per month; 250 MB data (the comparison table on the same page says 256 MB: inconsistent, immaterial); max 10,000 commands per second; 10 GB bandwidth per month; "A free account can have 1 database"; no daily command limit stated on this page; "Budget is only available for the pay-as-you-go plan". Pay-as-you-go: $0.20 per 100K commands, $0.25 per GB, bandwidth free to 200 GB then $0.03/GB. Archival (https://upstash.com/docs/redis/help/faq, read 2026-12-07): "Free tier databases are archived after a minimum of 30 days of inactivity"; several warning emails first; archival "means backing up user data and removing the database instance"; data can be restored into a new database from the console. The page does NOT define what counts as activity.

| ID | Item | Owner action | Engineering action | Prerequisites | Verification evidence | Rollback | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| B1 | Free-tier verification | Before creating anything, read the Upstash pricing page once more at creation time and screenshot the free-plan card (limits can change). Do NOT add a payment method: the first payment method moves every free resource on the account to paid (https://upstash.com/docs/redis/overall/billing, read 2026-11-30) | None | Owner sign-in | Screenshot of free plan, database count 1 | Delete the database | BLOCKED owner. Limits VERIFIED 2026-12-07 |
| B2 | Create ONE production database | Create one free database; region choice recorded (feeds the privacy notice provider table, engineering checklist E03). Paste `UPSTASH_REDIS_REST_URL` as Config and `UPSTASH_REDIS_REST_TOKEN` as **Secret**, **Production only**, into Vercel. Nothing in Preview or Development | Provide the variable names | B1 | Variable list with scopes; after redeploy, a valid enquiry no longer returns 503 `not_configured` | Remove both variables and redeploy: fail closed 503. Delete the database | BLOCKED owner |
| B3 | Commands per enquiry | n/a | Counts are DERIVED from the code and the official billing rule (EVAL = 1 + one per internal `redis.call`; a transaction of N = N + 2). Per path, shared-identity mode: junk 0; accepted 22 (20 if both counters are new); duplicate 9; in progress 409 = 4; hourly or daily limited 429 = 16; provider rejected 502 = 20; provider uncertain 202 = 22; Redis unavailable 0 billed. Trusted mode adds 11 to every request that reaches the limiter | Measure once: owner reads the console command counter before and after the single T1 enquiry and records the delta (expect +22, or +20) | A6 | Recorded delta | n/a | DERIVED; measurement PENDING |
| B4 | Monthly consumption at the caps | n/a | Legitimate hard maximum: the daily cap (80 per fixed 24 h) binds before the hourly (30 x 24 = 720), so at most 2,480 accepted in 31 days x 22 = **54,560 commands (10.9% of 500K)**; trusted mode 81,840 (16.4%); with every enquiry double-submitted once 76,880 (15.4%). Realistic 3 per day = about 2,046 (0.4%). Abuse once the caps are reached costs 16 per request: headroom 445,440 commands = 27,840 requests per month (one per 96 s); 1 request per second exhausts 500K in 8.7 hours. Storage (a few hundred bytes steady state) and bandwidth (about 2 KB per enquiry) are not constraints | Edge limit in `vercel-firewall-rule.md` is the only defence against the abuse case | n/a | Table reproduced from `upstash-capacity.md` section 3; arithmetic re-derived | n/a | DERIVED |
| B5 | Inactivity archival: policy and prevention | Decide (owner): (a) calendar check of the Upstash console at day 20 of any quiet period; (b) accept the risk; (c) approve a paid plan (the vendor's own recommendation for long idle periods; separate spending authorisation); (d) approve the keep-alive design below | Keep-alive: DESIGN ONLY, see below | n/a | Archival warning emails reach a monitored mailbox | Restore from the console backup into a new database, replace the two variables, redeploy | PENDING decision. What counts as activity: UNVERIFIED |
| B6 | Preview and production separation | Do not give the Preview or Development scopes any Upstash variable. Previews run `ENQUIRY_DELIVERY=test` with the in-memory limiter, send nothing, and cannot mix counters (key names `enquiry:rl:*`, `enquiry:dd:*` are identical across environments, so one shared database would mix them) | Confirm the variable scopes list | B2 | Scope column shows Production only | n/a | PENDING |
| B7 | Quota exhaustion behaviour | None | Free tier at the monthly limit: commands "return an exception" (`ERR max requests limit exceeded`), a hard stop, not throttling; the monthly reset date is NOT stated (UNVERIFIED). App behaviour: every VALID enquiry gets 503 `unavailable` ("nothing was sent", phone and WhatsApp offered), junk still 4xx, no email, no queue, the enquiry is lost (fail closed by design, never a false success) | n/a | Unit tests cover the fail-closed path | Upgrade or wait | VERIFIED (code) |
| B8 | `ENQUIRY_TRUSTED_PROXY` value | Read the variable's VALUE in Vercel Production (it is a Config value, not a secret) and tell engineering. Expected: unset or `none`. If it is `vercel`, see `vercel-firewall-rule.md` section 6 | None | Owner sign-in | Value recorded | Set to `none` or delete, redeploy | PENDING. Reported to exist; value UNKNOWN |
| B9 | Monitoring | Free tier: no budget feature; free-tier exceed notification UNVERIFIED. Weekly look at the Usage tab; ensure the account email is monitored (archival warnings). If PAYG is ever approved: per-database budget, emails at 70% and 90% | None | n/a | Dated weekly note of the command counter | n/a | PENDING |

### B5 design: keep-alive that does not touch the enquiry path (DESIGN ONLY, not built, not approved)

Goal: generate Upstash "activity" without consuming enquiry counters or dedup keys. Because the vendor does not define activity (UNVERIFIED), the design must be validated empirically.

| Option | How | Cost | Risk |
| --- | --- | --- | --- |
| 1. Manual (recommended first) | Owner opens the Upstash console Data Browser monthly and runs one `PING`. Whether console use counts as activity is UNVERIFIED | 0 | Human forgetfulness; unproven that it counts |
| 2. Separate scheduled job | A Vercel Cron Job (or GitHub Actions schedule) calls a NEW read-only route such as `/api/keepalive` that runs one `PING` against the same database using a distinct key prefix for any write (e.g. `keepalive:ts`, TTL 40 days) and never reads or writes `enquiry:*` keys. One call per week = about 5 commands per month (under 0.002% of 500K). Hobby cron is limited (UNVERIFIED, not read), Pro is not a constraint | New code, tests, a Secret (`CRON_SECRET`), and a firewall exclusion if a deny rule is ever added for the path (custom rules can block cron requests; https://vercel.com/docs/vercel-firewall/vercel-waf/custom-rules, read 2026-12-07) | A new public route: must be authenticated, must not be reachable by the enquiry rate-limit path, must not log secrets |
| 3. Paid plan | Vendor-recommended for long idle periods | PAYG $0.20 per 100K; first payment method converts everything to paid | Needs spend authorisation |

Never use the enquiry endpoint as a keep-alive (it spends the site-wide caps and sends email in live mode). Acceptance criterion for any option: after 30+ days the database is still present; until proven, keep the calendar check.

## C. Vercel firewall

Full design in `docs/release06/vercel-firewall-rule.md`. Summary for this checklist:

| ID | Item | Owner action | Engineering action | Prerequisites | Verification evidence | Rollback | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| C1 | Create the rate-limit rule in LOG mode | Firewall, Configure, New Rule: Request Path equals `/api/enquiry` AND Request Method equals POST; Rate Limit, Fixed Window, 600 s window, 5 requests, key IP; follow-up action Log; Save, Review Changes, Publish | Supply exact settings (done) | Vercel access; project selected | Firewall overview shows the rule name in the traffic grouping | Disable or delete the rule: immediate, no redeploy (https://vercel.com/docs/vercel-firewall/vercel-waf/custom-rules, last_updated 2026-09-10) | PENDING owner. NOT ACTIVATED |
| C2 | Observe, then enforce | Review 7 days of Log traffic; then change the action to Too Many Requests (429) | Review the evidence with the owner | C1 | No legitimate hit above the limit | Revert to Log | PENDING |
| C3 | Confirm `ENQUIRY_TRUSTED_PROXY` | See B8 | | | | | PENDING |

## D. Vercel commercial hosting

Existing detail: `docs/release05/hosting-and-dns.md` section 1. Re-read 2026-12-07: https://vercel.com/docs/plans/pro-plan (last_updated 2026-09-15), https://vercel.com/docs/plans/hobby (last_updated 2026-11-12), https://vercel.com/docs/spend-management (last_updated 2026-09-18), https://vercel.com/docs/limits/fair-use-guidelines (last_updated 2026-11-12).

| Fact | Value | Status |
| --- | --- | --- |
| Pro platform fee | $20/month in USD, excluding VAT/GST and other taxes (computed from the billing address); includes 1 deploying seat and $20 monthly usage credit; credit expires monthly; usage beyond it is billed on demand | VERIFIED |
| Extra seats | Owner or Member seats $20/month each; Viewer seats free | VERIFIED |
| Seat creep | With Auto Approval on, a commit author who pushes to a private repo connected to a team project and has a linked Vercel account is added as a $20/month Developer seat. Set Settings, Members, "Automatically add private repository committers as Developers" to Off | VERIFIED |
| Spend management | Pro and Enterprise Flexible Commitment only; Owner or Billing role; budgets per team, project or product in USD per billing cycle; notifications at 50%, 75%, 100%; SMS at 100%; webhook. A budget does NOT stop usage by itself: turn on "Pause production deployments" for a team or project budget to stop spend, which makes production return 503 DEPLOYMENT_PAUSED until resumed manually. Checks run every few minutes, so spend can overshoot. Default notification threshold for new customers: $200 per cycle. On Pro a team budget counts only usage beyond the $20 credit; a project budget counts all usage | VERIFIED |
| Add-ons | Password Protection $20/month per project (NOT required; standard Vercel Authentication on previews stays on). Observability Plus, Web Analytics Plus, Speed Insights Plus are optional and not needed | VERIFIED |
| Hobby limits that matter | WAF custom rules 3 (1 rate-limit rule); runtime logs 1 hour; spend management N/A; 100 deployments/day. Whether Hobby permits a commercial company site is NOT stated on the Hobby, Pro or fair-use pages read (they point to the Terms of Service) | commercial use on Hobby UNVERIFIED |
| WAF cost | Custom rules free on all plans; rate limiting is "Regional", "Usage-based" on Pro (no unit price on the pages read: UNVERIFIED); Hobby includes 1,000,000 allowed requests. Denied, challenged or rate-limited traffic does not incur CDN requests or data transfer (https://vercel.com/docs/vercel-firewall/vercel-waf/usage-and-pricing, last_updated 2026-06-16) | VERIFIED |

| ID | Item | Owner action | Engineering action | Prerequisites | Verification evidence | Rollback | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D1 | Plan decision | Decide Pro vs Hobby; if Pro, read Vercel's Terms (commercial use) at checkout | None | Owner | Written decision | Downgrade to Hobby is possible (Settings, Billing, Downgrade Plan; removes all members except the owner) | BLOCKED owner. NOT AUTHORISED |
| D2 | Billing requirements | Before payment confirm: billing address, checkout total with taxes, recurring terms, card. Do NOT complete checkout until the owner decides; this lane did not | None | D1 | Order summary screenshot (no card data) | Downgrade | BLOCKED |
| D3 | Spend controls | After Pro: add a team budget (suggest a small amount the owner is comfortable with, owner decides) with "Pause production deployments" ONLY if the owner accepts a paused production site as the cost of a hard cap; otherwise notifications only; enable SMS at 100%; confirm notification recipients | None | D1 | Spend Management page lists the budget | Delete the budget | PENDING |
| D4 | Committer approval | Set Manual approval (see seat creep) | None | D1 | Setting screenshot | n/a | PENDING |
| D5 | Protection stays on | Confirm Vercel Authentication on previews remains enabled; no shareable link or bypass is created for any reviewer | Acceptance uses the protected preview only through the owner's signed-in session | Owner | Settings screenshot | n/a | PENDING; preview protection seen on 2026-11-26 |
| D6 | Domain attach | Not at this stage (see F, `launch-sequencing.md` step 10) | | | | | |

## E. GitHub governance

Existing detail: `docs/release05/github-governance.md`. Re-read 2026-12-07: https://github.com/pricing (stored copy 2026-12-06), https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository (stored copy 2026-11-14), https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches (stored copy 2026-12-04).

Plan and price: the pricing page lists Free $0 (repository rules only for PUBLIC repositories), **Team $4 per user/month** and Enterprise $21 per user/month; it lists NO "Pro" plan. Protected branches and rulesets on PRIVATE repositories need a paid plan. A personal account cannot use Team (Team is an organisation plan: UNVERIFIED, not read); the current price of a personal "GitHub Pro" is UNVERIFIED (an older FAQ said about $4). The owner confirms the price on the official checkout. Repository settings in this document therefore work free of charge only while the repository is public.

| ID | Item | Owner action | Engineering action | Prerequisites | Verification evidence | Rollback | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E1 | Repository visibility | Decide; this lane recommends NO change before PR #13 is resolved and before E6 is decided. Privacy stops new public access to blobs but does not remove existing clones, forks, caches or live website assets | None | Owner | Written decision | Visibility can be reversed but exposure already occurred | PENDING; NOT CHANGED |
| E2 | Branch protection on `main` (or ruleset) | Settings, Branches (or Rules): require a pull request before merging; require status check **Test, typecheck, lint and build** (job `verify`, workflow `CI`, `.github/workflows/ci.yml`; the check must have run on a PR before it can be chosen); block force pushes; block deletions; optionally "Do not allow bypassing the above settings" | Provide exact setting list (done) | A PR with a CI run exists | Settings screenshot; a test push to `main` is refused (owner decides whether to test) | Untick the rule | PENDING owner |
| E3 | Approval rules for a sole owner | Required approvals **0**. A single owner cannot approve their own PR; requiring 1 deadlocks (the docs page does not state the self-approval rule directly: UNVERIFIED; the closest option is "the most recent reviewable push must be approved by someone other than the person who pushed it"). Independent engineering review is recorded in the PR description or a review comment, not as a GitHub approval. Admin bypass: recommended OFF once CI is stable | Record the independent review in the PR | E2 | PR page shows required check and the review comment | Set bypass on for an emergency | PENDING owner decision |
| E4 | Required CI check passes on the exact head | None | Confirm the check named exactly `Test, typecheck, lint and build` is green on the final head, from the Actions page (genuine build included) | Push done | Actions run id and conclusion | Fix and re-run | PENDING; last known success run #20 on `9907837`, superseded |
| E5 | Merge method | Choose merge commit, squash or rebase; the plain fast-forward publication to `publish/clean-main-squash` (step 1 of `launch-sequencing.md`) is a branch update, not a merge to `main` | None | | | | PENDING |
| E6 | Historical sensitive-asset containment options | Owner chooses; each is separate and needs explicit authorisation (table below) | Produce the SHA and path list from `docs/assets/WITHHELD-MANIFEST.sha256` on request, without opening images | | | | PENDING |
| E7 | GitHub Support request | Review and, if wanted, send the draft in `docs/release05/github-governance.md` section 5 (NOT SENT) | None | E6 decision | Support ticket id | n/a | PENDING |

E6 options (from the official page; NOT executed):

| Option | What it does | Consequences | Status |
| --- | --- | --- | --- |
| 1. Make the repo private | Stops new public access to blobs; Actions minutes then count (Free $12/month included compute) | Does not remove clones, forks, cached views or live-site assets; stars and watchers are erased; existing public forks stay public and detach; open-PR behaviour unverified; do not do it while PR #13 is open | NOT DONE |
| 2. GitHub Support: remove cached views and PR references | Support "can remove cached views and PR references", but "will only assist" where the risk cannot be mitigated by rotating credentials. Photographs cannot be rotated, so the request rests on personal-data privacy and may be declined (UNVERIFIED outcome). Forks: the owner must contact each fork owner | Support cannot give fork owners' contact details | DRAFT, NOT SENT |
| 3. History rewrite with `git-filter-repo` (official page recommends version 2.47 or later with `--sensitive-data-removal`; BFG is not mentioned on the page and is an alternative tool: UNVERIFIED here) | Removes the blobs from the rewritten history | CHANGES EVERY COMMIT SHA after the first affected commit; breaks PR #13's base/head relation and any open clone or fork; commit and tag signatures are removed; branch protection must be turned off temporarily to force push; an old clone that is pulled and pushed brings the data back; comments on old PR diffs may be lost; the page recommends merging or closing open PRs first; `git push --mirror` fails on read-only `refs/pull/`; GitHub Support can delete or dereference PRs. The frozen-files manifest and any SHA recorded in documents or reports become stale | OPTION ONLY, NOT RECOMMENDED before launch |
| 4. Delete and recreate the repository | Clean history, new identity | Loses PRs, issues, Vercel Git link; Vercel project must be reconnected | OPTION ONLY |

The live legacy website's copies are handled in G, not by GitHub actions.

## F. Cloudflare (DNS; website-only cutover)

Existing detail: `docs/release05/hosting-and-dns.md` sections 3 to 7. Export procedure from https://developers.cloudflare.com/dns/manage-dns-records/how-to/import-and-export/ (read 2026-11-30; not re-read). Cache purge options: https://developers.cloudflare.com/cache/how-to/purge-cache/ (read 2026-12-07).

| ID | Item | Owner action | Engineering action | Prerequisites | Verification evidence | Rollback | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F1 | Full zone export | Sign in to Cloudflare; DNS, Records, Import and Export, Export (BIND file; `cf-proxied` tag per record). Also screenshot the Records list (proxied flag, TTL, comments) because completeness of the export is UNVERIFIED. Store privately (not the repo): zone ID, date and time, SHA-256 of the file, record count, signed-in account, nameservers. API alternative needs a DNS Read token the owner creates and deletes after use | None; never hold a token | Owner sign-in | File hash and record count recorded; screenshot | Re-import the file (owner) | BLOCKED owner |
| F2 | Baseline record table | Compare the export with the table below | Fill the "Export value" column from the export | F1 | Differences listed; any record not in the table is left untouched | n/a | PENDING |
| F3 | Attach domains in Vercel | Add `jolusecurity.com` and `www.jolusecurity.com` to the project; copy the exact record values Vercel shows (each project has its own; do not copy from documents). "Invalid configuration" until DNS changes is expected | Verify the values are recorded | D, successful production deployment, A6 passed | Screenshot of Vercel domain page | Remove the domain from the project only after DNS rollback | BLOCKED |
| F4 | TTL lowering | 24 hours before cutover set ONLY apex A and `www` to 60 to 300 s (DNS-only records may be 60 s; Auto is 300 s) and wait one old TTL | None | F1 | TTL visible in the dashboard | Restore TTL | PENDING |
| F5 | Cutover (apex and `www` ONLY) | At the approved moment, change apex A and `www` to the Vercel values, grey cloud (DNS-only). Do not move nameservers. Do not proxy (orange cloud) the website records: Vercel advises against a reverse proxy and trusted client identity would collapse (`docs/enquiry/trusted-client-ip.md`) | Be on hand for verification | F1 to F4; launch-sequencing gates 1 to 9 | Section F verification | Rollback below | BLOCKED; NOT AUTHORISED |
| F6 | Do not combine with the mail migration | Never on the same day as the HostPinnacle to Namecheap migration | | | | | Standing |

Baseline record table (observed 2026-11-26 and 2026-11-27, `docs/release04b/operational-readiness.md` section B; NOT re-observed 2026-12-07; the SPF value and any verification TXT were never captured, so they are UNKNOWN until F1):

| Record | Observed value | Cutover action |
| --- | --- | --- |
| NS | `abby.ns.cloudflare.com`, `melnicoff.ns.cloudflare.com` | UNCHANGED |
| A `jolusecurity.com` | `64.204.254.44` (the legacy host; implies DNS-only now) | CHANGE to Vercel's value (record old value first) |
| CNAME `www` | `jolusecurity.com` | CHANGE to Vercel's value or per the dashboard |
| MX | `0 mail.jolusecurity.com` | UNCHANGED |
| A `mail` | `162.213.251.177` | UNCHANGED, must stay DNS-only |
| TXT SPF (apex) | not captured | UNCHANGED; capture in F1 |
| TXT `resend._domainkey` | DKIM key present | UNCHANGED |
| TXT `_dmarc` | `v=DMARC1; p=none;` | UNCHANGED |
| `send` | CNAME `send.forge.rmta.net`; MX `10 feedback.forge.rmta.net` | UNCHANGED (A1 ownership question) |
| Verification TXT (Google, others) | not captured | UNCHANGED; a `_vercel` TXT may be ADDED only if Vercel's dashboard asks |
| Any other subdomain | unknown | UNTOUCHED |

Rollback: re-enter the exported old values (A `64.204.254.44`; `www` CNAME `jolusecurity.com`) at 60 to 300 s TTL; keep the legacy host running and keep the Vercel project domain until rollback is no longer needed. Rollback restores the legacy site and its public asset exposure (G), so accept it only for a short revert.

Post-cutover verification (read-only; any machine with a resolver; not run here):

```
dig +short @1.1.1.1 A jolusecurity.com            # Vercel apex value
dig +short @8.8.8.8 CNAME www.jolusecurity.com
dig +short @1.1.1.1 MX jolusecurity.com           # 0 mail.jolusecurity.com.
dig +short @1.1.1.1 A mail.jolusecurity.com       # 162.213.251.177
dig +short @1.1.1.1 TXT jolusecurity.com          # SPF and verification TXT identical to export
dig +short @1.1.1.1 TXT resend._domainkey.jolusecurity.com
dig +short @1.1.1.1 TXT _dmarc.jolusecurity.com   # v=DMARC1; p=none;
dig +short @1.1.1.1 CNAME send.jolusecurity.com
dig +short @1.1.1.1 NS jolusecurity.com           # two Cloudflare names
curl -sI https://jolusecurity.com/ | head -5      # valid certificate, server: Vercel
curl -sI https://www.jolusecurity.com/ | head -5
curl -sI https://jolusecurity.com/lovable-uploads/company-profile.pdf | head -1   # 404
```
Mail continuity: send from an outside mailbox to `info@jolusecurity.com` and to the enquiry mailbox; confirm receipt; repeat A6 header check (`spf`, `dkim`, `dmarc` pass). Diff the live record set against the export: any difference outside apex and `www` is a defect.

## G. HostPinnacle and legacy assets

Existing detail: `docs/release04b/legacy-containment-runbook.md` (not repeated). Observed 2026-11-26: `https://jolusecurity.com/lovable-uploads/company-profile.pdf` returned the 6-page profile PDF; the apex A record `64.204.254.44` has no reverse DNS (NXDOMAIN 2026-11-27); whether that host is HostPinnacle or the Lovable platform is UNVERIFIED. The mail host `mail.jolusecurity.com` is separate.

| ID | Item | Owner action | Engineering action | Prerequisites | Verification evidence | Rollback | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| G1 | Identify the host and document root | Name the provider and account behind `64.204.254.44`; locate the deployed folder containing `index.html` and `lovable-uploads/`; list its files and SHA-256 (read-only) | Compare hashes with `docs/assets/WITHHELD-MANIFEST.sha256` if the owner shares only the hash list | Owner access | Host, account and path recorded; list of matching hashes | n/a | BLOCKED owner |
| G2 | Private backup | Copy the WHOLE document root to a private, access-controlled location (not the repo, not a shared link); record location, date and archive SHA-256 | None | G1 | Archive hash | n/a | BLOCKED owner |
| G3 | Preserve mailbox data | Do NOT delete mailboxes or the hosting account while mail is still there; mail files live outside the web document root; the Namecheap migration is separate and owns mailbox export | None | | Mailbox count before and after | n/a | Standing |
| G4 | Staff-image containment by 404 | After management confirms (questionnaire A11 for the two PDFs), move or rename (do not delete) the staff portraits and unreferenced images out of the served root into the private backup area, and add an explicit rule so `/lovable-uploads/*` answers 404 or 410, not a SPA fallback 200 (`.htaccess`/Nginx rule, or host settings) | Provide rule text per host type once the host is known | G2 | Section G verification | Move the files back | BLOCKED |
| G5 | Legacy PDFs, separate decisions | One management decision per PDF: keep, correct or withdraw. Do not remove a referenced PDF without it | None | Management A11 | Decision log | Restore from G2 backup | PENDING management |
| G6 | HTTP 404 verification | Anyone, read-only | Run for every removed path | G4 | `curl -sI https://jolusecurity.com/lovable-uploads/<file> \| head -1` returns 404 or 410; `curl -s <url> \| head -c 15` does not start with `%PDF` or an image header | Re-run after rollback | PENDING |
| G7 | Cache invalidation | If the zone is ever proxied (orange cloud), purge by URL for each removed path (single-file purge is the recommended method; purge-everything also exists; verify with `CF-Cache-Status` no longer `HIT`). While DNS-only there is no Cloudflare cache to purge. For search engines, use Google's "Remove outdated content" once the 404 is live | Provide the URL list | G4 | Header check; Search Console request id | n/a | PENDING |
| G8 | Historical exposure remediation | See E6; GitHub history, forks and downloaded copies are not recoverable by any host action | Track in `launch-sequencing.md` step 6 | | | | PENDING |
| G9 | Order relative to cutover | The legacy files must be contained BEFORE or AT the cutover only if the legacy host stays reachable by IP or other hostnames; after the cutover the old host is no longer served by `jolusecurity.com` but still holds the files until G4 | | | | | See `launch-sequencing.md` |

Staff portrait paths on the live host were never probed (the repository records hashes only). Probing needs the filenames from the owner's backup listing (G1), not from the repository.
