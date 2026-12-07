# Requirements register (Release 05, lane RECON)

**RECONSTRUCTED.** This register was rebuilt on 2026-12-07 from the recovered workbooks (SEO `Jolu Security SEO Keyword(1).xlsx`, sha256 `9374da6f...abc815`; AEO `Jolu Security AEO & GEO.xlsx`, sha256 `18d3ef7a...e2be618`; both checksum-verified and held privately outside Git). It is not the original historical reconciliation report, which is UNAVAILABLE. Nothing in it publishes a page, approves content, or promises a ranking, an AI-assistant recommendation or a rich result. Workbook text is not reproduced; only ids, short labels and cell references appear.

`tests/seo/keyword-coverage.test.mjs` fails if the counts, ids or milestones below drift from the vocabulary in `lib/seo/traceability.ts`.

## What is in scope

All 181 non-keyword workbook data rows (SEO sheets 123: EXECUTIVE DASHBOARD 14, CLUSTER STRATEGY 14, PAGE MAP & META 17, 90 DAY ROADMAP 17, EDITORIAL CALENDAR 20, LOCAL SEO 15, TECHNICAL AUDIT 10, KPI SCORECARD 8, SOURCES & METHODS 8; AEO sheets 58: Audit 15, Execution 28, Content plan 15). The 311 keyword rows are traced in `release05-traceability.md`; the 160 AI-visibility prompt slots are in the last section. No row is dropped and no scope is added.

Id convention: Audit (A01-A15), Execution (T01-T28) and Content plan (C01-C15) rows and EDITORIAL CALENDAR rows (ED-01-ED-20) carry an id in the workbook. The other sheets have no id column; their ids (DASH-, CLU-, PM-, RM-, LOC-, TECH-, KPI-, SRC-) are the sheet prefix plus the position of the row (workbook row minus the header row), and the cell reference is given so each row can be found.

## Milestone vocabulary

| Milestone | Meaning |
| --- | --- |
| MANDATORY PRE-LAUNCH ACCEPTANCE | Must be accepted on the deployed candidate before launch: Core Web Vitals; form conversion testing; genuine production build; deployed publication-gate verification; enquiry delivery verification |
| POST-LAUNCH OPTIMIZATION | Can only start or only matters after publication: the 160 prompt slots (any pre-launch baseline is optional and not a launch blocker); the 20 ChatGPT runs; location reputation and reviews; Search Console monitoring; search performance measurement |
| PLANNED ARCHITECTURE/INTEGRATION EXPANSION | No route, record or integration exists by decision: CRM attribution; procurement guide; Educational industry; Retail industry |
| IMPLEMENTED | A repository control and its test exist (the test suite was not re-run by the reconstruction; see the lane report for suite results) |
| EVIDENCE-GATED | Built or specified but cannot be published until named evidence ids are attested by management |
| EXTERNAL ACTION | Work outside the repository (owner decision, directory and Business Profile work, keyword-tool exports) |
| DOCUMENTED DISPOSITION | Deliberate decision recorded in the repository |
| INFORMATIONAL | Workbook context or reference row with no deliverable |

The last three are reconstruction classes that cannot honestly be forced into the five named milestones; they exist so that no row is dropped. A row has one primary milestone, chosen by its open remainder. Where a row also touches a mandatory topic or another milestone, that is listed in its topic column.

## Counts by milestone

| Milestone | Rows |
| --- | --- |
| MANDATORY PRE-LAUNCH ACCEPTANCE | 4 |
| POST-LAUNCH OPTIMIZATION | 42 |
| PLANNED ARCHITECTURE/INTEGRATION EXPANSION | 6 |
| IMPLEMENTED | 22 |
| EVIDENCE-GATED | 79 |
| EXTERNAL ACTION | 14 |
| DOCUMENTED DISPOSITION | 2 |
| INFORMATIONAL | 12 |
| Total | 181 |

| Sheet | MANDATORY PRE-LAUNCH ACCEPTANCE | POST-LAUNCH OPTIMIZATION | PLANNED ARCHITECTURE/INTEGRATION EXPANSION | IMPLEMENTED | EVIDENCE-GATED | EXTERNAL ACTION | DOCUMENTED DISPOSITION | INFORMATIONAL |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EXECUTIVE DASHBOARD | 0 | 1 | 0 | 3 | 1 | 1 | 0 | 8 |
| CLUSTER STRATEGY | 0 | 0 | 2 | 0 | 12 | 0 | 0 | 0 |
| PAGE MAP & META | 0 | 0 | 2 | 1 | 14 | 0 | 0 | 0 |
| 90 DAY ROADMAP | 2 | 3 | 0 | 1 | 7 | 3 | 1 | 0 |
| EDITORIAL CALENDAR | 0 | 15 | 0 | 0 | 4 | 0 | 1 | 0 |
| LOCAL SEO | 0 | 6 | 0 | 0 | 6 | 3 | 0 | 0 |
| TECHNICAL AUDIT | 1 | 1 | 0 | 6 | 1 | 1 | 0 | 0 |
| KPI SCORECARD | 0 | 7 | 1 | 0 | 0 | 0 | 0 | 0 |
| SOURCES & METHODS | 0 | 1 | 0 | 0 | 0 | 3 | 0 | 4 |
| Audit | 0 | 2 | 0 | 6 | 6 | 1 | 0 | 0 |
| Execution | 1 | 6 | 0 | 5 | 14 | 2 | 0 | 0 |
| Content plan | 0 | 0 | 1 | 0 | 14 | 0 | 0 | 0 |

## Mandatory pre-launch gaps

Five items are mandatory pre-launch acceptance. For each, the table states what the repository already controls. Items 1 and 2 have no repository control, items 3 and 4 have partial coverage, and item 5 is covered by a control whose evidence is still pending. These gaps are proposals only: this lane does not edit gate files (`lib/seo/release-gates.ts`), so nothing here changes the gate or claims that the items are satisfied.

| # | Mandatory item | Source (workbook rows) | Existing control | Verdict |
| --- | --- | --- | --- | --- |
| 1 | Core Web Vitals | TECH-03 (`TECHNICAL AUDIT!A8`), RM-09 (`90 DAY ROADMAP!C14`, mobile and speed part) | None. `implementation-matrix.md` section 1 records "not done here"; no PRG or PLQ item | GAP |
| 2 | Genuine production build | T07 (`Execution!A11`), T03 (`Execution!A7`), A11 (`Audit!A14`), A12 (`Audit!A15`), TECH-07 (`TECHNICAL AUDIT!A12`) all require raw server HTML; the evidence so far is a diagnostic build | None. `gate-architecture-r05.md` lists the blocked genuine build only as a residual risk; no PRG item | GAP |
| 3 | Deployed publication-gate verification | TECH-01 (`TECHNICAL AUDIT!A6`), T26 (`Execution!A12`), A09 (`Audit!A12`), RM-02 (`90 DAY ROADMAP!C7`), DASH-16 (`EXECUTIVE DASHBOARD!A16`) | Partial. PRG-03 (owner acceptance of the deployed candidate, apex canonical, www redirect) and PRG-06 (legacy URL crawl). Gate behaviour is tested in the suite, not on the deployed candidate | PARTIAL GAP |
| 4 | Form conversion testing | RM-16 (`90 DAY ROADMAP!C21`), T20 (`Execution!A27`) | Tracking events exist (PLQ-03, post-launch activation); PRG-03 covers forms functionally. No CRO test, lead-routing test or response-time target | PARTIAL GAP |
| 5 | Enquiry delivery verification | T20 (lead routing), T27 (`Execution!A10`), TECH-09 (`TECHNICAL AUDIT!A14`) | PRG-05 (one authorised test enquiry, provider acceptance and mailbox receipt). Status PENDING | COVERED BY CONTROL; evidence pending |

### Impact and proposed resolution

1. **Core Web Vitals.** Impact: launching without any mobile LCP, INP or CLS measurement; the workbook acceptance ("issues logged and fixed") cannot be shown. Proposed: a release item requiring a mobile PageSpeed Insights (or equivalent field and lab) run on the deployed candidate for the homepage and each page about to be approved, with results and fixes logged and a named verifier. Owner: developer; outside this lane because it needs gate-file and deployment access.
2. **Genuine production build.** Impact: every raw-HTML, metadata and server-rendering claim is evidenced only on a diagnostic build with local fonts; an unmodified `next build` has not been shown to succeed. Proposed: a release item requiring an unmodified `next build` of the exact release commit on a networked builder (for example the hosting provider's own build), with commit hash and build log reference recorded, followed by the raw-HTML check (T03, T07) against that build.
3. **Deployed publication-gate verification.** Impact: the gate is proven by the test suite, but nothing requires proof that the deployed candidate answers 404 for every unapproved path, serves a sitemap equal to the approved manifest, emits no unapproved URL in HTML, RSC output, navigation or JSON-LD, and sets the intended robots and canonical signals. Proposed: a release item with a post-deploy checklist or script run against the deployed URL, output attached as evidence, covering the publication manifest, sitemap, robots, canonical and www redirect.
4. **Form conversion testing.** Impact: forms could be functional (PRG-03) yet untested for validation, abuse control, tracked events and lead routing. The workbook schedules the CRO test in weeks 10 to 11 (after launch); the owner brief makes form conversion testing mandatory before launch. Proposed: split the row. Pre-launch acceptance is test submissions on each form variant, validation and spam-control behaviour, call and WhatsApp link behaviour, and a recorded lead-routing path and response-time target. Post-launch optimisation (funnel improvements) stays with PLQ-03.
5. **Enquiry delivery verification.** No gap in control: PRG-05 requires provider acceptance and mailbox receipt for one authorised test enquiry. It remains PENDING and no evidence is claimed.

## Register (181 rows)

Bracketed GAP-A, GAP-B and PARTIAL flags come from the reconstruction (no carrier, sheet-level carrier only, partly covered). Columns: classification is the reconstruction class from the reconciliation matrix; "Related mandatory topic" lists the mandatory pre-launch topic a row depends on even where its primary milestone is different.

| Id | Sheet and cell | Pri | Class | Milestone | Topic or related mandatory topic | Repository carrier |
| --- | --- | --- | --- | --- | --- | --- |
| DASH-05 | EXECUTIVE DASHBOARD!A5 | - | informational | INFORMATIONAL | - |  (Research date) |
| DASH-06 | EXECUTIVE DASHBOARD!A6 | - | informational | INFORMATIONAL | - |  (Market) |
| DASH-07 | EXECUTIVE DASHBOARD!A7 | - | post-launch | POST-LAUNCH OPTIMIZATION | GA4 activation; related mandatory: form conversion testing | PLQ-03 |
| DASH-08 | EXECUTIVE DASHBOARD!A8 | - | informational | INFORMATIONAL | - |  (Recount 311 matches) |
| DASH-09 | EXECUTIVE DASHBOARD!A9 | - | informational | INFORMATIONAL | - |  (Recount 98 matches) |
| DASH-10 | EXECUTIVE DASHBOARD!A10 | - | informational | INFORMATIONAL | - |  (Recount 194 matches) |
| DASH-11 | EXECUTIVE DASHBOARD!A11 | - | informational | INFORMATIONAL | - |  (Recount 19 matches) |
| DASH-12 | EXECUTIVE DASHBOARD!A12 | - | implemented | IMPLEMENTED | - | lib/seo/workbook-keywords.ts header; docs/seo/implementation-matrix.md Rules applied (Metrics not stored; Not validated) |
| DASH-13 | EXECUTIVE DASHBOARD!A13 | - | informational | INFORMATIONAL | - |  (Website evidence source) |
| DASH-14 | EXECUTIVE DASHBOARD!A14 | - | evidence-gated | EVIDENCE-GATED | - | CMP-01..CMP-04;CLM-01 (Licence claims need verified evidence) |
| DASH-15 | EXECUTIVE DASHBOARD!A15 | - | informational | INFORMATIONAL | - |  (Planning horizon) |
| DASH-16 | EXECUTIVE DASHBOARD!A16 | - | implemented | IMPLEMENTED | related mandatory: deployed publication-gate verification | lib/seo/route-architecture.ts;PRG-06 (Slugs treated as proposals; live crawl in PRG-06) |
| DASH-18 | EXECUTIVE DASHBOARD!A18 | - | implemented | IMPLEMENTED | - | lib/seo/route-architecture.ts;tests/seo/keyword-coverage.test.mjs (One intent one canonical URL) |
| DASH-19 | EXECUTIVE DASHBOARD!A19 | - | external | EXTERNAL ACTION | - | docs/seo/implementation-matrix.md s9 (GSC and keyword-tool exports not provisioned) |
| CLU-01 | CLUSTER STRATEGY!A6 | - | evidence-gated | EVIDENCE-GATED | - | / (published);/locations/* (gated) (Mixed: homepage published, location pages gated) |
| CLU-02 | CLUSTER STRATEGY!A7 | - | evidence-gated | EVIDENCE-GATED | - | destination pages built-unpublished; keyword-map.ts (Destination page built and gated) |
| CLU-03 | CLUSTER STRATEGY!A8 | - | evidence-gated | EVIDENCE-GATED | - | destination pages built-unpublished; keyword-map.ts (Destination page built and gated) |
| CLU-04 | CLUSTER STRATEGY!A9 | - | evidence-gated | EVIDENCE-GATED | - | destination pages built-unpublished; keyword-map.ts (Destination page built and gated) |
| CLU-05 | CLUSTER STRATEGY!A10 | - | evidence-gated | EVIDENCE-GATED | - | destination pages built-unpublished; keyword-map.ts (Destination page built and gated) |
| CLU-06 | CLUSTER STRATEGY!A11 | - | evidence-gated | EVIDENCE-GATED | - | destination pages built-unpublished; keyword-map.ts (Destination page built and gated) |
| CLU-07 | CLUSTER STRATEGY!A12 | - | evidence-gated | EVIDENCE-GATED | - | destination pages built-unpublished; keyword-map.ts (Destination page built and gated) |
| CLU-08 | CLUSTER STRATEGY!A13 | - | evidence-gated | EVIDENCE-GATED | - | destination pages built-unpublished; keyword-map.ts (Destination page built and gated) |
| CLU-09 | CLUSTER STRATEGY!A14 | - | evidence-gated | EVIDENCE-GATED | - | destination pages built-unpublished; keyword-map.ts (Destination page built and gated) |
| CLU-10 | CLUSTER STRATEGY!A15 | - | evidence-gated | EVIDENCE-GATED | - | destination pages built-unpublished; keyword-map.ts (Destination page built and gated) |
| CLU-11 | CLUSTER STRATEGY!A16 | - | documented-disposition | PLANNED ARCHITECTURE/INTEGRATION EXPANSION | Educational industry | PLANNED_ONLY_PATHS /industries/educational (No route by decision) |
| CLU-12 | CLUSTER STRATEGY!A17 | - | documented-disposition | PLANNED ARCHITECTURE/INTEGRATION EXPANSION | Retail industry | PLANNED_ONLY_PATHS /industries/retail (No route by decision) |
| CLU-13 | CLUSTER STRATEGY!A18 | - | evidence-gated | EVIDENCE-GATED | - | destination pages built-unpublished; keyword-map.ts (Destination page built and gated) |
| CLU-14 | CLUSTER STRATEGY!A19 | - | evidence-gated | EVIDENCE-GATED | - | destination pages built-unpublished; keyword-map.ts (Destination page built and gated) |
| PM-01 | PAGE MAP & META!B6 | P1 | implemented | IMPLEMENTED | - | route=/;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (Live homepage; owner-approved title kept) |
| PM-02 | PAGE MAP & META!B7 | P1 | evidence-gated | EVIDENCE-GATED | - | route=/services/manned-guarding;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| PM-03 | PAGE MAP & META!B8 | P2 | evidence-gated | EVIDENCE-GATED | - | route=/services/events-security;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| PM-04 | PAGE MAP & META!B9 | P2 | evidence-gated | EVIDENCE-GATED | - | route=/services/k9-unit-services;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| PM-05 | PAGE MAP & META!B10 | P1 | evidence-gated | EVIDENCE-GATED | - | route=/services/cctv-installation;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| PM-06 | PAGE MAP & META!B11 | P1 | evidence-gated | EVIDENCE-GATED | - | route=/services/electric-fencing;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| PM-07 | PAGE MAP & META!B12 | P2 | evidence-gated | EVIDENCE-GATED | - | route=/services/alarm-response;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| PM-08 | PAGE MAP & META!B13 | P2 | evidence-gated | EVIDENCE-GATED | - | route=/services/vip-close-protection;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| PM-09 | PAGE MAP & META!B14 | P1 | evidence-gated | EVIDENCE-GATED | - | route=/locations/nairobi;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| PM-10 | PAGE MAP & META!B15 | P1 | evidence-gated | EVIDENCE-GATED | - | route=/locations/nakuru;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| PM-11 | PAGE MAP & META!B16 | P2 | evidence-gated | EVIDENCE-GATED | - | route=/locations/rongo;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| PM-12 | PAGE MAP & META!B17 | P2 | evidence-gated | EVIDENCE-GATED | - | route=/industries/residential;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| PM-13 | PAGE MAP & META!B18 | P2 | evidence-gated | EVIDENCE-GATED | - | route=/industries/commercial;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| PM-14 | PAGE MAP & META!B19 | P2 | documented-disposition | PLANNED ARCHITECTURE/INTEGRATION EXPANSION | Educational industry | route=/industries/educational;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (PLANNED ONLY; no route/record by decision) |
| PM-15 | PAGE MAP & META!B20 | P2 | documented-disposition | PLANNED ARCHITECTURE/INTEGRATION EXPANSION | Retail industry | route=/industries/retail;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (PLANNED ONLY; no route/record by decision) |
| PM-16 | PAGE MAP & META!B21 | P2 | evidence-gated | EVIDENCE-GATED | - | route=/industries/hospitality;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| PM-17 | PAGE MAP & META!B22 | P2 | evidence-gated | EVIDENCE-GATED | - | route=/industries/construction;lib/seo/planned-pages.ts;lib/seo/publication-requirements.ts (IMPLEMENTED BUT UNPUBLISHED; publication gate) |
| RM-01 | 90 DAY ROADMAP!C6 | P1 | post-launch | POST-LAUNCH OPTIMIZATION | Search Console monitoring; conversion tracking set-up; related mandatory: form conversion testing | PLQ-01;PLQ-03 |
| RM-02 | 90 DAY ROADMAP!C7 | P1 | external | EXTERNAL ACTION | related mandatory: deployed publication-gate verification | PRG-06 (Live crawl of legacy URLs) |
| RM-03 | 90 DAY ROADMAP!C8 | P1 | external | EXTERNAL ACTION | - | docs/seo/implementation-matrix.md s9 (Keyword metrics validation outside repo; none stored) |
| RM-04 | 90 DAY ROADMAP!C9 | P1 | implemented | IMPLEMENTED | related mandatory: deployed publication-gate verification | lib/seo/route-architecture.ts#reconciledPath;keywordDestinations |
| RM-05 | 90 DAY ROADMAP!C10 | P1 | documented-disposition | DOCUMENTED DISPOSITION | - | docs/seo/release04-technical-audit.md (title unchanged) (Homepage title/H1 not rewritten by owner decision; Release 03 design frozen) |
| RM-06 | 90 DAY ROADMAP!C11 | P1 | evidence-gated | EVIDENCE-GATED | - | /services/manned-guarding;COM-05,CNT-10,SVC-MG-* |
| RM-07 | 90 DAY ROADMAP!C12 | P1 | evidence-gated | EVIDENCE-GATED | - | /services/cctv-installation;/services/electric-fencing |
| RM-08 | 90 DAY ROADMAP!C13 | P1 | external | EXTERNAL ACTION | - | PLQ-05;OFF-*-01,-02,-05 (GBP ownership/NAP; GBP eligibility documented in inventory B) |
| RM-09 | 90 DAY ROADMAP!C14 | P1 | implemented | MANDATORY PRE-LAUNCH ACCEPTANCE | Core Web Vitals (mobile and speed remainder; structured data and internal links are implemented) | lib/seo/json-ld.ts;lib/seo/links.ts;app/sitemap.ts [GAP-B] |
| RM-10 | 90 DAY ROADMAP!C15 | P1 | evidence-gated | EVIDENCE-GATED | - | /locations/nairobi;/locations/nakuru;OFF-NBO-*,OFF-NAK-* |
| RM-11 | 90 DAY ROADMAP!C16 | P2 | evidence-gated | EVIDENCE-GATED | - | /insights/how-to-verify-a-security-company-psra-licence;INS-* (PSRA explainer routed; guard-hiring guide = how-to-choose route) |
| RM-12 | 90 DAY ROADMAP!C17 | P2 | evidence-gated | EVIDENCE-GATED | - | /services/events-security;k9-unit-services;alarm-response;vip-close-protection |
| RM-13 | 90 DAY ROADMAP!C18 | P2 | evidence-gated | EVIDENCE-GATED | - | /industries/construction;residential;commercial |
| RM-14 | 90 DAY ROADMAP!C19 | P2 | post-launch | POST-LAUNCH OPTIMIZATION | Legitimate backlink development | PLQ-07 |
| RM-15 | 90 DAY ROADMAP!C20 | P2 | evidence-gated | EVIDENCE-GATED | - | RM-COST-GUIDES;/insights/*cost* (Educational cost-driver content only; no figures) |
| RM-16 | 90 DAY ROADMAP!C21 | P1 | post-launch | MANDATORY PRE-LAUNCH ACCEPTANCE | Form conversion testing | PLQ-03 (tracking only) [GAP-B] |
| RM-17 | 90 DAY ROADMAP!C22 | P1 | post-launch | POST-LAUNCH OPTIMIZATION | Search performance measurement | PLQ-08 |
| ED-01 | EDITORIAL CALENDAR!A6 | P3 | evidence-gated | EVIDENCE-GATED | - | route=/insights/how-much-does-it-cost-to-hire-a-security-guard-in-kenya (built-unpublished) |
| ED-02 | EDITORIAL CALENDAR!A7 | P3 | evidence-gated | EVIDENCE-GATED | - | route=/insights/how-to-choose-a-security-company-in-kenya (built-unpublished) |
| ED-03 | EDITORIAL CALENDAR!A8 | P2 | evidence-gated | EVIDENCE-GATED | - | route=/insights/how-to-verify-a-security-company-psra-licence (built-unpublished) |
| ED-04 | EDITORIAL CALENDAR!A9 | P2 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-05 | EDITORIAL CALENDAR!A10 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-06 | EDITORIAL CALENDAR!A11 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-07 | EDITORIAL CALENDAR!A12 | P3 | evidence-gated | EVIDENCE-GATED | - | route=/insights/how-much-does-cctv-installation-cost-in-kenya (built-unpublished) |
| ED-08 | EDITORIAL CALENDAR!A13 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-09 | EDITORIAL CALENDAR!A14 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-10 | EDITORIAL CALENDAR!A15 | P3 | documented-disposition | DOCUMENTED DISPOSITION | - | KW-212 on /services/electric-fencing; docs/seo/implementation-matrix.md s6 (No separate article by design) |
| ED-11 | EDITORIAL CALENDAR!A16 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-12 | EDITORIAL CALENDAR!A17 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-13 | EDITORIAL CALENDAR!A18 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-14 | EDITORIAL CALENDAR!A19 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-15 | EDITORIAL CALENDAR!A20 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-16 | EDITORIAL CALENDAR!A21 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-17 | EDITORIAL CALENDAR!A22 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-18 | EDITORIAL CALENDAR!A23 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-19 | EDITORIAL CALENDAR!A24 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| ED-20 | EDITORIAL CALENDAR!A25 | P3 | post-launch | POST-LAUNCH OPTIMIZATION | Editorial publishing (PLQ-06) | PLQ-06;editorial-planned route (Route not built) |
| LOC-01 | LOCAL SEO!B6 | P1 | evidence-gated | EVIDENCE-GATED | - | OFF-NBO/NAK/RON-01,-02,-05 (lib/seo/publication-requirements.ts) |
| LOC-02 | LOCAL SEO!B7 | P1 | external | EXTERNAL ACTION | - | docs/seo/release04-evidence-gated-inventory.md B (GBP eligibility) (GBP account work outside repo) |
| LOC-03 | LOCAL SEO!B8 | P1 | evidence-gated | EVIDENCE-GATED | - | /locations/nairobi |
| LOC-04 | LOCAL SEO!B9 | P2 | external | POST-LAUNCH OPTIMIZATION | Location reputation and reviews | implementation-matrix s1 row 7 (sheet-level: GBP/NAP deferred) [GAP-B] |
| LOC-05 | LOCAL SEO!B10 | P2 | post-launch | POST-LAUNCH OPTIMIZATION | - | PLQ-07;PLQ-05 |
| LOC-06 | LOCAL SEO!B11 | P1 | evidence-gated | EVIDENCE-GATED | - | OFF-NBO/NAK/RON-01,-02,-05 (lib/seo/publication-requirements.ts) |
| LOC-07 | LOCAL SEO!B12 | P1 | external | EXTERNAL ACTION | - | docs/seo/release04-evidence-gated-inventory.md B (GBP eligibility) (GBP account work outside repo) |
| LOC-08 | LOCAL SEO!B13 | P1 | evidence-gated | EVIDENCE-GATED | - | /locations/nakuru |
| LOC-09 | LOCAL SEO!B14 | P2 | external | POST-LAUNCH OPTIMIZATION | Location reputation and reviews | implementation-matrix s1 row 7 (sheet-level: GBP/NAP deferred) [GAP-B] |
| LOC-10 | LOCAL SEO!B15 | P2 | post-launch | POST-LAUNCH OPTIMIZATION | - | PLQ-07;PLQ-05 |
| LOC-11 | LOCAL SEO!B16 | P1 | evidence-gated | EVIDENCE-GATED | - | OFF-NBO/NAK/RON-01,-02,-05 (lib/seo/publication-requirements.ts) |
| LOC-12 | LOCAL SEO!B17 | P1 | external | EXTERNAL ACTION | - | docs/seo/release04-evidence-gated-inventory.md B (GBP eligibility) (GBP account work outside repo) |
| LOC-13 | LOCAL SEO!B18 | P2 | evidence-gated | EVIDENCE-GATED | - | /locations/rongo |
| LOC-14 | LOCAL SEO!B19 | P2 | external | POST-LAUNCH OPTIMIZATION | Location reputation and reviews | implementation-matrix s1 row 7 (sheet-level: GBP/NAP deferred) [GAP-B] |
| LOC-15 | LOCAL SEO!B20 | P2 | post-launch | POST-LAUNCH OPTIMIZATION | - | PLQ-07;PLQ-05 |
| TECH-01 | TECHNICAL AUDIT!A6 | Critical | implemented | IMPLEMENTED | related mandatory: deployed publication-gate verification | app/robots.ts;app/sitemap.ts;lib/seo/metadata.ts;tests/seo/technical-seo.test.mjs (GSC check is PLQ-01 (post-launch)) |
| TECH-02 | TECHNICAL AUDIT!A7 | Critical | implemented | IMPLEMENTED | - | lib/seo/route-architecture.ts;lib/seo/links.ts;tests/seo/keyword-coverage.test.mjs |
| TECH-03 | TECHNICAL AUDIT!A8 | High | documented-disposition | MANDATORY PRE-LAUNCH ACCEPTANCE | Core Web Vitals | docs/seo/implementation-matrix.md s1 row 8 ("Core Web Vitals measurement not done here") (No PRG or PLQ item carries LCP/INP/CLS measurement) [GAP-B] |
| TECH-04 | TECHNICAL AUDIT!A9 | High | implemented | IMPLEMENTED | related mandatory: genuine production build | lib/seo/json-ld.ts;lib/seo/service-json-ld.ts;lib/seo/page-json-ld.ts;components/aeo/breadcrumbs.tsx (Rich Results Test run not documented; LocalBusiness withheld until NAP attested) |
| TECH-05 | TECHNICAL AUDIT!A10 | Critical | evidence-gated | EVIDENCE-GATED | - | lib/claims.ts;CMP-01..04;CLM-01;T14 |
| TECH-06 | TECHNICAL AUDIT!A11 | Critical | post-launch | POST-LAUNCH OPTIMIZATION | GA4 activation; related mandatory: form conversion testing | PLQ-01;PLQ-03;lib/analytics/* (Events implemented; GA4 activation post-launch) |
| TECH-07 | TECHNICAL AUDIT!A12 | High | implemented | IMPLEMENTED | related mandatory: genuine production build | lib/seo/page-metadata.ts;lib/seo/service-sections.ts;tests/seo/technical-seo.test.mjs |
| TECH-08 | TECHNICAL AUDIT!A13 | Medium | implemented | IMPLEMENTED | Image compression and filename checks have no carrier | components/photo-slot.tsx (alt);lib/photo-library.ts (clearance) (Alt text and clearance controlled; no documented compression or filename check) [PARTIAL] |
| TECH-09 | TECHNICAL AUDIT!A14 | High | external | EXTERNAL ACTION | related mandatory: enquiry delivery verification | PRG-01;PRG-02;lib/enquiry/* (Production release gate items PENDING; code controls exist) |
| TECH-10 | TECHNICAL AUDIT!A15 | High | implemented | IMPLEMENTED | - | tests/seo/location-distinctness.test.mjs;tests/seo/industry-distinct.test.mjs;lib/seo/text-policy.ts |
| KPI-01 | KPI SCORECARD!A6 | - | post-launch | POST-LAUNCH OPTIMIZATION | Search Console monitoring; search performance measurement | PLQ-01;PLQ-08 |
| KPI-02 | KPI SCORECARD!A7 | - | post-launch | POST-LAUNCH OPTIMIZATION | Search performance measurement | PLQ-08 |
| KPI-03 | KPI SCORECARD!A8 | - | post-launch | POST-LAUNCH OPTIMIZATION | Search performance measurement; CRM attribution half is PLANNED ARCHITECTURE/INTEGRATION EXPANSION (no repo item) | PLQ-03 (CRM attribution has no repo item) [PARTIAL] |
| KPI-04 | KPI SCORECARD!A9 | - | post-launch | POST-LAUNCH OPTIMIZATION | Search performance measurement | PLQ-03 |
| KPI-05 | KPI SCORECARD!A10 | - | post-launch | POST-LAUNCH OPTIMIZATION | Search performance measurement | PLQ-05 (nearest) (GBP interaction metrics not named by any PLQ item) [PARTIAL] |
| KPI-06 | KPI SCORECARD!A11 | - | post-launch | POST-LAUNCH OPTIMIZATION | Search Console monitoring; search performance measurement | PLQ-01;PLQ-08 |
| KPI-07 | KPI SCORECARD!A12 | - | post-launch | PLANNED ARCHITECTURE/INTEGRATION EXPANSION | CRM attribution | implementation-matrix s1 row 9 (sheet-level) (CRM pipeline value: no PLQ item or gate) [GAP-B] |
| KPI-08 | KPI SCORECARD!A13 | - | post-launch | POST-LAUNCH OPTIMIZATION | Search performance measurement | PLQ-08 (nearest) (Crawl-error count not named by PLQ-08) [PARTIAL] |
| SRC-01 | SOURCES & METHODS!A6 | - | informational | INFORMATIONAL | - | website evidence |
| SRC-02 | SOURCES & METHODS!A7 | - | informational | INFORMATIONAL | - | PSRA reference for CMP-*/CLM-* evidence |
| SRC-03 | SOURCES & METHODS!A8 | - | informational | INFORMATIONAL | - | PSRA reference for CMP-*/CLM-* evidence |
| SRC-04 | SOURCES & METHODS!A9 | - | informational | INFORMATIONAL | - | PSRA reference for CMP-*/CLM-* evidence |
| SRC-05 | SOURCES & METHODS!A10 | - | post-launch | POST-LAUNCH OPTIMIZATION | Search Console monitoring | PLQ-01 |
| SRC-06 | SOURCES & METHODS!A11 | - | external | EXTERNAL ACTION | - | implementation-matrix s1 row 10 (Applied as limits) |
| SRC-07 | SOURCES & METHODS!A12 | - | external | EXTERNAL ACTION | - | implementation-matrix s1 row 10 (Applied as limits) |
| SRC-08 | SOURCES & METHODS!A13 | - | external | EXTERNAL ACTION | - | implementation-matrix s1 row 10 (Applied as limits) |
| A01 | Audit!A4 | High | implemented | IMPLEMENTED | - | tests/seo/final-corrections.test.mjs (name forms);docs/seo/release04-technical-audit.md |
| A02 | Audit!A5 | High | evidence-gated | EVIDENCE-GATED | - | OFF-NBO/NAK/RON-* |
| A03 | Audit!A6 | Critical | evidence-gated | EVIDENCE-GATED | - | CMP-01..04;CLM-01;lib/claims.ts |
| A04 | Audit!A7 | High | implemented | IMPLEMENTED | - | tests/seo/technical-seo.test.mjs (zero-counter) |
| A05 | Audit!A8 | High | evidence-gated | EVIDENCE-GATED | - | /services/manned-guarding |
| A06 | Audit!A9 | High | evidence-gated | EVIDENCE-GATED | - | /services/vip-close-protection |
| A07 | Audit!A10 | High | external | EXTERNAL ACTION | - | PLQ-05 |
| A08 | Audit!A11 | Medium | evidence-gated | EVIDENCE-GATED | - | inventory F parentOrganization (A08,T28) |
| A09 | Audit!A12 | Critical | implemented | IMPLEMENTED | related mandatory: deployed publication-gate verification | robots/sitemap/canonical/schema verified; PLQ-01;PLQ-02 (GSC and Bing status open (post-launch)) |
| A10 | Audit!A13 | Critical | post-launch | POST-LAUNCH OPTIMIZATION | GA4 activation | PLQ-03;lib/analytics/* |
| A11 | Audit!A14 | Critical | implemented | IMPLEMENTED | related mandatory: genuine production build | docs/seo/release04-technical-audit.md (not reproduced) |
| A12 | Audit!A15 | High | implemented | IMPLEMENTED | related mandatory: genuine production build | docs/seo/release04-technical-audit.md (not reproduced) |
| A13 | Audit!A16 | High | implemented | IMPLEMENTED | - | name-form tests;T25 owner decision open |
| A14 | Audit!A17 | High | post-launch | POST-LAUNCH OPTIMIZATION | Search Console monitoring | PLQ-01;PLQ-08 (Off-site; open) |
| A15 | Audit!A18 | Medium | evidence-gated | EVIDENCE-GATED | - | location pages gated; cost drivers without figures |
| T01 | Execution!A4 | Critical | post-launch | POST-LAUNCH OPTIMIZATION | AI-visibility baseline (160 slots) | PLQ-04 |
| T25 | Execution!A5 | Critical | external | EXTERNAL ACTION | - | docs/management/question-evidence-map.md (T25) (Owner decision) |
| T02 | Execution!A6 | Critical | evidence-gated | EVIDENCE-GATED | - | CMP-01..04;CLM-01 (Management evidence) |
| T03 | Execution!A7 | Critical | implemented | IMPLEMENTED | related mandatory: genuine production build | docs/seo/release04-technical-audit.md raw-HTML check;PLQ-01 |
| T04 | Execution!A8 | Critical | post-launch | POST-LAUNCH OPTIMIZATION | GA4 activation; related mandatory: form conversion testing | PLQ-03;lib/analytics/events.ts (Code implemented; activation post-launch) |
| T05 | Execution!A9 | High | evidence-gated | EVIDENCE-GATED | - | ABT-01 |
| T27 | Execution!A10 | High | implemented | IMPLEMENTED | related mandatory: enquiry delivery verification | lib/enquiry/referral.ts;components/enquiry-form.tsx (Leads sheet is not in repo (see discrepancies)) |
| T07 | Execution!A11 | Critical | implemented | IMPLEMENTED | related mandatory: genuine production build | Next server rendering; tests/seo/technical-seo.test.mjs |
| T26 | Execution!A12 | High | implemented | IMPLEMENTED | related mandatory: deployed publication-gate verification | app/robots.ts;app/sitemap.ts;crawler-class table in technical audit (Crawler policy decision still owner-open) |
| T06 | Execution!A13 | High | external | EXTERNAL ACTION | - | PLQ-05;OFF-* |
| T08 | Execution!A14 | Medium | implemented | IMPLEMENTED | - | lib/seo/json-ld.ts;lib/seo/service-json-ld.ts |
| T28 | Execution!A15 | High | evidence-gated | EVIDENCE-GATED | - | /about;ABT-01;ABT-02 |
| T09 | Execution!A16 | High | evidence-gated | EVIDENCE-GATED | - | /services/manned-guarding;/services/cctv-installation |
| T10 | Execution!A17 | Medium | evidence-gated | EVIDENCE-GATED | - | /services/electric-fencing;alarm-response;events-security |
| T11 | Execution!A18 | Medium | evidence-gated | EVIDENCE-GATED | - | /services/k9-unit-services;/services/vip-close-protection |
| T12 | Execution!A19 | Medium | evidence-gated | EVIDENCE-GATED | - | /locations/nairobi |
| T13 | Execution!A20 | Medium | evidence-gated | EVIDENCE-GATED | - | /locations/nakuru;/locations/rongo |
| T14 | Execution!A21 | Medium | evidence-gated | EVIDENCE-GATED | - | inventory F (T14) |
| T15 | Execution!A22 | Medium | evidence-gated | EVIDENCE-GATED | - | inventory E (T15) [PARTIAL] |
| T16 | Execution!A23 | Medium | evidence-gated | EVIDENCE-GATED | Procurement-guide half (C12) is PLANNED ARCHITECTURE/INTEGRATION EXPANSION | /insights/how-to-verify-a-security-company-psra-licence;C12 no route (Procurement guide = brief C12: documented as new intent, no URL reserved) [GAP-B] |
| T17 | Execution!A24 | Medium | evidence-gated | EVIDENCE-GATED | - | /insights/*cost*;how-to-choose route |
| T18 | Execution!A25 | Medium | post-launch | POST-LAUNCH OPTIMIZATION | Legitimate backlink development | PLQ-07 |
| T19 | Execution!A26 | Medium | evidence-gated | EVIDENCE-GATED | - | /industries/hospitality;/industries/construction |
| T20 | Execution!A27 | Medium | post-launch | MANDATORY PRE-LAUNCH ACCEPTANCE | Form conversion testing; enquiry delivery verification (lead routing) | PRG-05 (enquiry delivery);PLQ-03 [GAP-B] |
| T21 | Execution!A28 | Medium | evidence-gated | EVIDENCE-GATED | - | T15 handling by analogy (Not cited by id in repo) [PARTIAL] |
| T22 | Execution!A29 | High | post-launch | POST-LAUNCH OPTIMIZATION | Interim 20-prompt ChatGPT run (tracked item TI-01; outside the 160 slots) | PLQ-04 (160 slots only) [GAP-A] |
| T23 | Execution!A30 | Medium | post-launch | POST-LAUNCH OPTIMIZATION | Search performance measurement | PLQ-08 (nearest) (Optimisation loop not named by PLQ-08) [PARTIAL] |
| T24 | Execution!A31 | Medium | post-launch | POST-LAUNCH OPTIMIZATION | Search performance measurement | PLQ-04 |
| C01 | Content plan!A5 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/services/manned-guarding |
| C02 | Content plan!A6 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/services/cctv-installation |
| C03 | Content plan!A7 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/services/electric-fencing |
| C04 | Content plan!A8 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/services/alarm-response |
| C05 | Content plan!A9 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/services/events-security |
| C06 | Content plan!A10 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/services/k9-unit-services |
| C07 | Content plan!A11 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/services/vip-close-protection |
| C08 | Content plan!A12 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/locations/nairobi |
| C09 | Content plan!A13 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/locations/nakuru |
| C10 | Content plan!A14 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/locations/rongo |
| C11 | Content plan!A15 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/insights/how-to-verify-a-security-company-psra-licence |
| C12 | Content plan!A16 | - | documented-disposition | PLANNED ARCHITECTURE/INTEGRATION EXPANSION | Procurement guide | BRIEF_ROUTES C12 canonical=null (New intent; no keyword, no route, no URL reserved; documented in inventory E) [GAP-B] |
| C13 | Content plan!A17 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/industries/hospitality |
| C14 | Content plan!A18 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/industries/construction |
| C15 | Content plan!A19 | - | evidence-gated | EVIDENCE-GATED | - | BRIEF_ROUTES canonical=/about |

## Prompt slots and tracked items (not among the 181 rows)

- **160 AI-visibility prompt slots**: `Prompt tests!A4:C163`, 20 prompts (P01-P20) x 4 platforms (ChatGPT, Gemini, Perplexity, Copilot) x 2 phases (baseline, day 90). Milestone: POST-LAUNCH OPTIMIZATION (carrier PLQ-04). The 80 baseline slots may be run before launch against the existing site, but running them is not a launch blocker and no result exists: every result cell is blank.
- **TI-01, the 20 additional ChatGPT runs**: task T22 (`Execution!A29`) is an interim directional rerun of the 20 prompts on ChatGPT only. It is outside the 160-slot grid and has no sheet row. Milestone: POST-LAUNCH OPTIMIZATION. It is tracked in `TRACKED_POST_LAUNCH_ITEMS` in `lib/seo/traceability.ts`, because PLQ-04 describes only the baseline and day-90 reads.
- Keyword rows KW-086 and KW-087 remain deliberately unassigned and the Educational and Retail keyword rows (KW-281 to KW-286) remain PLANNED ONLY; their register rows are CLU-11, CLU-12, PM-14 and PM-15 above.
- The cluster sheet lists 309 candidates while KEYWORD MASTER holds 311: the Compliance cluster (KW-295, KW-296) is missing from the sheet. The discrepancy is documented, not corrected.
