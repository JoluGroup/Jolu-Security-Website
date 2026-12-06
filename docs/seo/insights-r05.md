# Insight guides, Release 05 (insights lane)

Status: four educational guides are written as UNPUBLISHED DRAFTS in `lib/seo/records/insights.ts`. No manifest entry, approval, ledger entry or evidence was added. Every route still answers a genuine 404 and the drafts reach no client bundle, sitemap, navigation, link, metadata, JSON-LD or RSC output.

## The four guides

| Route | Buyer intent | Workbook rows |
| --- | --- | --- |
| /insights/how-to-choose-a-security-company-in-kenya | Selecting a provider: prepare a site description, check credentials, put the same questions to each provider, compare proposals | KW-294 (primary); KW-311 absorbed (the buyer questions to ask a provider) |
| /insights/how-to-verify-a-security-company-psra-licence | Verifying a provider's credentials with the regulator and what to do when details do not match | KW-295 (primary); KW-296 absorbed (what the PSRA licence and registration mean for a buyer) |
| /insights/how-much-does-it-cost-to-hire-a-security-guard-in-kenya | Cost drivers of a guard arrangement, how a quotation is structured, what to compare | KW-293 (primary, pricing intent) |
| /insights/how-much-does-cctv-installation-cost-in-kenya | Cost drivers of a CCTV installation, how a quotation is structured, what to compare | KW-299 (primary, pricing intent) |

Each guide: answer-first ("The short answer" is the first section), at least nine sections including at least three FAQ sections, at least 600 words (floors in `INSIGHT_MIN_WORDS`, `INSIGHT_MIN_SECTIONS`, `INSIGHT_MIN_FAQ`, enforced by tests), a site-assessment enquiry pathway as the closing step before the FAQ, a unique proposed title and description (`INSIGHT_METADATA_DRAFTS`), and internal links only through class data (rendered only for pages that are themselves published). Cross-links: choose to verify, verify to choose, both cost guides to choose and verify, and each to its service page.

## Keyword traceability (no row dropped)

`INSIGHT_KEYWORD_PLAN` stores ids only; keyword text is read from the registry (`insightKeywords(slug)`). Rows whose planned page is a guide are "primary" (tests compare the plan with `WORKBOOK_KEYWORDS`). Two further informational rows currently have their own planned path with no route: KW-311 (what to ask before hiring) and KW-296 (what PSRA registration is). The brief asked the choose guide to include the buyer questions and the verify guide to include PSRA verification guidance, so their intent is answered inside those two guides ("Questions to ask a security company before you sign"; "What the PSRA licence and registration mean for a buyer"). Both rows stay in the registry untouched.

Open decision for the coordinator (one intent, one canonical URL): add `KEYWORD_OVERRIDES` entries in `lib/seo/route-architecture.ts` mapping KW-311 to the choose guide and KW-296 to the verify guide, and update the routing and traceability counts that depend on them. This lane did not edit that frozen shared file. Until then those two rows stay "editorial-planned" and unpublished, which is safe: no second URL exists for either intent.

Rows from the other workbook sheets that point at these guides (the editorial calendar, the roadmap, the execution plan and the content brief C11, which `BRIEF_ROUTES` already maps to the verify guide) keep their existing mappings.

## Cost guides: educational only

Written to the 04B pricing policy (`tests/seo/pricing-policy.test.mjs`, `docs/seo/release04b-gate-dispositions.md`): cost drivers, how a quotation is structured, what to compare and questions to ask. No money amount, range, rate, discount, guarantee, lowest-price claim or anything that reads as JOLU SECURITY's pricing; no digit at all in the cost guides (test). Price words appear only in the policy's educational frames and in single-clause sentences, because the gate requires every clause of a sentence containing a price word to carry a frame. The titles use "What drives the cost of ..." for the same reason (the bare question form has no frame and would be refused as a pricing claim in the page title).

## Regulatory statements

See `docs/seo/insights-sources-r05.md`; the machine-readable provenance is `lib/seo/insight-provenance.ts` (kept apart from the prose because an existing guard forbids the word VERIFIED in the records files). Every sentence of law, regulation or licensing is a typed statement with a source, section, retrieval date, read-as and verification status. On 2026-12-01 the Act at Kenya Law could not be read and the Authority's FAQ was seen only as a machine summary, so all statements are `UNVERIFIED` and the class rules (an unverified statement or source keeps the page draft) refuse all four guides. Statements use attributed wording ("The Authority states that ...") so they report what the regulator publishes and give no legal advice. No statement concerns JOLU SECURITY.

## Structured data

`lib/seo/insight-json-ld.ts` builds one Article and one FAQPage from the SAME reviewed sections and manifest entry the page renders (FAQ sections have ids `faq-1`, `faq-2` and so on: heading is the question, body is the answer). `lib/seo/page-json-ld.ts` calls it only after `isPublishedSnapshot()` accepts the page, so nothing is emitted for a draft. A guide without FAQ sections keeps the minimal WebPage markup. No author, dates, ratings, offers or price properties.

## Evidence ids management must supply

Per guide (code HCS, VPL, CGH, CCI): `INS-<CODE>-01` editorial and source review, `INS-<CODE>-02` compliance sign-off, and the source entries named in the sources document: `INS-HCS-10`, `INS-VPL-10`, `INS-VPL-11`, `INS-CGH-10`, `INS-CCI-10` (attested values sourceId, citation, authority). Page-level evidence also needs the existing canonical ids (content-common set, COM-05 phone) from `publication-requirements.ts`.

## To publish a guide (later, by humans)

1. A reviewer verifies the statements against the source text and updates statement, source and provenance together (a test fails if they disagree).
2. Add the verified ledger entries, then the owner approval with editorial and compliance reviews.
3. Add the manifest entry with title and description from `INSIGHT_METADATA_DRAFTS` and bindings from `computeManifestBindings`.
4. Regenerate the frozen manifest and run all suites.

## Tests

- `tests/seo/insight-guides.test.mjs`: unpublished drafts and real 404, thin-content floors, answer-first, distinct intent, no self-reference or URL in prose, no keyword stuffing, no figure or pricing claim (including injection of six pricing claims into verified fixtures), keyword preservation, and an approved fixture agreeing across render, metadata, Article and FAQPage markup, sitemap and links.
- `tests/seo/insight-provenance.test.mjs`: every statement carries complete provenance, status and flag cannot disagree, unverified statements keep every guide draft, dropped or edited statements and sources are refused, an independent scan shows every sentence about law or licensing is a bound statement, and the documents list every statement id.

## Residual risks

- Statutory detection in the gate is pattern based; compliance review remains the final control.
- The statements are unconfirmed drafts; a reviewer may correct or drop some, in which case the matching sentences must change with them.
- Fixtures show what the gate would accept after verification; they are not evidence.
