# Hosting, DNS and cutover plan (Release 05, lane I)

Prepared 2026-11-30. DOCUMENTATION ONLY. No Vercel or Cloudflare sign-in, no DNS change, no merge, no purchase, no deployment. Vercel and Cloudflare facts were read from official documentation on 2026-11-30 (dates given where the page shows one). Observed DNS values come from `docs/release04b/operational-readiness.md` section B (2026-11-26 and 11-27); public-resolver lookups could not be repeated from this environment today (UNVERIFIED for 2026-11-30). Legacy-site containment lives in `docs/release04b/legacy-containment-runbook.md` and is not repeated here.

## 1. Vercel plan

| Fact | Value | Source (read 2026-11-30) | Status |
| --- | --- | --- | --- |
| Pro price | **$20/month** platform fee, includes 1 deploying seat and $20 monthly usage credit; USD, excludes VAT/GST/taxes, taxes computed from the billing address | https://vercel.com/docs/plans/pro-plan (last_updated 2026-09-15); https://vercel.com/pricing | VERIFIED |
| Hobby | $0; 1 developer seat; usage capped, extra usage cannot be bought; 100 deployments/day; runtime logs 1 hour; WAF custom rules 3 (1 rate-limit rule) | https://vercel.com/docs/plans/hobby (last_updated 2026-11-12) | VERIFIED |
| Pro includes | $20 credit used flexibly across usage (expires monthly, extra usage billed on demand); Flat Rate CDN lowest tier (1M CDN requests, 1 TB transfer); unlimited free Viewer seats; 6,000 deployments/day; runtime logs 1 day; WAF custom rules 40; spend management (default $200 notification per cycle, 75%-of-credit notice); email support; Password Protection is a $20/project add-on | pro-plan page; hobby page comparison table | VERIFIED |
| Seats for a single owner | The team starts with 1 included paid seat that can deploy and manage; extra Owner/Member seats $20/month each; Viewer seats free. One owner = $20/month in total, plus usage over the credit | pro-plan page | VERIFIED |
| Seat creep risk | With Auto Approval on, a commit author to a PRIVATE repo connected to the team who has a linked Vercel account is added as a $20/month Developer seat. Set Manual Approval (Settings, Members, Collaboration) | pro-plan page; https://vercel.com/docs/git (last_updated 2026-09-18) | VERIFIED |
| Hobby for a company site | Whether Hobby permits commercial use is NOT stated on the pages read (the pricing page only says "check the Terms of Service") | pricing page | UNVERIFIED. Read Vercel's terms before relying on Hobby |
| Owner billing confirmation | Before payment the owner confirms: billing address, checkout total with taxes, recurring terms (per `operational-readiness.md` C) | | BLOCKED owner. Spending is NOT authorised by this document |

## 2. Production-from-main risk

Vercel creates a production deployment each time something merges to the production branch ("A Production deployment will be created each time you merge to the production branch"; default is `main`; https://vercel.com/docs/git, last_updated 2026-09-18). Therefore:

- Any merge to `main` is production-affecting. Merging PR #13 (21 commits, `publish/clean-main-squash` into `main`) will build and promote a new production deployment automatically.
- Reported current production deployment: the 4 Sep 2026 build at `459529f` (equals `main` as observed 2026-11-26, `git ls-remote`). Not verified in Vercel.
- Until a custom domain is attached, a production deployment serves only on its `*.vercel.app` URL, so merging does not by itself change `jolusecurity.com` (which is still the legacy Lovable site). This holds only while the domain is NOT attached to the project: confirm in Vercel before merging.
- Deployment Protection stays ON; the preview protection seen on 2026-11-26 is correct. Production `*.vercel.app` protection settings are UNVERIFIED.
- Environment variables apply only to NEW deployments; set them BEFORE the merge, or redeploy after.

## 3. Safe cutover ORDER

Each step needs explicit owner approval. Stop at any failed check; rollback is in section 5.

| # | Step | Who | Gate |
| --- | --- | --- | --- |
| 0 | Record the full Cloudflare zone export (section 4) and the legacy host details | owner | export file stored privately |
| 1 | Confirm Vercel plan and billing decision; set Manual Approval for committers | owner | owner approval |
| 2 | Create Upstash database, Resend key, set Production env vars (`resend-delivery.md` section 4, `upstash-capacity.md` section 6) | owner | secrets pasted by owner only |
| 3 | GitHub governance in place (`github-governance.md`): PR-only to `main`, required check | owner | settings confirmed |
| 4 | Review PR #13 (CI green on the head commit, preview checked), then merge ONLY after owner approval | owner | merge = production deploy |
| 5 | Verify the new production deployment on its `*.vercel.app` URL: pages render, `/services/<slug>` 404 (service pages gated), `/api/enquiry` fails closed or works per env | engineer + owner | checks pass |
| 6 | One live enquiry test (`resend-delivery.md` T1) in an approved window | owner | evidence recorded |
| 7 | Add `jolusecurity.com` and `www.jolusecurity.com` to the Vercel project; read the exact record values Vercel shows (each project has its own CNAME; use the dashboard values, not copied ones). Status should show "invalid configuration" until DNS changes; this is expected | owner | values recorded |
| 8 | Lower TTL on the two website records ahead of time (section 6), wait one old TTL | owner | TTL change visible |
| 9 | **Last:** change ONLY apex A and `www` at Cloudflare, DNS-only (grey cloud) | owner | export saved, rollback ready |
| 10 | Verify (section 7), including mail and certificate; watch for 30 minutes | owner + engineer | all pass |
| 11 | Containment of the old host's files per `legacy-containment-runbook.md` (the old site stops being served by DNS, but its server still holds the files until removed) | owner | runbook done |

Keep Cloudflare as DNS only: Vercel recommends connecting directly, and `docs/enquiry/trusted-client-ip.md` says not to put a proxy (orange cloud) in front of Vercel.

## 4. Cloudflare full-zone export (owner, before any change)

Official procedure (https://developers.cloudflare.com/dns/manage-dns-records/how-to/import-and-export/): dashboard, DNS, Records, Import and Export, Export; or API `GET https://api.cloudflare.com/client/v4/zones/$ZONE_ID/dns_records/export` with a token that has `DNS Read` or `DNS Write`. The output is a BIND-style zone file; each record's comment and a `cf-proxied` tag (true = orange cloud) are written inline. The page does not say which records or fields, if any, are excluded (UNVERIFIED completeness): so ALSO take a dashboard screenshot of the Records list and record proxied status, TTL and comments for each.

Record privately (not in the public repo): zone ID, export date and time, the file's SHA-256, count of records, the signed-in account, and the nameservers (`abby.ns.cloudflare.com`, `melnicoff.ns.cloudflare.com`). The owner signs in; Claude does not hold a token. A token, if used, is created by the owner with DNS Read only and deleted afterwards.

## 5. Which records change and which must NOT

Observed 2026-11-26 (operational-readiness.md B). Apex A `64.204.254.44` resolving to a non-Cloudflare IP implies the record is DNS-only now (inference).

| Record | Current (observed) | Cutover action |
| --- | --- | --- |
| A `jolusecurity.com` | `64.204.254.44` | **CHANGE** to the value Vercel shows for the apex (record the old value first) |
| CNAME `www` | `jolusecurity.com` | **CHANGE** to the value Vercel shows for `www` (or keep pointing at the apex, then Vercel redirects per its domain settings; follow the dashboard) |
| MX | `0 mail.jolusecurity.com` | **DO NOT CHANGE** |
| A `mail` | `162.213.251.177` | **DO NOT CHANGE** (must stay DNS-only) |
| TXT SPF (apex) | not captured in the 2026-11-26 note | **DO NOT CHANGE**; capture it in the export (UNVERIFIED value) |
| TXT `resend._domainkey` | DKIM key present | **DO NOT CHANGE** |
| TXT `_dmarc` | `v=DMARC1; p=none;` | **DO NOT CHANGE** |
| `send` CNAME / MX | `send.forge.rmta.net` / `10 feedback.forge.rmta.net` | **DO NOT CHANGE** (see `resend-delivery.md` section 8) |
| Verification TXT records (Google, Vercel `_vercel`, others) | not captured | **DO NOT CHANGE**; a Vercel `_vercel` TXT may be ADDED only if the dashboard requests it |
| NS | Cloudflare | **DO NOT CHANGE.** Do not move nameservers to Vercel: Vercel warns to copy MX and verification records first, and that "changing only the website's A or CNAME record at your current DNS provider does not require moving the rest of your DNS records" (https://vercel.com/docs/domains/working-with-domains/add-a-domain, last_updated 2026-09-16) |
| Any other subdomain | unknown | do not touch |

The separate HostPinnacle to Namecheap mail migration is not part of this cutover. Do not do both on the same day.

## 6. TTL guidance

Cloudflare: proxied records are fixed Auto 300 s; DNS-only records can be 60 s (30 s Enterprise) to 1 day; Auto is 300 s (https://developers.cloudflare.com/dns/manage-dns-records/reference/ttl/). Plan: note the current TTLs from the export; 24 hours before the cutover set only apex A and `www` to 60 to 300 s; change the records; after 24 hours of stability, raise to 3600 s or Auto. Do not alter TTLs on mail records.

## 7. Rollback records and verification

Rollback: re-enter the recorded old values: A `jolusecurity.com` = `64.204.254.44`, `www` CNAME = `jolusecurity.com` (as exported), TTL 60 to 300 s so the revert propagates in minutes. Rollback restores the legacy site, including its public staff-asset exposure; accept that for a short revert only. Do not delete the project domain on Vercel until rollback is no longer needed. Keep the legacy host running until the new site has been stable for an agreed period (owner decision).

Verification commands (read-only; any public resolver; run from the owner's or engineer's machine; they were not run from this environment because no resolver was reachable):

```
dig +short @1.1.1.1 A jolusecurity.com          # new Vercel apex value
dig +short @8.8.8.8 CNAME www.jolusecurity.com
dig +short @1.1.1.1 MX jolusecurity.com          # must still be: 0 mail.jolusecurity.com.
dig +short @1.1.1.1 A mail.jolusecurity.com      # must still be: 162.213.251.177
dig +short @1.1.1.1 TXT jolusecurity.com         # SPF and verification TXT unchanged vs export
dig +short @1.1.1.1 TXT resend._domainkey.jolusecurity.com
dig +short @1.1.1.1 TXT _dmarc.jolusecurity.com  # v=DMARC1; p=none;
dig +short @1.1.1.1 CNAME send.jolusecurity.com  # unchanged
dig +short @1.1.1.1 NS jolusecurity.com          # still the two Cloudflare names
curl -sI https://jolusecurity.com/ | head -5      # Vercel headers (server: Vercel), valid certificate
curl -sI https://www.jolusecurity.com/ | head -5
curl -sI https://jolusecurity.com/lovable-uploads/company-profile.pdf | head -1   # expect 404, not 200
curl -sI https://jolusecurity.com/services/security-guarding | head -1            # expect 404 while service pages are gated (use a real slug)
```

Mail continuity test after the cutover: send a message from an outside mailbox to the enquiry mailbox and to `info@jolusecurity.com`; confirm receipt; confirm the Resend T1 message still authenticates. Compare the full TXT/MX/CNAME set with the export; any difference outside apex and `www` is a defect.

## 8. HostPinnacle document-root verification

Covered by `docs/release04b/legacy-containment-runbook.md` sections 1 to 5 (identify the host behind `64.204.254.44`, which has no reverse DNS; list `lovable-uploads/`; compare SHA-256 with `docs/assets/WITHHELD-MANIFEST.sha256`; private backup; remove with explicit 404; verify). Not repeated. Open item for this release: the owner names the host and account; whether the host is HostPinnacle itself or the Lovable platform is UNVERIFIED (the questionnaire asks). The mail host `mail.jolusecurity.com` is a separate system.

Status: Vercel and Cloudflare facts VERIFIED from docs; every action BLOCKED on the owner.
