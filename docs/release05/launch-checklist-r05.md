# Release 05 launch checklist and owner action request (lane I)

Prepared 2026-11-30 from `upstash-capacity.md`, `resend-delivery.md`, `hosting-and-dns.md`, `github-governance.md` and `docs/release04b/operational-readiness.md`. Status words: VERIFIED, PENDING, BLOCKED (needs owner), NOT AUTHORISED. No account was signed in to, nothing was changed, bought or sent. Spending of any kind (Vercel Pro, Upstash pay-as-you-go and its $5 budget, GitHub Pro, Resend Pro) is NOT authorised by anything in this lane.

## 1. Dependencies

| # | Dependency | Owner action | Engineering action | Status |
| --- | --- | --- | --- | --- |
| 1 | Vercel plan and billing | Decide Pro ($20/month, 1 seat, $20 credit) vs Hobby; before payment confirm billing address, total with tax, recurring terms; set Manual Approval for committers | None | BLOCKED (price VERIFIED; commercial use on Hobby UNVERIFIED) |
| 2 | Upstash database | Create ONE free database (no payment method), choose region, create and paste URL and token into Vercel Production only (token as Secret) | Provide limits and counts (done); run smoke test only if owner asks | BLOCKED; capacity VERIFIED/DERIVED |
| 3 | Upstash idle-archive risk (30 days) | Decide: monthly console check, accept risk, or approve a paid plan | Keep-alive only if a code change is approved | PENDING decision |
| 4 | Resend sending config | Verify account and domain; create new `sending_access` key restricted to `jolusecurity.com`; paste into Vercel Production Secret; never reuse the machineries staging key | Plan and tests (done) | BLOCKED |
| 5 | Sender and recipient | Approve `ENQUIRY_FROM` (proposal `enquiries@jolusecurity.com`) and name `ENQUIRY_TO` mailbox (questionnaire A05), plus a second independent recipient during the mail migration | None | PENDING |
| 6 | Vercel Production env vars (7) | Check what exists (reported: 4 present, 3 missing); read the VALUE of `ENQUIRY_TRUSTED_PROXY` and `ENQUIRY_DELIVERY`; set the missing ones; set Preview to test mode with no Resend or Upstash vars | None | BLOCKED (state UNVERIFIED) |
| 7 | WAF rate-limit rule on `POST /api/enquiry` | Create (Log first, then Deny/Challenge): 5 per 10 min per IP | Documented (done) | PENDING owner |
| 8 | GitHub governance | Apply PR-only `main`, required check "Test, typecheck, lint and build", 0 approvals, no force-push, no deletion; confirm bypass setting. Free works while the repo is public | Config text (done) | PENDING owner |
| 9 | GitHub Pro | Confirm current price and terms at checkout only if the owner wants a private repository; do not change visibility | None | UNVERIFIED price; NOT AUTHORISED |
| 10 | PR #13 review and merge | Approve merge after env vars, protection and CI; merge triggers a production deployment | Re-verify CI on the head commit | PENDING (merge not authorised) |
| 11 | Live delivery test (T1, T1c, T3) | Be present in an approved window; submit one enquiry; run T2/T3 in own terminal | Supply the steps (done) | PENDING |
| 12 | Cloudflare zone export | Sign in, export zone, store privately, record proxied flags and TTLs | Supply the procedure (done) | BLOCKED |
| 13 | Domain attach and DNS cutover | Attach domain in Vercel, then change apex A and `www` only, last | Verification commands (done); post-change checks | BLOCKED |
| 14 | Mail continuity | Confirm MX and mail A unchanged and mail flows after the change; do not combine with the Namecheap migration day | Compare records to export | PENDING |
| 15 | Legacy host identification and containment | Identify the host behind `64.204.254.44`, confirm document root, back up, remove with 404; management decision on the two PDFs (A11) | Runbook exists | BLOCKED |
| 16 | GitHub Support escalation | Review and send the draft; decide on privatising and history rewrite | Draft prepared (not sent); produce SHA/path list from the manifest if asked | PENDING owner |
| 17 | Daily operations | Run the manual daily check (Resend, Vercel logs, mailbox); decide on the optional bounce webhook | Webhook only after approval | PENDING |
| 18 | Management answers | Questionnaire items needed for launch: A05 (enquiry mailbox), A11 (the two PDFs), others in `docs/release04b/management-questionnaire.md` | None | PENDING |

## 2. CONSOLIDATED OWNER ACTION REQUEST

Send to the owner as one list. None of this is authorised until the owner confirms each item; no value (key, token, password) is ever sent to Claude.

1. **Sign in** to Vercel, Upstash, Resend, Cloudflare and GitHub yourself when each step below is done; Claude does not sign in to any of them.
2. **Vercel:** confirm billing decision (Pro $20 per month per the official page, plus tax from your billing address) or choose to stay on Hobby; set committer approval to Manual; tell us which environment variables exist in Production and what `ENQUIRY_TRUSTED_PROXY` and `ENQUIRY_DELIVERY` are set to (names and values of those two only; no secrets).
3. **Upstash:** create one free database; paste its URL and token into Vercel Production only (token as Secret). Do NOT add a payment method unless you decide on the $5 pay-as-you-go fallback, which needs your explicit spending approval (adding a payment method converts all free resources to paid). Decide how to handle the 30-day idle-archive rule.
4. **Resend:** create a new sending-only key restricted to `jolusecurity.com` and paste it into Vercel Production as a Secret; do not reuse the `jolu-machineries-api-staging` key; confirm the domain and the `send.jolusecurity.com` records belong to your Resend team.
5. **Addresses:** approve the sender (proposal `enquiries@jolusecurity.com`) and name the receiving mailbox plus a backup recipient.
6. **Vercel Firewall:** add a rate-limit rule on `POST /api/enquiry`, 5 requests per 10 minutes per IP, Log first.
7. **GitHub:** apply the sole-owner rules on `main` before the merge; confirm the current GitHub Pro price on the official checkout page only if you wish to consider a private repository (visibility is NOT to be changed now); review the Support draft in `github-governance.md`.
8. **Cloudflare:** export the full zone and store it privately before any change; record the current TTLs.
9. **HostPinnacle / legacy host:** tell us who hosts `64.204.254.44` and where the files are deployed; decide on the two PDFs (A11).
10. **Windows:** pick an approved window for the one live enquiry test and the DNS change (not the same day as the mail migration).
11. **Management answers:** A05, A11 and the remaining questionnaire items.

## 3. Facts the owner should know before approving

- Upstash free tier (500K commands per month) covers the legitimate maximum (2,480 enquiries per 31 days at 22 commands each = 54,560, 10.9%). It does not defend against a flood; the Vercel rule does.
- Quota exhaustion or an archived database means enquiries get an honest 503 (nothing sent, phone and WhatsApp offered), never a false success.
- Merging PR #13 deploys to production automatically; the domain is not attached until you do it.
