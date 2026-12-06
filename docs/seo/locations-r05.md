# Location pages, Release 05 (lane LOC)

Status: Nairobi, Nakuru and Rongo are drafted and UNPUBLISHED. The real records (`lib/seo/page-records.ts`) are unchanged placeholders with no sections, no NAP, no coverage and no approval; the real ledger and manifest are empty; each route returns a genuine 404. The drafts live in `lib/seo/records/locations.ts`, a server-only module that no record, route, component or client module imports. There is no `/locations/migori` page, route, record or link.

## Page intents (one buyer intent each)

| Page | Intent | Distinct content |
| --- | --- | --- |
| /locations/nairobi | Commercial, corporate and residential-estate buyers in the capital comparing providers | multi-tenant towers and business parks, loading bays and parking, estate visitor procedure, cameras and who views them, provider shortlist questions |
| /locations/nakuru | Rift Valley farm, estate, commercial and institutional buyers; people who ask whether they can call at the office | long boundaries and remote gates, produce and fuel stores, seasonal workers, schools and clinics, a "can I visit an office" answer written as general advice |
| /locations/rongo | Homes, institutions and construction sites in and around Rongo (Kuria and Migori area) | compounds with one gate, caretaker arrangements, schools and churches, materials registers on building sites, an "areas beyond Rongo town" section |

Each page opens with an answer-first section, has 6 to 9 sections (the last ones are FAQ items written as question headings), a how-to-request-a-site-assessment section and the standard enquiry call to action (`ContactCta`: enquiry form and the COM-05 phone). FAQ structured data is deliberately not emitted.

## What the prose says and does not say

General educational context only. No statistic, crime figure, ranking, price, licence, client, headcount, year, response time, availability, coverage breadth, office claim or first-person company claim. The word "showroom" is absent from prose because it is an office designation (gate claim category) that only OFF-NAK-11 unlocks through the NAP designation. Migori is named only in the Rongo section `area`, which cites OFF-RON-10; the gate (class-rules) additionally refuses Migori wording unless the verified areas contain "Migori". Metadata, headings, links and routes never name Migori.

## Typed evidence management must supply (per page)

Declared in `LOCATION_DRAFTS[slug].evidence` and equal to the canonical table in `publication-requirements.ts`:

| Need | Nairobi | Nakuru | Rongo (Migori office) |
| --- | --- | --- | --- |
| Office exists under this name and designation (displayName, branchDesignation) | OFF-NBO-01 | OFF-NAK-01 | OFF-RON-01 |
| Street address and locality | OFF-NBO-02 | OFF-NAK-02 | OFF-RON-02 |
| Office telephone (E.164) | OFF-NBO-05 | OFF-NAK-05 | OFF-RON-05 |
| Services provided from the office | OFF-NBO-06 | OFF-NAK-06 | OFF-RON-06 |
| Areas served (only these may be listed; Kuria or Migori County only if attested) | OFF-NBO-10 | OFF-NAK-10 | OFF-RON-10 |
| Other canonical office entry the gate requires | OFF-NBO-07 | OFF-NAK-07 | OFF-RON-07 |
| Primary phone for the call to action | COM-05 | COM-05 | COM-05 |
| Optional designation "Regional Office & Showroom" | n/a | OFF-NAK-11 | n/a |

Plus the shared company-level content entries (`CONTENT_COMMON`). The prose itself needs only OFF-xxx-01 (every section cites it) and OFF-RON-10 for the Rongo `area` section.

## Structured data

`buildPageJsonLd` returns null for anything that did not pass the gate. A location cannot pass the gate without a verified NAP, so LocalBusiness data exists only for an evidenced office and contains exactly name, url, telephone, address and parent organization. No geo, hours, ratings, price range, area served or FAQ. While unevidenced there is no location markup at all (Lane A's rule; Organization-level data stays on the homepage).

## Links

`lib/seo/records/location-links.ts` lists link targets by path with registry labels. `PublishedPage` renders them through `InternalLinks`, which keeps only targets that pass `isLinkablePath` (homepage, live static pages, gate-published pages). Unpublished service, industry, about and privacy targets are therefore dropped from HTML, RSC and navigation until they are themselves approved.

## Anti-doorway test (stated threshold)

`tests/seo/location-distinctness.test.mjs` with `tests/helpers/location-distinct.mjs`. For every pair of location pages: shared 6-word shingles at most 1.0 percent of the smaller page's shingles, shared 5-word shingles at most 2.0 percent, no shared paragraph, no shared heading, at least 450 words of body text each, each page names its own place at least five times and never another location page's place. Measured today: 6-word overlap 0.3 percent (Nairobi/Nakuru), 0.5 percent (Nairobi/Rongo), 0 percent (Nakuru/Rongo). A clone with the place name swapped scores about 100 percent, which the test asserts, so the measure is shown to be able to fail.

## How to publish a location (management and a reviewer)

1. Management supplies the ledger entries above (verified, scoped `office:<slug>`, not expired).
2. A reviewer copies `LOCATION_DRAFTS[slug].sections` into the record in `page-records.ts`, sets `nap` and `verifiedCoverage` to the attested values, sets status "approved" with the owner's approval (all evidence ids), computes the digests and adds the manifest entry using `metaTitle` and `metaDescription`.
3. The gate, manifest bindings and tests then agree or the page stays 404. Moving the draft into the record will require updating the placeholder assertions in `tests/seo/page-gate.test.mjs` and `service-pages.test.mjs` in the same reviewed change.

## Known limits

- The gate's pattern scan is heuristic. It misses some plain-worded claims (for example "within fifteen minutes", "hundreds of guards", "all of Kenya"); the draft tests scan for these, and compliance review remains the control for any edit.
- The gate does not compare metadata across pages; uniqueness is enforced by the draft tests.
- Digests prove integrity, not truth.
