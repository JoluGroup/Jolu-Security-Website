# Publication gate architecture, Release 05 (lane A)

Status: the gate supports seven page kinds. No page of the five new classes is published: the real ledger, manifest and records are empty, and every route returns a genuine 404.

## Six separate layers

A page is judged on six independent facts (`pageLayers(path)` in `lib/seo/page-layers.ts`):

1. route implemented: a static route file exists and is byte-identical to the canonical gated template.
2. draft content present: the record holds sections.
3. evidence verified: every required ledger entry is VERIFIED, unexpired, not revoked and in scope.
4. publication approved: record status approved, an approval, and a manifest entry.
5. publicly accessible: all of the above pass together in `evaluate()`.
6. search indexable: published AND `indexable !== false` in the manifest entry (default true). A published noindex page is not in the sitemap and carries robots noindex.

## Classes

`lib/seo/page-classes.ts` is the registry (`PAGE_CLASSES`): prefix, singleton, classification, mandatory compliance review, phone requirement, manifest-binding requirement, default indexability. Service controls are unchanged. Planned-only paths (`/industries/educational`, `/industries/retail`) have no route and are refused. `/locations/migori` never exists; the Rongo page may mention Migori County only when its verified coverage lists it.

| Class | Paths | Class data | Class evidence ids |
| --- | --- | --- | --- |
| about | /about | sectionSubjects, facts, sources, statements, links | ABT-01, ABT-02, ABT-10+ (sources) |
| industry | /industries/construction, commercial, residential, hospitality | linkedServices, facts, links | IND-<CODE>-01, -02 |
| insight | four insight slugs | sources, statements, links | INS-<CODE>-01, -02, -10+ (sources) |
| privacy | /privacy | 13 inputs, noticeVersion, effectiveOn, approverRole | PRV-01 (approver), PRV-02 (approval record), PRV-11..23 (inputs) |
| location | /locations/nairobi, nakuru, rongo | unchanged | unchanged |

Rules live in `lib/seo/class-rules.ts` (a leaf module called from `evaluate()`): company facts must be bound to verified evidence by category, statutory sentences must sit inside a statement bound to a verified authoritative source, links come only from class data, no URLs or placeholder markers in text, the compliance reviewer differs from the editorial reviewer. Licence, PSRA, registration and compliance nouns are neutral topic words only in statutory sections, insights and the privacy notice (length-preserving neutralisation); adjectival claims, pricing and the rest of the claim scan still apply.

## Tamper protection

A reviewer's editorial and compliance reviews carry `contentDigest(record, entry)`, which now also covers class data and the indexable flag (only for the new kinds, so service and location digests are unchanged). Each manifest entry of a new class must carry `bindings`: `{ content, approval, evidence, asOfNotBefore }`, produced by `computeManifestBindings(record, entryBase, deps)`. Bindings are optional for service and location but enforced if present. The gate recomputes the content digest, the approval digest, and the digest of the cited ledger entries, and refuses on any difference or on an as-of date earlier than `asOfNotBefore`.

## Determinism

No request-time clock. `PUBLICATION_AS_OF` is a committed date; expiry is judged against it, and CI keeps it fresh (publication-clock tests). The `asOfNotBefore` floor prevents moving the date backward. Gate modules are scanned for clock, randomness and environment access.

## Single link predicate

`lib/seo/links.ts`: `publishedPaths`, `isLinkablePath`, `isLinkable`, `linkableOnly`, `sitemapPaths`. Components, navigation and the sitemap use only these, so an unpublished page appears in no link, navigation entry, sitemap, JSON-LD, HTML or RSC output.

## Privacy

`privacyNoticeState()`, `isPrivacyNoticePublished()`, `privacyNoticeHref()` and `releaseBlockers()` in `lib/seo/privacy-notice.ts`. The notice publishes only when all 13 inputs are resolved without placeholder markers, a named authorised approver is attested (PRV-01), the approval record (PRV-02) attests the reference, version and the digest of the EXACT text, and the effective date is valid and not in the future. PRG-01 stays blocked until the notice is really published. The CI guard allows `/privacy` as the only manifest entry while PRG-01 is pending.

## Adding a page of each class (later lanes)

1. Fill the record in `lib/seo/records/<class>.ts` (sections, classData, evidence ids). Drafts live only in server modules; a module-graph test proves no client module reaches them.
2. Add the evidence entries to the real ledger only when verified (never fixtures), and the approval to the record.
3. Compute bindings with `computeManifestBindings` and add the manifest entry (path, title, description, routeFile, bindings, optional indexable).
4. The route file already exists (thin canonical template). Regenerate the frozen manifest with `node scripts/seo/update-frozen-manifest.mjs`.
5. Re-run the full suite and the mutation suites.

## Tests

- `tests/seo/class-pages.test.mjs`: behaviour, tamper, real-world 404, fixture agreement across channels, leakage, determinism, module graph, frozen coverage.
- `tests/helpers/class-world.mjs`: isolated fixtures and the case table.
- `tests/seo/class-gate-mutation.test.mjs`: class mutation suite (hand-written, automatic reason-deletion, property, unit-checked, and documented equivalent mutants). The 148 original service mutants run unchanged in `page-gate-mutation.test.mjs`.

## Residual risks

- Statutory and company-fact detection is pattern based; reviewers remain the final control (compliance review is mandatory for the new classes).
- The genuine production build is blocked offline by Google Fonts; only a diagnostic build was possible.
- Digests prove integrity, not truth: management evidence ingestion still needs a verified source for every ledger entry.
