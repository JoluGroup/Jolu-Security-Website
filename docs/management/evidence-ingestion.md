# Management answer ingestion (Release 05, B2)

A tool that turns management's answers into PROPOSED evidence entries for a human reviewer. It proposes; it never verifies, never writes the evidence ledger or the publication manifest, and invents nothing.

- Module: `lib/seo/evidence-ingestion.ts` (pure functions, no imports, no network, no clock, tooling only; no application module imports it).
- CLI: `scripts/seo/ingest-management-answers.mjs`
- Tests: `tests/seo/evidence-ingestion.test.mjs`, fixtures in `tests/fixtures/ingestion/`.

## Run it

```
node --import ./tests/register.mjs scripts/seo/ingest-management-answers.mjs \
  --answers=answers.json --out=/tmp/proposals.json [--ledger=ledger.json | --no-ledger] [--as-of=YYYY-MM-DD] [--fail-on-conflict]
```

Exit 0 written; 1 input problem (nothing written); 2 usage error or a refused output path; 3 written, but `--fail-on-conflict` and conflicts exist. The repository ledger is read (never written) for contradiction checks unless `--ledger` or `--no-ledger` is given.

### Where `--out` may point (allowlist, fail closed)

`--out` is an allowlist, not a denylist. The proposals file must be written **outside the repository**, so the tool cannot touch `lib`, `app`, `components`, `scripts`, `tests`, `docs`, `public`, the ledger, the manifest or the records. The tool refuses with exit 2, before anything is written, unless every one of these holds:

- the path is absolute (for example under the system temporary directory, or any explicit directory outside the repository); a relative path is refused;
- the path has no `..` segment;
- the directory exists, and its real location (symbolic links resolved) is outside the real repository root; a symlinked directory that leads into the repository is refused;
- the file name ends in `.json`, is not named like a ledger, manifest or frozen-files file, and is not a symbolic link or a directory;
- it is not the answers file; and if the file already exists it is a previous proposals file (schema `jolu-proposed-evidence/1`), which is then rewritten.

Copy a reviewed proposals file into the repository only by hand, in a reviewed change; the tool never does. The script itself is frozen (listed in `scripts/seo/frozen-files.mjs`), so a change to this rule needs a manifest regeneration in a reviewed commit.

## Input format

JSON `{"schema":"jolu-management-answers/1","answers":[...]}` (a bare array also works) or CSV with a header row containing at least `questionId,answer`. Row fields: `questionId` (required, one of the 35 consolidated-document ids), `answer` (text; blank allowed), `service` (code MG CC EF EV K9 AR VP or slug; required for Q4-R1..R7 and Q8), `office` (nairobi, nakuru, rongo; optional, only for Q5), and the optional explicit reference fields `documentNumber`, `documentDate`, `expiresOn`, `approver` (dates must be real YYYY-MM-DD). Anything else is ignored and listed in the entry.

The 35 ids: Q1..Q11, Q4-R1..Q4-R7, Q4-X-MG/CC/EF/EV/K9/AR/VP, Q5-1..Q5-5, Q6-PROFILE, Q6-BROCHURE, Q7-OPS, Q7-COMP, Q7-CONTENT, mapped to evidence ids as in `docs/management/question-evidence-map.csv`. GAP-xx and sign-off rows are not questions and are rejected. Q5-1..Q5-4 are sub-offerings of CC, K9, EV, AR; Q5-5 (fire-alert response) maps to no id.

## Output format (`jolu-proposed-evidence/1`)

Top level: `notice`, `asOf` (null unless passed), `sourceDigest` (sha256 of the answers file, CLI only), `entries`, `conflicts`, `unmapped`, `rejected`, `summary`.

Each entry: `proposalId` (`<question>|<scope>`, `#n` for differing repeats), `proposedStatus` (always `PROPOSED`), `questionId`, `questionText`, `scope` (company, office:x, service:x), `evidenceIds`, `relatedEvidenceIds`, `rawAnswer` (verbatim), `answerKind`, `proposedDisposition`, `decision`, `references` (documentNumber, documentDate, expiresOn, approver, verifiedBy, verifiedOn: all `TO BE SUPPLIED` unless supplied as explicit fields; verifiedBy and verifiedOn are never filled), `literalMentions.isoDates` (informational only), `officeFindings`, `needsReview` (always true), `attention` (true when ambiguity, conflict, closed/legacy office, Migori, fire-alert, instruction-like text, blank, open question or bad field needs a closer look), `reasons[{code,message}]`, `conflictIds`, `duplicateCount`.

Dispositions: YES gives `OFFERED_PER_MANAGEMENT`; NO and NOT APPLICABLE give `NOT_OFFERED` (answerKind keeps them apart); REQUIRES VERIFICATION gives `OPEN_QUESTION`; hedged, unrecognised or template text gives `AMBIGUOUS`; blank gives `UNANSWERED`; free-text questions give `TEXT_SUPPLIED` (never a capability); keep/correct/withdraw gives `DECISION_PROPOSED`; fire-alert gives `UNMAPPED`. Hedging words include maybe, sometimes, planned, we can try, not yet, depends, probably.

Rules: closed, former, old or legacy offices, and Eldoret and Kisumu always, are never active (`activeLocation` is always false); Migori is flagged as a Rongo coverage input (OFF-RON-10) and never a location; fire-alert response is listed in `unmapped` and never given SVC-AR-01. Conflicts (`severity` contradiction or possible): opposite YES/NO for the same evidence id, subject and scope; a sub-offering YES while its service is NO; the same question answered differently; open versus closed office; and contradictions with an existing ledger entry (read only). Prompt-injection-like text is data: it is flagged `INSTRUCTION_LIKE_TEXT` and otherwise changes nothing.

## Review workflow

A reviewer reads `entries` with `attention: true` first, resolves `conflicts`, obtains the independent document, and only then adds a ledger entry in a reviewed pull request. Privacy answers list PRG-xx map ids and related PRV-xx ids of the Release 05 gate; the reviewer picks the ledger id.
