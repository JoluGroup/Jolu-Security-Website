# Release 05 hardening queue

Source: the independent final review of the Release 05 integrated candidate (`final-independent-review.md`, findings F1 to F7) and the hardening lane that followed it. Nothing here weakens a gate. "Blocks publication" means blocks publishing the FIRST page (any class) through the gate; "blocks production launch" means blocks the public launch of the Release 05 pages as a set.

Honesty note: F2 and F3 were substantive enough to fix narrowly rather than defer, so this lane closed them in code. F4 to F7 are properties of the design or of review process, not defects a code change in this lane can remove without changing the model; each deferral is justified below.

## F1 (Medium): Migori exclusivity enforced on section text only. Status: CLOSED (4328c74 plus this lane's extensions)

- **Finding**: the rule "Migori only as Rongo coverage input" was scanned in section text only; a Nairobi page published with Migori in its manifest title, description or coverage areas.
- **Closed by**: 4328c74 (manifest title, description, coverage areas on location pages) and this lane (commit refs in the lane report): the scan now runs for EVERY page class (service, location, about, industry, insight, privacy) and covers section ids, headings, bodies and claim statements, the manifest title and description (H1, metadata, JSON-LD name), the verified coverage areas, the location NAP fields that feed the LocalBusiness JSON-LD (display name, street address, locality, branch designation) and every string in the class data (facts, sources, statements, links, privacy inputs).
- **Rongo**: Migori in sections, title, description or class data needs Migori in the attested coverage areas. The Rongo NAP is exempt from that coverage requirement because it must equal what the ledger attests for the office (the office record itself is named Migori); on any other page a NAP naming Migori is refused.
- **Services**: a service page naming Migori is refused too (the gate has no Migori coverage evidence for a service page; geographic Migori keywords stay a keyword mapping, not page copy). If the owner later wants Migori wording on a service page, that is a reviewed change to `lib/seo/class-rules.ts`.
- **Tests**: `tests/helpers/class-world.mjs` (accepts and rejects cases, run by `tests/seo/class-pages.test.mjs`), `tests/seo/hardening-r05.test.mjs`, 18 hand-written mutants and 3 documented equivalents in `tests/helpers/class-mutants.mjs`.

## F2 (Low): frozen-files REQUIRED list not extended to the Release 05 files. Status: CLOSED by this lane (commit refs in the lane report)

- **Finding**: `scripts/seo/frozen-files.mjs` REQUIRED named only Release 04 files; the Release 05 gate files were protected by pattern only.
- **Severity**: Low.
- **Affected component**: `scripts/seo/frozen-files.mjs`, `tests/seo/frozen-files-mutation.test.mjs`, `tests/seo/frozen-files.manifest.json`.
- **Practical impact**: one reviewed change that dropped a pattern and regenerated the manifest could have removed gate files without the guard objecting (the dropped imports would break the build, so risk was low).
- **Existing compensating controls**: pattern protection, build breakage on a removed import, mandatory manifest review, CI `frozen-files.mjs --check`.
- **Recommended remediation**: list the files in REQUIRED. Done: page-classes, class-rules, stable-json, links, privacy-notice, privacy-draft, insight-json-ld, insight-provenance, evidence-ingestion, page-layers, route-architecture, `lib/seo/records/*`, `components/pages/class-page.tsx`, the 13 new route files, the new test helpers and the Release 05 gate tests, plus the ingestion CLI, the footer, the contact section and the traceability table (now also pattern-protected).
- **Remediation milestone**: done, pre-publication.
- **Blocks publication**: no (closed). **Blocks production launch**: no (closed).
- **Status**: CLOSED. A regression test deletes each required file and regenerates the manifest: the guard still fails.
- **Integration note**: the manifest is not regenerated in this lane; the coordinator regenerates it once at integration (frozen files changed or added by this lane are listed in the lane report).

## F3 (Low): ingestion CLI output-path guard was a denylist. Status: CLOSED by this lane (commit refs in the lane report)

- **Finding**: `--out` refused lib, app, components, scripts, node_modules, .git, .github and ledger-like names, but wrote into `tests/` and `docs/`.
- **Severity**: Low.
- **Affected component**: `scripts/seo/ingest-management-answers.mjs`, `docs/management/evidence-ingestion.md`.
- **Practical impact**: an operator could write a proposals file into a tracked directory by accident; it could not reach the ledger or manifest.
- **Existing compensating controls**: ledger and manifest name guard, frozen guard on tests, no import of the tool by application code.
- **Recommended remediation**: allowlist. Done: the output must be an absolute path with no `..`, in an existing directory whose real path is outside the real repository root, not a symbolic link, not the answers file, and an existing file must be a previous proposals file; otherwise exit 2 with nothing written.
- **Remediation milestone**: done, pre-publication.
- **Blocks publication**: no (closed). **Blocks production launch**: no (closed).
- **Status**: CLOSED. Tests: inside-repository paths (tests, docs and others), symlinked directory and file, relative and `..` traversal, missing directory, existing non-proposals file.

## F4 (Low): statement verification is a record-declared flag

- **Finding**: `class-rules.ts` reads the "verified" flags of sources and statements from the (frozen, digest-bound) record; the ledger entry attests the source id, citation and authority but not that the statement text matches the source.
- **Severity**: Low.
- **Affected component**: `lib/seo/class-rules.ts` (`sourceProblems`), insight and about records.
- **Practical impact**: a statement of law could carry a "verified" flag that the machine cannot check against the source text; a wrong statement would pass if the compliance reviewer approves it.
- **Existing compensating controls**: every source needs its own attested ledger entry; statements must sit inside a bound statement; unverified sources and statements keep the page draft (all current ones are unverified); mandatory, digest-bound compliance review by a different person from the editorial reviewer; first-person wording refused in statutory sections.
- **Recommended remediation**: have the ledger attest a digest of each statement (statement id plus exact text) and compare it in the gate, so a statement cannot change without a new attestation. This changes the evidence schema, so it needs an owner decision and a reviewed ledger change.
- **Remediation milestone**: pre-launch (before the first about or insight page is published; the first publication of any such page is gated on this review anyway).
- **Blocks publication**: no for service, location and privacy pages; for about and insight pages it is mitigated by the mandatory compliance review, which must be told explicitly that the machine does not check statement-to-source fidelity. **Blocks production launch**: no, provided that review is recorded.
- **Status**: OPEN, deferred: not a defect in the gate's refusals, and a code fix needs a new evidence attestation field the ledger does not have.

## F5 (Low): the privacy class neutralises registration and licence nouns and has no company-fact scan

- **Finding**: `TOPIC_PRIVACY` treats "registered", "registration", "licence", "PSRA", "compliance" and "certificate" as neutral words in the claim scan of the privacy notice, so a claim such as "JOLU SECURITY is registered with ..." is controlled by the exact-text approval only.
- **Severity**: Low.
- **Affected component**: `lib/seo/class-rules.ts` (`neutraliseTopicTerms`, privacy profile), `lib/seo/privacy-draft.ts`.
- **Practical impact**: a registration or licence claim in the privacy notice is not machine-detected.
- **Existing compensating controls**: the notice is approved as exact text (digest, PRV-02) by the named PRV-01 approver; every input must equal an attested value; placeholders are refused; adjectival claims, superlatives, pricing and statistics rules still apply; the notice gets no structured data; the class is non-indexable by default.
- **Recommended remediation**: keep the neutralisation (the notice has to state the Data Protection registration position) but add a privacy-specific scan that refuses "licensed", "PSRA registered", "accredited" and similar company-status phrases outside the bound ODPC registration input.
- **Remediation milestone**: pre-publication of /privacy (a small narrowing of the privacy profile).
- **Blocks publication**: no (exact-text approval is the control). **Blocks production launch**: no.
- **Status**: OPEN, deferred: by design, and a narrower scan needs the notice wording from the approver to avoid false refusals of legitimate text.

## F6 (Info): service and location pages may publish without manifest bindings

- **Finding**: the manifest `bindings` (content, approval, evidence, as-of floor) are required for the four new classes and enforced when present for service and location pages.
- **Severity**: Info.
- **Affected component**: `lib/seo/page-classes.ts` (`manifestBindingRequired`), `lib/seo/publication-gate.ts`.
- **Practical impact**: a service or location publication is protected by the digest-bound reviews and the frozen manifest, but not by the independent second record the other classes have.
- **Existing compensating controls**: digest-bound editorial review; the manifest and ledger are frozen-guarded; the Release 04 model is unchanged by design.
- **Recommended remediation**: set `manifestBindingRequired` to true for service and location before the first of them is published, with a migration of the fixtures (a one-line registry change plus test updates).
- **Remediation milestone**: pre-publication of the first service or location page.
- **Blocks publication**: no. **Blocks production launch**: no.
- **Status**: OPEN, deferred: the registry flag is in a frozen file, the change touches 148 service mutants and fixtures, and nothing is publishable today.

## F7 (Info): the release-gates CI test allows a lone /privacy manifest entry while PRG-01 is pending

- **Finding**: "manifest empty until PRG-01" now permits exactly one /privacy entry while PRG-01 is pending, so "manifest empty" is no longer the only state in which the privacy page can ship.
- **Severity**: Info.
- **Affected component**: `tests/seo/release-gates.test.mjs`, `lib/seo/release-gates.ts`.
- **Practical impact**: the privacy page can be published before the wider launch gate if its own approvals pass; this is the intended "privacy first" order.
- **Existing compensating controls**: the test still asserts the manifest length is 0 today; the privacy page needs PRV-01 and PRV-02, an authorised approver, exact-text approval and a verifiable reference; the manifest is frozen.
- **Recommended remediation**: none to the code; record the owner's decision that /privacy may precede PRG-01 in the release checklist.
- **Remediation milestone**: pre-launch (checklist entry).
- **Blocks publication**: no. **Blocks production launch**: no.
- **Status**: OPEN, deferred: an accepted design choice.

## Also noted by the review

- The gate reads no runtime clock. `PUBLICATION_AS_OF` is 2026-11-19, and once any page is published the existing clock test requires a refresh within 31 days (by 2026-12-20). Milestone: pre-publication. It blocks publication only in the sense that the as-of date must be refreshed in a reviewed change when the first page is published.
- The known-slug check of the gate is a redundant defence (mutant M3, equivalent): see `tests/seo/hardening-r05.test.mjs`.
