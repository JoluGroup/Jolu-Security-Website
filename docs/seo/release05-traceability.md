# Release 05 traceability (lane TRC)

Computed from `lib/seo/traceability.ts`, `lib/seo/route-architecture.ts` and `lib/seo/page-classes.ts`. `tests/seo/keyword-coverage.test.mjs` fails if the figures below drift from the computation. Nothing in this document publishes a page, approves content or promises a search ranking, an AI-assistant recommendation or a rich result.

## Honest scope statement

- Full reconciliation of the original 500-row matrix is **NOT claimed** in this repository.
- The 311 keyword rows are traced here. The 181 non-keyword workbook rows are classified one by one, with a milestone, in `requirements-register-r05.md` (RECONSTRUCTED). Full reconciliation is claimed only if every mandatory requirement is mapped to a verified control; the register lists open mandatory pre-launch gaps, so it is not claimed.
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

The original workbooks were recovered and checksum-verified; they are held privately outside Git and must never be committed. The matrix, grouping and reconciliation derived from them are **RECONSTRUCTED** and labelled so. The historical reconciliation reports are **UNAVAILABLE**. "SOURCE RECOVERY DEFERRED" (the earlier status of all six rows) no longer describes any of them and stays in the status vocabulary only for history.

| Id | Artifact | Size | Status |
| --- | --- | --- | --- |
| SR-01 | Additional requirement rows | 189 rows | RECONSTRUCTED |
| SR-02 | Original traceability matrix | 500 rows | RECONSTRUCTED |
| SR-03 | Reconciliation groups | 271 groups | RECONSTRUCTED |
| SR-04 | AI-visibility prompt slots | 160 slots | RECOVERED |
| SR-05 | Original SEO and AEO workbooks | 2 workbooks | RECOVERED |
| SR-06 | Original reconciliation reports | reports | UNAVAILABLE |

Recovery vocabulary: RECOVERED (source available and checksum-verified, held privately), RECONSTRUCTED (rebuilt from recovered sources, not the original), UNAVAILABLE (the original is in no available source).

## Direct workbook figures versus derived engineering figures

Direct (counted from workbook cells, re-verified with openpyxl against the checksum-verified workbooks):

| Figure | Count | Basis |
| --- | --- | --- |
| Keyword rows | 311 | `KEYWORD MASTER!A6:A316` |
| Additional requirement rows | 181 | SEO sheets 123 (14, 14, 17, 17, 20, 15, 10, 8, 8) and AEO sheets 58 (15, 28, 15) |
| AI-visibility prompt slots | 160 | `Prompt tests!A4:C163`: 20 prompts x 4 platforms x 2 phases; all result cells blank |
| Additional ChatGPT runs (task T22) | 20 | `Execution!A29`; outside the 160-slot grid; tracked as TI-01 |
| Page map rows | 17 | `PAGE MAP & META!A6:A22` |
| Technical audit rows | 10 | `TECHNICAL AUDIT!A6:A15` |
| KPI rows | 8 | `KPI SCORECARD!A6:A13` |

Derived (not workbook cells; the derivation was re-run from the workbooks and compared, and the totals are not forced):

| Figure | Result of the re-run | Verdict |
| --- | --- | --- |
| 271 intent groups | 311 keywords with equal word sets after dropping the word "in" give 271 groups (231 singletons, 40 pairs); all 40 variant-labelled rows fall in a pair | Reproduced by the stated rule (the original grouping output is unavailable) |
| 189 additional rows | 181 workbook rows; 189 only by adding 8 synthesised prompt-group rows (phase x platform) | Arithmetic only; the convention is not fixed by the sources |
| 500-row matrix | 311 + 181 + 8 = 500; grouping the slots by prompt would give 311 + 181 + 20 = 512 | Arithmetic only; not a workbook figure and no workbook sheet is a matrix |

Documented unchanged: KW-086 and KW-087 remain unassigned; Educational and Retail remain PLANNED ONLY; the cluster sheet sums to 309 candidates while KEYWORD MASTER has 311 (the Compliance cluster, KW-295 and KW-296, is not on the sheet).

Statements in `release04b-traceability-update.md` that the workbooks were not available describe that earlier environment and are superseded by this section.

The 160 AI-visibility slots stay a POST-LAUNCH item (`PLQ-04`); no AI-visibility result exists. The 20 interim ChatGPT runs (T22) are tracked as `TI-01` in `lib/seo/traceability.ts`.
