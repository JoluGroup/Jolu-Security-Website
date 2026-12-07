# Release 06 launch sequencing (lane OPS6)

Prepared 2026-12-07. DOCUMENTATION ONLY: nothing here was executed; no push, merge, deployment, DNS change, purchase or provider sign-in happened. Items are labelled VERIFIED (read from code or an official page), PENDING, BLOCKED (needs the owner) or UNVERIFIED. Checklist items are `A1` etc. in `activation-checklist.md`; owner action ids `OA-nn` are in `owner-action-request.md`; acceptance checks `PA-nn` in `post-publication-acceptance.md`.

Facts this plan depends on:

- Vercel builds a production deployment every time something merges to the production branch (default `main`; https://vercel.com/docs/git, last_updated 2026-09-18, read 2026-11-30). **A merge to `main` is production-affecting.** Production is currently reported at `459529f` (equals `main` as observed 2026-11-26; not verified in Vercel).
- The live `jolusecurity.com` is still the legacy site (apex A `64.204.254.44`, observed 2026-11-26), so a new production deployment is reachable only on its `*.vercel.app` URL until the domain is attached AND DNS changed. Confirm in Vercel that the domain is not attached to the project before merging (PENDING).
- Environment variable changes apply only to NEW deployments (https://vercel.com/docs/environment-variables/sensitive-environment-variables, last_updated 2026-08-28).
- PR #13 (`publish/clean-main-squash` into `main`, 21 commits) is open and must stay UNMERGED until step 9.
- Previews never contact Resend (preview = `ENQUIRY_DELIVERY=test`, no Resend or Upstash variables), so a live delivery test can only run on a PRODUCTION deployment. This forces the split of step 5 below.

## 1. The twelve steps

| # | Step | What happens | Owner or engineering | Gate to start | Gate to pass (evidence) |
| --- | --- | --- | --- | --- | --- |
| 1 | Controlled GitHub publication | Plain fast-forward of `publish/clean-main-squash` to the final candidate commit (no force, no rewrite, no merge, PR #13 stays open and unmerged). The push triggers CI and a Vercel preview for the head | Engineering performs on owner approval | Candidate commit and tree identified by the coordinator; all local checks green; frozen manifest regenerated once; owner approval OA-01 | Remote branch HEAD equals the candidate SHA (`git ls-remote`); `main` still `459529f` |
| 2 | Genuine CI acceptance | GitHub Actions workflow `CI`, job **Test, typecheck, lint and build** green on the exact head, including the genuine `next build` (the local-font diagnostic build is NOT acceptance; the Google Fonts limit stays unresolved until this passes) | Engineering reads the run; owner not needed except to open it if logs need sign-in | Step 1 | Run id, head SHA, conclusion Success, every step of the job green; checklist in `post-publication-acceptance.md` section 1 |
| 3 | Protected-preview acceptance | Owner signs in to Vercel; the preview for the head is READY; run the deployed checks in `post-publication-acceptance.md` sections 3 to 6 through the owner's signed-in session. No share link, no bypass token | Owner signs in; engineering supplies commands and reads results the owner pastes | Step 1 (preview exists); owner access | Preview commit equals the head; PA-checks recorded; preview protection still on |
| 4 | Infrastructure activation | Resend key and sender/recipient (A), Upstash free database (B), Vercel plan, spend controls (D), firewall rule in LOG mode (C), GitHub branch protection (E2, E3), Production env vars set but NOT yet used by new code. Preview stays test mode | Owner | Owner decisions OA-04 to OA-12; for E2 at least one CI run exists (needs step 2 for the check name to be selectable) | Variable list with scopes and types; Upstash database present; Resend key restricted; rule in Log; protection screenshot. `ENQUIRY_TRUSTED_PROXY` value read |
| 5a | Pre-production delivery readiness | Everything in step 5 that does not need the new code on production: A7 key restriction test, A8 bounce simulation, Upstash console readable, all Production variables present by NAME, `ENQUIRY_DELIVERY=live` confirmed | Owner (own terminal) + engineering | Step 4 | A7 and A8 evidence recorded |
| 5b | Enquiry delivery verification (live) | ONE real enquiry T1 + duplicate T1c on the production deployment of the final code at its `*.vercel.app` URL, before any DNS change (`activation-checklist.md` A6, B3) | Owner in an approved window | **Step 9 merged and production deployment READY, steps 4, 5a, 7 and 8 passed** | A6 evidence (a) to (e); Upstash delta recorded |
| 6 | Legacy asset containment | Host identified, document root confirmed, private backup, staff images moved (not deleted) with explicit 404, PDFs per management decision, cache invalidation, verification curls (G1 to G7) | Owner (host access) + engineering (commands) | Owner access to the host; for PDFs management answer A11 | G6 curl evidence: every removed path 404 or 410 |
| 7 | Management and compliance approvals | Management answers (questionnaire A05, A11, others), recipient mailbox, claims and licence statements are NOT launch inputs while all 20 routes stay gated; privacy notice position, legal sign-off on collecting enquiry data and on the two PDFs. No fabricated approvals | Management, legal counsel, owner | None; can start at once | Written approvals filed by the owner; evidence ledger entries only after real documents (engineering checklist E16) |
| 8 | Production authorization | One written owner authorization naming the candidate commit, the environment variables present, the rollback plan and the window | Owner | Steps 2, 3, 4, 5a, 6 (or an explicit owner acceptance of the exposure), 7, 12 prepared | Signed message with commit SHA; checklist of all gates ticked |
| 9 | PR merge and production deployment | Owner approves and merges PR #13 (or the equivalent PR) into `main`; Vercel builds production automatically | Owner merges (PR-only rule: E2); engineering monitors | Step 8; E2 and E3 in force; CI green on the merge head; production env vars set BEFORE the merge; domain confirmed not attached | New production deployment READY on its `*.vercel.app` URL with the candidate commit; homepage 200; 20 gated routes 404 |
| 10 | Website-only DNS cutover | Attach domains in Vercel (F3), then change ONLY apex A and `www` (grey cloud), last, after TTL lowering (F4, F5) | Owner | Steps 5b, 6, 7, 9 passed; F1 export stored; rollback values recorded; window agreed; not the mail-migration day | F verification commands; mail records identical to the export |
| 11 | Post-launch verification | Re-run PA deployed checks against `https://jolusecurity.com`; mail continuity; Resend header check; Core Web Vitals by real measurement; daily checks (A9); firewall still in Log then enforced after observation | Owner + engineering | Step 10 | Evidence table filled; no failure open |
| 12 | Rollback readiness | Prepared BEFORE steps 9 and 10, kept live afterwards: DNS old values and TTL (F), previous production deployment `459529f` identified for a Vercel rollback (the official rollback procedure was not read: UNVERIFIED, read it before step 9), `git revert` PR plan, env variable fail-closed switch, contact list | Engineering writes; owner holds access | Step 4 | Rollback card complete; each rollback path named in section 4 below dry-read (not executed) |

## 2. Dependency graph (table)

"Needs" are hard dependencies. "Concurrent with" lists steps that may run in parallel with it once its own needs are met.

| Step | Needs | Concurrent with | Blocks |
| --- | --- | --- | --- |
| 1 | OA-01 approval | 4 (decisions), 6, 7 | 2, 3 |
| 2 | 1 | 3, 4, 6, 7 | 4 (E2 check name), 8, 9 |
| 3 | 1, owner Vercel sign-in | 2, 4, 6, 7 | 8 |
| 4 | Owner decisions (spend: D1; addresses: A3) | 1, 2, 3, 6, 7. Do not set Production variables as the last act before a merge without a redeploy plan | 5a, 5b, 8 |
| 5a | 4 | 2, 3, 6, 7 | 8 |
| 6 | Host access; management A11 for PDFs | 1 to 5, 7 | 8 (or explicit exposure acceptance), 10 |
| 7 | None | all | 8, 10 |
| 8 | 2, 3, 4, 5a, 6, 7, 12-prepared | none (decision point) | 9 |
| 9 | 8, E2/E3 | none | 5b, 10, 11 |
| 5b | 9 (production deployment of the final code), 4, 5a | 6 if not yet done, 7 | 10 |
| 10 | 5b, 6, 7, 9, F1 to F4 | none | 11 |
| 11 | 10 | none | close |
| 12 | 4 | rest (preparation) | must be complete before 9 and 10 |

Critical path: 1 to 2 to 4 (E2) to 8 to 9 to 5b to 10 to 11. Everything else runs beside it. Two items on the critical path need the owner in a time window: 5b and 10 (do not put them on the same day if avoidable: separate by at least one full day so a delivery problem is found before DNS moves).

Concurrency groups that are safe: {2, 3, 4, 6, 7} after step 1; {5a, 6, 7} after step 4.

## 3. Owner approvals needed at each step

| Step | Approvals | Owner action ids |
| --- | --- | --- |
| 1 | Publish the exact candidate commit to the branch | OA-01 |
| 2 | None | |
| 3 | Sign in; open the protected preview for the head | OA-03 |
| 4 | Vercel plan and spend decision; Upstash creation without payment method; Resend key; sender and recipient; firewall Log rule; GitHub protection; committer approval Manual | OA-04 to OA-12 |
| 5a, 5b | Window for the live test; the mailbox | OA-13, OA-14 |
| 6 | Host access; backup location; PDFs decisions | OA-15, OA-16 |
| 7 | Management answers; legal position | OA-10, OA-17 |
| 8 | Production authorization naming the commit | OA-18 |
| 9 | Merge approval and merge | OA-19 |
| 10 | Cloudflare sign-in; export; cutover window and the change itself | OA-20 to OA-22 |
| 11 | Observation, daily checks; firewall enforce decision | OA-23, OA-24 |
| 12 | Hold access for rollback; name who can act | OA-25 |

## 4. Failure and rollback per step

| Step | Failure looks like | Action | Rollback | Impact |
| --- | --- | --- | --- | --- |
| 1 | Push rejected (non-fast-forward) | STOP; never force. Investigate with the coordinator | Not needed (nothing changed); if a wrong commit was pushed, the owner decides between a corrective fast-forward commit or a force-reset of the unprotected publish branch (a rewrite; public history is already published) | Public branch only; `main` untouched |
| 2 | CI red, or build fails (Google Fonts access, type or lint errors) | Fix in a new commit, fast-forward again (back to step 1); do not skip the check | n/a | None |
| 3 | Preview not READY, wrong commit, or a deployed check fails (a gated route not 404, leakage, layout break) | Fix and republish; re-run | n/a | None; preview protected |
| 4 | Provider sign-in or key creation fails; variable missing | Leave production fail-closed (503); do not substitute the Machineries staging key | Delete the new key or variable; delete the Upstash database | None while the endpoint is not live |
| 5a | A7 shows the key is not restricted | Re-create the key with `sending_access` and the domain | Delete the key | None |
| 5b | No 200, no Resend Delivered, no mailbox receipt, auth headers fail, or Redis delta unexpected | STOP before DNS. Diagnose from the log outcome (`delivery_failed`, `delivery_uncertain_*`, `rate_limit_unavailable`); fix configuration; re-run T1 once (counts against quota and caps) | Set `ENQUIRY_DELIVERY` unset and redeploy: fail closed 503, nothing sent; or roll back the production deployment | Public sees nothing: domain still on legacy |
| 6 | A file cannot be moved, host rule does not produce 404 (SPA fallback 200) | Do not delete; fix the rule | Move files back from the private backup | Legacy site only |
| 7 | An approval is refused or missing | The related content stays gated; the launch scope does not grow | n/a | None |
| 8 | Any gate unticked | No authorization | n/a | None |
| 9 | Production build fails, or deployment is wrong | Vercel keeps serving the previous production deployment when a build fails (standard behaviour; UNVERIFIED on the pages read) | Revert via a revert PR (protected `main`), or roll back to `459529f` in Vercel (read the official instant-rollback page first); domain not attached so no public effect | `*.vercel.app` only |
| 10 | Site does not load, certificate error, mail record difference, `www` wrong | Stop; compare with the export | Re-enter old A `64.204.254.44` and `www` CNAME `jolusecurity.com`, TTL 60 to 300 s; the legacy site (and its exposure) returns; keep Vercel domain entries until safe | Minutes of TTL |
| 11 | A deployed check fails after cutover | Triage: content gate failure is critical (take down by rollback) | As step 10 or as step 9 | Live |
| 12 | Rollback card incomplete | Block steps 9 and 10 | n/a | None |

## 5. Points the coordinator and owner must decide (open)

| Point | Why it matters | Status |
| --- | --- | --- |
| Step 5 split: the live test cannot run before step 9 because previews do not contact Resend. Alternatives: a Vercel custom environment holding production-like variables (availability on the plan UNVERIFIED) or temporary Resend and Upstash variables in the Preview scope (rejected: breaks isolation, would mix counters) | The request's order lists 5 before 9; this plan implements 5a before and 5b after, still before DNS | DECIDE |
| `/blog` is a live noindex placeholder in code (`LIVE_PAGES` in `lib/seo/pages.ts`), not a 404; the 20 gated routes (7 services, 4 industries, 4 insights, 3 locations, about, privacy) are the ones expected to be 404, matching the request's "20 unpublished routes" | Acceptance needs the exact list; see `post-publication-acceptance.md` PA section 4 | RECONCILED (20 gated + `/blog` noindex placeholder) |
| Personal data is collected by the live form while `/privacy` is gated (404) | Compliance question for management and counsel, not a legal conclusion made here (engineering checklist E13, E14) | DECIDE (step 7) |
| Merge strategy and who merges | Sole-owner rules (E2, E3) | DECIDE |
| Order of 6 vs 10 | Rollback after cutover restores the legacy exposure; this plan completes 6 first | CONFIRM |
