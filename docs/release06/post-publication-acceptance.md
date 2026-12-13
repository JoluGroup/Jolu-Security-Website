# Post-publication acceptance checklist for the final candidate (lane OPS6)

Prepared 2026-12-07. DOCUMENTATION ONLY: no check below was run by this lane. A box is ticked only with the evidence named in its row. Never record a number that was not measured. Status words: PENDING, PASS, FAIL, BLOCKED (needs the owner), N/A.

| Field | Value (the coordinator fills in) |
| --- | --- |
| Candidate commit | `<COMMIT_SHA>` |
| Candidate tree | `<TREE_SHA>` |
| Published branch | `publish/clean-main-squash` (PR #13 stays unmerged until `launch-sequencing.md` step 9) |
| Based on | published `0e4788321a202b1e7ec4bc2dd055ddfb9e2f45f7` |
| GitHub Actions run id and conclusion | `<RUN_ID>` / `<CONCLUSION>` |
| Vercel preview URL and deployment commit | `<PREVIEW_URL>` / `<DEPLOY_SHA>` |
| Accepted by (name, date) | `<NAME>` / `<DATE>` |

Rules: no Vercel share link, no protection-bypass token or header, no `vercel curl`-style bypass, no unprotecting the preview, no analytics measurement id, no live enquiry delivery in this checklist (delivery is a separate gate, `activation-checklist.md` A6). The protected preview is read only through the owner's signed-in browser session; any `curl` against it is expected to answer the protection page (that answer is itself evidence that protection is on).

## 1. Mandatory CI checks (GitHub Actions job `Test, typecheck, lint and build`, `.github/workflows/ci.yml`)

Step names are the workflow's own. All must be green on the exact candidate; locally they can be re-run in a worktree, but only the GitHub run is acceptance.

| # | Check | Workflow step / local command | Pass criterion | Status |
| --- | --- | --- | --- | --- |
| C1 | No tracked dependency, build or machine-local files | step "No tracked dependency, build or machine-local files" | step green | PENDING |
| C2 | Frozen-files guard before install | `node scripts/seo/frozen-files.mjs --check` | exit 0; manifest regenerated once by the coordinator at integration, not by this lane | PENDING |
| C3 | Frozen-lockfile install | `pnpm install --frozen-lockfile` | exit 0, lockfile unchanged | PENDING |
| C4 | Frozen-files guard after install | same command, after install | exit 0 | PENDING |
| C5 | Real-Redis suite executed (not skipped) | step "Install Redis server" then `REQUIRE_REAL_REDIS=1 pnpm test` (`node --import ./tests/register.mjs --test "tests/**/*.test.mjs"`) | totals recorded: tests, pass, fail 0, skipped 0; the step "Real-Redis suite must run (not skipped)" green | PENDING; record totals `<N pass / 0 fail / 0 skipped>` |
| C6 | Publication-gate tests | included in C5 (`tests/seo/page-gate*.test.mjs`, `release-gates`, `publication-clock`, `manifest-routes`, `route-architecture`, `service-route-acceptance`, `class-gate-mutation`, `page-gate-mutation`, `frozen-files*`); confirm they appear in the run output and none is skipped | each file present and passing | PENDING |
| C7 | Asset security check | `pnpm check:assets` | exit 0; the 66 withheld files are absent; hash-only manifest `docs/assets/WITHHELD-MANIFEST.sha256` present | PENDING |
| C8 | Route type generation | `pnpm exec next typegen` | exit 0 | PENDING |
| C9 | TypeScript | `pnpm exec tsc --noEmit` | exit 0 | PENDING |
| C10 | ESLint | `pnpm lint` | exit 0 (known warnings from earlier runs: two unused variables in `scripts/assets/build-inventory.mjs`; note any new warning) | PENDING |
| C11 | **Genuine production build** | `pnpm build` (`next build`) in CI with network access to Google Fonts | exit 0; all routes listed in the build output; NO local-font fallback; NO font diagnostic flag | PENDING |

Notes:

- A local build that substitutes local fonts is a DIAGNOSTIC build and is NOT acceptance. The Google Fonts limit (the genuine build cannot be run offline) remains UNRESOLVED until C11 passes in GitHub Actions. If C11 fails because of the font fetch, record the exact error and do not mark the candidate accepted.
- Record the run's total duration (run #20 for `9907837` took 1m27s) only as a comparison, not a gate.
- Warnings such as the Node 20 action-runtime deprecation notice are recorded, not failures.

Evidence to paste: Actions run URL, run id, head SHA shown on the run, and the conclusion line for each step. Verify the head SHA equals `<COMMIT_SHA>`:

```
git ls-remote https://github.com/<owner>/<repo>.git refs/heads/publish/clean-main-squash   # expect <COMMIT_SHA>
git ls-remote https://github.com/<owner>/<repo>.git refs/heads/main                        # expect 459529fea3ef2ec878133ff0b28fe23de843723f until step 9
```

## 2. GitHub and Vercel readiness

| # | Check | How | Pass criterion | Status |
| --- | --- | --- | --- | --- |
| G1 | GitHub check on the head | PR #13 Checks tab or the Actions run | `Test, typecheck, lint and build`: Success on `<COMMIT_SHA>` | PENDING |
| G2 | Vercel "Preview Comments" check on the head | PR checks | Passed | PENDING |
| G3 | Vercel preview deployment READY for `<COMMIT_SHA>` | Owner signed in to Vercel: Deployments, select the preview | State Ready; deployment commit equals `<COMMIT_SHA>` (tree/commit mismatch is a FAIL); build log shows a successful genuine build | BLOCKED owner sign-in |
| G4 | Preview protection on | `curl -sI "<PREVIEW_URL>/" \| head -1` from a machine that is not signed in | answers a protection response (401, or a redirect to Vercel login), not 200 | PENDING |
| G5 | No bypass created | Vercel project Settings, Deployment Protection: no Shareable Link, no Protection Bypass for Automation, no exception for the preview | none exist | BLOCKED owner |
| G6 | Production unchanged before merge | `git ls-remote ... main` and Vercel production deployment | still `459529f` | PENDING |

## 3. Deployed checks: routes and content gates (preview via the owner's signed-in browser; again against production after step 9; again against `https://jolusecurity.com` in step 11)

Set `HOST` to the public host for the public runs. For the protected preview, the owner opens each URL in a signed-in browser, and reads the status from DevTools, Network (or the tab title for the 404 page); engineering does not receive any cookie or token.

Routes in code (verified by listing `app/**/page.tsx` in this worktree): the homepage, `/blog` (a live noindex placeholder), and 20 gated routes. Expected from the request: "all 20 unpublished routes genuine 404". The code lists 20 gated pages (7 services, 4 industries, 4 insights, 3 locations, about, privacy), which are the 20 expected to be 404; `/blog` is a separate live noindex placeholder recorded under PA-04. (An earlier draft of this document miscounted the gated routes as 19; the list below has 20 entries.)

| # | Check | Command (public host) | Pass criterion | Status |
| --- | --- | --- | --- | --- |
| PA-01 | Homepage OK | `curl -s -o /dev/null -w "%{http_code} %{url_effective}\n" -L "$HOST/"` | 200 | PENDING |
| PA-02 | 20 gated routes answer a GENUINE 404 | see loop below | every line `404`, no redirect, not a 200 with a "not found" body | PENDING |
| PA-03 | Educational and Retail industries unavailable | `curl -s -o /dev/null -w "%{http_code}\n" "$HOST/industries/educational"` and `.../industries/retail` | 404 (these two have no route files in this worktree: `app/industries/` holds commercial, construction, hospitality, residential only) | PENDING |
| PA-04 | `/blog` placeholder | `curl -s "$HOST/blog" \| grep -io '<meta name="robots"[^>]*>'` | 200 with `noindex` (code: `LIVE_PAGES` marks it `indexable: false`). If the coordinator wants it to be 404 this is a code change, not an acceptance decision | PENDING |
| PA-05 | `/locations/migori` unavailable | `curl -s -o /dev/null -w "%{http_code}\n" "$HOST/locations/migori"` | 404 | PENDING |
| PA-06 | Homepage-only sitemap | `curl -s "$HOST/sitemap.xml"` | exactly one `<url>`: `https://jolusecurity.com/` (the sitemap function returns live indexable pages plus gated pages that passed the gate; `/blog` is noindex and excluded) | PENDING |
| PA-07 | robots | `curl -s "$HOST/robots.txt"` | `Allow: /`, `Disallow: /api/`, `Sitemap: https://jolusecurity.com/sitemap.xml` | PENDING |
| PA-08 | No draft leakage | `for p in / /blog; do curl -s "$HOST$p" \| grep -ciE 'DRAFT|\[\[VERIFY|lorem|TODO|migori|PSRA licen[cs]e number'; done` and in the browser `view-source:` search for `[[`, `VERIFY`, `draft`; also grep the sitemap and robots | 0 matches on each page. Draft text must not appear in HTML, RSC payload (`curl -s "$HOST/" \| grep -o 'self.__next_f.push' \| wc -l` only counts; search the payload for the same terms) or JSON-LD | PENDING |
| PA-09 | Canonical metadata | `curl -s "$HOST/" \| grep -io '<link rel="canonical"[^>]*>'` | `https://jolusecurity.com/` (the host in `lib/site-config.ts`), identical on `www` and on `*.vercel.app` (not the preview host) | PENDING |
| PA-10 | Titles, description, Open Graph and Twitter tags | `curl -s "$HOST/" \| grep -ioE '<title>[^<]*|<meta (name\|property)="(description\|og:[a-z:]+\|twitter:[a-z:]+)"[^>]*>'` | present and consistent with the approved text; no invented claim | PENDING |
| PA-11 | Security headers | `curl -sI "$HOST/" \| grep -iE 'x-content-type-options\|referrer-policy\|strict-transport-security\|permissions-policy'` | the four headers from `next.config.ts` present | PENDING |
| PA-12 | `www` and apex behaviour | `curl -sI "https://www.jolusecurity.com/" \| head -5` | per the Vercel domain setting (a redirect to the apex or the same page); canonical stays the apex | PENDING (after step 10) |

Loop for PA-02 (the 20 gated routes, from `app/**/page.tsx`):

```
for p in /about /privacy \
  /services/alarm-response /services/cctv-installation /services/electric-fencing /services/events-security \
  /services/k9-unit-services /services/manned-guarding /services/vip-close-protection \
  /industries/commercial /industries/construction /industries/hospitality /industries/residential \
  /insights/how-much-does-cctv-installation-cost-in-kenya \
  /insights/how-much-does-it-cost-to-hire-a-security-guard-in-kenya \
  /insights/how-to-choose-a-security-company-in-kenya \
  /insights/how-to-verify-a-security-company-psra-licence \
  /locations/nairobi /locations/nakuru /locations/rongo; do
  printf '%s ' "$p"; curl -s -o /dev/null -w '%{http_code}\n' "$HOST$p"
done
```

A genuine 404 means HTTP status 404 from Next's `notFound()`, not a soft 404 (a 200 page that says "not found") and not a redirect to the homepage. Also check `curl -s "$HOST/services/alarm-response" | head -c 300` is the 404 page, not published content.

## 4. Deployed checks: user interface (owner's browser, signed in for the preview)

| # | Check | How | Pass criterion | Status |
| --- | --- | --- | --- | --- |
| UI-01 | Desktop layout | Browser at about 1440 px width: scroll the whole homepage | no overlap, clipped text, missing image placeholders, horizontal scroll; footer and sections render | PENDING |
| UI-02 | Tablet layout | about 768 px wide (DevTools device toolbar or a real tablet) | same | PENDING |
| UI-03 | Mobile layout | about 390 px wide and a real phone if possible | same; mobile action bar visible; no horizontal scroll | PENDING |
| UI-04 | Navigation | Click every nav and footer link, and the mobile menu open and close, including keyboard (Tab, Enter, Escape) | each link lands on a valid anchor or an expected 404 only for gated pages (the nav must not link to a gated route: record any 404 reached by a link as a FAIL) | PENDING |
| UI-05 | Referral field | Open the enquiry form: the optional "How did you hear about us?" select exists, has the documented sources (`lib/enquiry/referral.ts`), can stay empty, and an invalid value is not offered | present, optional | PENDING |
| UI-06 | Phone links | Inspect every call link | `href="tel:+254790298003"` and/or `tel:+254705038679` exactly as in `lib/site-config.ts`; the primary number equals the management-confirmed one (engineering checklist E10, management question Q3) | PENDING; number confirmation BLOCKED management |
| UI-07 | WhatsApp links | Inspect every WhatsApp link | `https://wa.me/254790298003` (plus greeting text); opens WhatsApp (do not send a message) | PENDING |
| UI-08 | Analytics inactive until consent | In DevTools Network with cache disabled, load the homepage; confirm no request to `googletagmanager.com` or `google-analytics.com`; in Settings (owner, names only) confirm `NEXT_PUBLIC_GA_MEASUREMENT_ID` is NOT set in Production or Preview (it is inlined at build time, so the build log and bundle must not contain a `G-` id: `curl -s "$HOST/" \| grep -oE 'G-[A-Z0-9]{4,20}' \| head`) | zero requests, no id; code does nothing without the variable (`lib/analytics/config.ts`) | PENDING |
| UI-09 | Core Web Vitals and performance | Real measurement only: Lighthouse (lab) run in Chrome DevTools or PageSpeed Insights on the deployed URL for mobile and desktop, saved report; field data only once real traffic exists (Search Console Core Web Vitals report or CrUX, which needs enough traffic). Record tool, date, URL, device profile and the figures the tool printed | the measured LCP, INP (or TBT in lab), CLS are recorded as printed; compare with Google's published thresholds quoted from the web.dev page at the time of reading. **No figure may be copied from memory, estimated or invented.** Lab and field numbers are not interchangeable | PENDING |
| UI-10 | Console errors | DevTools Console on each viewport | no uncaught errors | PENDING |

## 5. Deployed checks: enquiry form WITHOUT live delivery

On the PREVIEW (test mode, `ENQUIRY_DELIVERY=test` with `ENQUIRY_ALLOW_PRODUCTION_TEST=true`, no Resend or Upstash variables) nothing is ever sent. Do not do this section on production, where `live` delivery would send a real email (use `activation-checklist.md` A6 for that single test).

| # | Check | How | Pass criterion | Status |
| --- | --- | --- | --- | --- |
| FORM-01 | Validation | Submit empty; then each field invalid; consent unticked | field errors shown, no network request for invalid (or a 400), details kept | PENDING |
| FORM-02 | Honeypot not visible | View the form as a person; the hidden field is not reachable by keyboard | not visible, not focusable | PENDING |
| FORM-03 | Test-mode submit | Fill valid text (obviously a test), consent ticked, submit | the form says "Test mode: nothing was sent."; network response 200 `{ok:true, delivered:false, mode:"test"}`; no email arrives anywhere | PENDING |
| FORM-04 | Fail-closed outside test | Confirm in the build/environment list (names only) that the Preview scope has NO `RESEND_API_KEY`, `UPSTASH_*` | absent | BLOCKED owner |
| FORM-05 | Cross-origin refusal | `curl -s -X POST "$HOST/api/enquiry" -H 'content-type: application/json' -H 'origin: https://example.invalid' -d '{}'` (public host only, after step 10; no email can be sent with an empty body) | 4xx (not 200) | PENDING |
| FORM-06 | Junk costs nothing | Same body without `origin` | 400 from validation; no Redis command (Upstash counter unchanged: owner reads before and after) | PENDING (needs Upstash) |
| FORM-07 | Referral validated | Submit with each allowed referral value in test mode; and with an unlisted value in a request made by the owner's browser DevTools (Edit and Resend) | allowed values accepted; unlisted value rejected (400) | PENDING |
| FORM-08 | Visible fallback | Phone and WhatsApp offered beside the form and in the error states | present | PENDING |

## 6. Production gate additions (after step 9, before step 10)

| # | Check | Pass criterion | Status |
| --- | --- | --- | --- |
| PROD-01 | Re-run sections 3, 4 (UI-01 to UI-10) on the production `*.vercel.app` URL | same results as the preview | PENDING |
| PROD-02 | Production deployment commit equals the merged head and tree `<TREE_SHA>` (a squash or merge commit changes the commit SHA, not the tree if no one else committed) | tree compare: `git rev-parse origin/main^{tree}` equals `<TREE_SHA>` | PENDING |
| PROD-03 | Live delivery (single test) | `activation-checklist.md` A6 | PENDING |
| PROD-04 | Firewall rule in Log | `vercel-firewall-rule.md` stage 1 | PENDING |

## 7. Sign-off table

| Section | Result | Evidence reference | Date |
| --- | --- | --- | --- |
| 1 CI (C1 to C11) | | | |
| 2 GitHub and Vercel readiness (G1 to G6) | | | |
| 3 Routes and content gates (PA-01 to PA-12) | | | |
| 4 Interface (UI-01 to UI-10) | | | |
| 5 Form without delivery (FORM-01 to FORM-08) | | | |
| 6 Production additions | | | |

Failure rule: any FAIL in sections 1 to 3 blocks production authorisation (`launch-sequencing.md` step 8). A FAIL in sections 4 to 5 is triaged by the owner: content or gate leakage is critical; cosmetic items may be accepted by the owner in writing.
