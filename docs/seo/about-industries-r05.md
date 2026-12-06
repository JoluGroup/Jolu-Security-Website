# About and industry pages, Release 05 (lane r05-ind)

Status: drafts only. `/about` and the four industry pages are written as server-only draft records (`lib/seo/records/about.ts`, `lib/seo/records/industries.ts`). All five stay UNPUBLISHED: no approval, no manifest entry, no ledger entry. Under the real empty ledger and manifest every route answers a genuine 404, and nothing reaches the sitemap, navigation, links, JSON-LD, metadata or RSC output.

## /about (workstream D)

Six sections, each classified in `classData.sectionSubjects`:

| Section | Subject | What the draft says | What it does NOT say |
| --- | --- | --- | --- |
| overview | company-profile | JOLU SECURITY is a security services business offering the seven services (the level of `lib/services.ts` and `siteConfig.description`) | legal entity, client names, headcount, years, awards |
| group | company-profile | Buyer guidance: ask who the contracting company is and whether it belongs to a group | any JOLU Group relationship (see below) |
| services | company-profile | The seven services, using the wording of the approved descriptions in `lib/services.ts` | rates, hours, response times, licensing, training |
| footprint | company-profile | Buyer guidance: location shapes the arrangement; give the area and address when enquiring | any office, area or coverage claim, nationwide wording |
| regulatory | statutory-information | How private security regulation works in Kenya (the Act, the Authority, licensing, how to check a provider) | anything about JOLU SECURITY |
| contact | company-profile | Enquiry form, call or message, how a site assessment runs | response times or availability |

### Group affiliation
The repo supports only the public brand JOLU SECURITY. `docs/seo/implementation-matrix.md` records that the workbook suffix "Jolu Group Security" is NOT the approved brand, and no repo file states a group relationship. The group section therefore contains buyer guidance only. The affiliation itself is the pending claim ABT-PC-01 (needs the entity facts sheet: ABT-01 and COM-01) and can enter the page only as a bound fact.

### Statutory educational information versus claims about JOLU SECURITY
- The regulatory section is the only statutory section. It never uses "JOLU", "we", "our" or "us" (the gate refuses first-person wording there).
- Its four sentences are draft statements (ABT-ST-1..4), each bound to a source (`SRC-PSRA-ACT` on Kenya Law, `SRC-PSRA-FAQ` on the Authority) and each marked `verification: "unverified"`. What the repo already states about PSRA is limited to the workbook source list (the Private Security Regulation Act and the PSRA FAQ) and the management questionnaire item A06; the sentences themselves come from general public knowledge and are NOT verified. Citations are written as "to be confirmed". Until a reviewer checks every sentence against the official text and the ledger entries ABT-10 and ABT-11 attest the source id, citation and authority, the gate keeps the page draft.
- Claims about JOLU SECURITY (licence or registration status, number, expiry) are pending claim ABT-PC-04 (needs CMP-01 licence evidence with an expiry date, a PSRA directory check and an approved claim). No status or number appears anywhere in the draft.

### Pending company claims (evidence requirements, not prose)
Exported as `ABOUT_PENDING_COMPANY_CLAIMS`, all `awaiting-management`:

| Id | Topic | Evidence needed |
| --- | --- | --- |
| ABT-PC-01 | JOLU Group affiliation | ABT-01, COM-01 |
| ABT-PC-02 | Legal entity name and number | COM-01 |
| ABT-PC-03 | Staffed offices and covered areas | OFF-NBO-01, OFF-NAK-01, OFF-RON-01 (as applicable) |
| ABT-PC-04 | PSRA licence or registration status | CMP-01 (licence evidence with expiry) |
| ABT-PC-05 | Client relationships | ABT-01 plus written client permission |
| ABT-PC-06 | Headcount | ABT-01 |
| ABT-PC-07 | Years of operation and experience | not allowed for the about class today: needs a rule change |

Compliance approval is mandatory (class policy): the page needs a compliance review by a person other than the editorial reviewer, ABT-01 (facts sheet) and ABT-02 (compliance sign-off), the source entries ABT-10 and ABT-11, and the manifest bindings.

Draft metadata (`ABOUT_METADATA_DRAFT`): title "About JOLU SECURITY".

## Industry pages (workstream E)

Four pages, each for a distinct buyer (`INDUSTRY_BUYER_INTENT`) and a distinct set of linked services:

| Page | Buyer | Linked services (links render only if that service page is published) |
| --- | --- | --- |
| /industries/construction | site manager, contractor or developer with an open, changing site | manned guarding, CCTV installation, alarm response, K9 unit services |
| /industries/commercial | property or facilities manager of offices and business premises | manned guarding, CCTV installation, alarm response, electric fencing, VIP close protection |
| /industries/residential | resident, residents' association or estate manager | manned guarding, CCTV installation, electric fencing, alarm response, K9 unit services |
| /industries/hospitality | hotel, restaurant or venue manager | manned guarding, events security, CCTV installation, alarm response, VIP close protection |

Every page has the sections answer (answer first), risks, services, assessment, ask, faq and request. The content is general educational guidance: no statistic, no sector experience, no client or project history, no case study, no price, no licence statement, no availability. Only the request section names JOLU SECURITY (enquiry form, call or message, site assessment, written quotation).

### Evidence and compliance requirements
`INDUSTRY_EVIDENCE_REQUIREMENTS` lists, per sector, IND-<CODE>-01 (which sector the company may describe and with which services), IND-<CODE>-02 (compliance sign-off), IND-<CODE>-SX (any sector-experience or client statement, a bound fact; none drafted) and, for each linked service, that service's own evidence (its SVC entry and CMP-05). The gate enforces: mandatory compliance review by a different person than the editorial reviewer; each linked service's own verified evidence; sector evidence of the page's own sector only; manifest bindings.

### FAQ and structured data
The faq section holds each question and answer as one paragraph ("Question? Answer."). `lib/seo/page-json-ld.ts` derives FAQPage markup for industry pages from exactly that visible section (type `["WebPage","FAQPage"]`, `mainEntity` of Question and Answer). A faq section that does not split cleanly emits no FAQ markup. Unpublished pages emit nothing. About carries only the minimum AboutPage markup.

### Planned only: Educational and Retail
PLANNED ONLY, no route, no record, no evidence entry, cannot be published:
- Educational: KW-281, KW-282, KW-283 (`/industries/educational/`)
- Retail: KW-284, KW-285, KW-286 (`/industries/retail/`)

They stay in the planned-page registry (`lib/seo/planned-pages.ts`, `PLANNED_ONLY_PATHS` in `lib/seo/page-classes.ts`); the route-architecture status is `planned-no-gate-support`. Do not add a route, record or manifest entry for either until a later release provides sector evidence and a route class decision.

## Anti-doorway controls
`tests/seo/industry-distinct.test.mjs` checks across the four industries and About: pairwise five-word-phrase overlap capped, no repeated paragraph, unique section headings across industries, minimum length, own-sector vocabulary dominance, distinct buyer intent, distinct linked-service sets, unique and non-near-duplicate FAQ questions, unique plain metadata within display limits, and a keyword used once (no stuffing).

## Publication steps (management)
1. Supply ledger entries (verified, unexpired): ABT-01, ABT-02, ABT-10, ABT-11 (About); IND-CON|COM|RES|HOS-01 and -02 and the linked services' SVC entries and CMP-05 (industries); COM-05 for the phone.
2. A reviewer verifies each About statutory statement and source against the official text, flips `verification` to verified and attests it in ABT-10 and ABT-11.
3. Add the approvals (editorial and a different compliance reviewer), the manifest entries with bindings, regenerate the frozen manifest, rerun the suites.

## Tests
`tests/seo/about-draft.test.mjs`, `tests/seo/industry-draft.test.mjs`, `tests/seo/industry-distinct.test.mjs`; fixtures in `tests/seo/about-industry-world.mjs` on top of `tests/helpers/class-world.mjs`. Fixtures only: nothing is written to the real ledger, manifest or records.
