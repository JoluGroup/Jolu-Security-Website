# Release 05 traceability (lane TRC)

Computed from `lib/seo/traceability.ts`, `lib/seo/route-architecture.ts` and `lib/seo/page-classes.ts`. `tests/seo/keyword-coverage.test.mjs` fails if the figures below drift from the computation. Nothing in this document publishes a page, approves content or promises a search ranking, an AI-assistant recommendation or a rich result.

## Honest scope statement

- Full reconciliation of the original 500-row matrix is **NOT claimed** in this repository.
- Only the 311 keyword rows are present and traced here.
- A figure of 858 tests reported by an earlier account (Account 2) is historical and unverified. The repository's own test suite is the only test evidence.

## Status vocabulary

| Status | Meaning |
| --- | --- |
| PUBLISHED | Reachable through the publication gate (today: the homepage and the Blog placeholder only) |
| IMPLEMENTED BUT UNPUBLISHED | Route template, record, gate support and tests exist; the page answers 404 until approval, evidence and a manifest entry exist |
| EVIDENCE-GATED | Cannot be published until named evidence ids are attested by management |
| PLANNED ONLY | Destination kept in the keyword registry; no route and no record by decision |
| EDITORIAL PLANNED | Editorial topic with a destination path but no route |
| POST-LAUNCH | Measurement that can only start after publication (`PLQ-01` to `PLQ-08`) |
| EXTERNAL ACTION | Work outside the repository |
| SOURCE RECOVERY DEFERRED | Source rows not in the repository; neither dropped nor rebuilt |

## One canonical destination per primary intent

All 311 keyword rows are preserved. Each row has exactly one canonical destination, except two "near me" intents (KW-086, KW-087) that are deliberately unassigned because no single office is verified.

| Destination class | Keywords |
| --- | --- |
| Homepage | 9 |
| Services | 250 |
| Locations | 13 |
| Industries | 18 |
| Insights | 19 |
| Deliberately unassigned | 2 |

Release 05 routes added to the destination mapping (all IMPLEMENTED BUT UNPUBLISHED, EVIDENCE-GATED): `/industries/construction`, `/industries/commercial`, `/industries/residential`, `/industries/hospitality`, `/insights/how-to-choose-a-security-company-in-kenya`, `/insights/how-to-verify-a-security-company-psra-licence`, `/insights/how-much-does-it-cost-to-hire-a-security-guard-in-kenya`, `/insights/how-much-does-cctv-installation-cost-in-kenya`, `/about`, `/locations/nairobi`, `/locations/nakuru`, `/locations/rongo`, `/privacy`.

Educational (KW-281 to KW-283, `/industries/educational`) and Retail (KW-284 to KW-286, `/industries/retail`) keywords are **PLANNED ONLY**. They keep their destinations; they are not discarded, and the gate cannot publish them.

The other 15 insight keywords map to editorial destinations (EDITORIAL PLANNED, no route).

## Roadmap correction: cost guides

| Roadmap row | Previous | Now |
| --- | --- | --- |
| cost guides with verified ranges | NOT APPLICABLE | **APPLICABLE** as educational cost-driver content |

Scope: the two cost insight guides (`/insights/how-much-does-it-cost-to-hire-a-security-guard-in-kenya`, `/insights/how-much-does-cctv-installation-cost-in-kenya`). Status: IMPLEMENTED BUT UNPUBLISHED. Constraint kept: no numerical price, rate, range, discount, guarantee or cheapest-provider claim. Any figure stays blocked until management supplies and attests it.

## Source recovery register

Status of every row: **SOURCE RECOVERY DEFERRED**. Not N/A, not dropped, not rebuilt from assumptions. They are restored only from the original sources, when supplied.

| Id | Artifact | Size | Status |
| --- | --- | --- | --- |
| SR-01 | Additional requirement rows | 189 rows | SOURCE RECOVERY DEFERRED |
| SR-02 | Original traceability matrix | 500 rows | SOURCE RECOVERY DEFERRED |
| SR-03 | Reconciliation groups | 271 groups | SOURCE RECOVERY DEFERRED |
| SR-04 | AI-visibility prompt slots | 160 slots | SOURCE RECOVERY DEFERRED |
| SR-05 | Original SEO and AEO workbooks | 2 workbooks | SOURCE RECOVERY DEFERRED |
| SR-06 | Original reconciliation reports | reports | SOURCE RECOVERY DEFERRED |

The 160 AI-visibility slots stay a POST-LAUNCH item (`PLQ-04`); no AI-visibility result exists. Original workbooks and reports must never be committed to the public repository.
