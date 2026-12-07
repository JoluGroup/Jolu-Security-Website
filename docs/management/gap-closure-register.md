# Gap closure register

Closes the 13 gaps recorded in `question-evidence-map.md` (GAP-01 to GAP-13) against `final-questionnaire.md`. Nothing here records an answer, an approval or a verification, and nothing has been sent to management. Machine-readable copy: `gap-closure-register.csv`.

All 13 gaps are CLOSED in the sense that a question now exists that, once answered and checked, supplies the missing input. GAP-03 carries an open caveat (see its row).

| Gap | Topic | Final question(s) | Evidence ids | Status | How it was consolidated | Caveat |
| --- | --- | --- | --- | --- | --- | --- |
| GAP-01 | Office telephones | 4; 13 | COM-05; OFF-NBO-05, OFF-NAK-05, OFF-RON-05 | CLOSED (question added/consolidated) | Added as new question 13 (one row per open office). The company-wide call-button number was already asked; question 4 now says explicitly which ONE number the call button dials. | None |
| GAP-02 | Per-office services and areas | 14 | OFF-NBO-06, OFF-NAK-06, OFF-RON-06 (services); OFF-NBO-10, OFF-NAK-10, OFF-RON-10 (areas); SVC-xx-02 (cross-check) | CLOSED (question added/consolidated) | Added as new question 14 (per office: services and areas). Question 17 (company coverage) and question 25 (delivery by service) are cross-checks, so the answers cannot contradict each other. | None |
| GAP-03 | OFF-xxx-07 | 15 | OFF-NBO-07, OFF-NAK-07, OFF-RON-07 (definition not found in the repository: assumption, see note) | CLOSED (question added/consolidated) | Added as new question 15 (opening days and hours, named contact) as an HONEST ASSUMPTION: OFF-xxx-07 is required by lib/seo/publication-requirements.ts and mentioned in docs/seo/locations-r05.md and the inventory, but defined nowhere in the repository (the typed requirements in lib/seo/records/locations.ts list only -01, -02, -05, -06, -10 and COM-05). | OPEN CAVEAT: confirm what OFF-xxx-07 means from the Business Verification register (PR #7); if it differs, replace question 15 before the questionnaire is sent (engineering checklist E23). |
| GAP-04 | Approval of the one-sentence service description | 22 | CNT-01 | CLOSED (question added/consolidated) | Added as new question 22 in the seven-service matrix. It shows the website's current one-sentence description per service (from lib/services.ts, nothing newly drafted) and asks for APPROVE or the corrected sentence. | None |
| GAP-05 | Head office wording | 6 | COM-03 | CLOSED (question added/consolidated) | Added as new question 6 in Part 1 (head office). | None |
| GAP-06 | Nakuru showroom | 16 | OFF-NAK-11 | CLOSED (question added/consolidated) | Added as new question 16 in Part 3 (Nakuru showroom). | None |
| GAP-07 | Pricing disclosure decision | 10 | Pricing disclosure decision (written management decision); scoped pricing claim; INS-CGH and INS-CCI cost guides | CLOSED (question added/consolidated) | Added as new question 10 with two decisions (prices on the website; the no-amount cost guides), consolidating the cost-guide decision that the four guides need. | None |
| GAP-08 | Regulator mention on manned guarding page | 20 | CMP-05; reference-only claim (not licensed-compliant) | CLOSED (question added/consolidated) | Added as new question 20 in Part 4 (KEEP or REMOVE the regulator sentence), kept separate from question 18 so a licence answer does not decide the sentence. | None |
| GAP-09 | Company-wide claims | 7 | ABT-PC-06 (headcount), ABT-PC-07 (years of operation), ABT-01; claims years-operating, guards-deployed, trusted-by-clients, availability-24-7 (company level); CLM-11 (cross-check) | CLOSED (question added/consolidated) | Consolidated into new question 7 (a company-wide statements table) which also carries About-page items ABT-PC-06 and ABT-PC-07. Service-specific claims stay in question 27. | Years of operation cannot yet be an About-page fact type (needs an engineering rule change, checklist E24) even after YES. |
| GAP-10 | Named clients, events and photographs | 9 | ABT-PC-05 (client relationships); client written permission; photograph clearance and consent record | CLOSED (question added/consolidated) | Added as new question 9 (client names, events, photographs, testimonials, each with written-permission evidence); also carries ABT-PC-05. | None |
| GAP-11 | Controller postal address, privacy contact, DPO | 1; 41; 43 | COM-01; PRV-11 (name, number); ABT-PC-02; PRV-11 (controller: name, number, postal address); PRG-01; PRV-13 | CLOSED (question added/consolidated) | Consolidated: registered office address added to question 1; postal address added to question 41 (controller); privacy contact and data protection officer asked in question 43. | None |
| GAP-12 | Marketing use of enquiries | 47 | PRV-21 | CLOSED (question added/consolidated) | Added as new question 47 (marketing and sharing of enquiry details), also covering passing details to partners or group companies. | None |
| GAP-13 | Legal adviser | 51 | PRV-16 (legal basis); PRV-20 (terms); PRV-22 (rights wording): legal-counsel inputs | CLOSED (question added/consolidated) | Added as new question 51 (who the legal adviser is). Questions 42, 46 and 48 identify what only the adviser may answer; the legal wording itself is not asked of management. | The legal basis, processing terms and rights wording stay legal-counsel inputs (PRV-16, PRV-20 terms, PRV-22 wording). |

## Reverse completeness check

Method: every category A evidence id (the ids in `REQUIRED_EVIDENCE` of `lib/seo/publication-requirements.ts` plus its conditional and supporting ids), every PRV id (PRV-01, PRV-02, PRV-11 to PRV-24), the About pending-claim ids ABT-PC-01 to ABT-PC-07, and the production-gate items that need a management fact (PRG-01, PRG-05, PRG-08) was expanded to concrete ids and searched for in the evidence column of the final questionnaire map. Result: 108 ids checked, 105 appear in the map, 3 intentionally excluded.

### Intentionally excluded (not management-answerable)

| Id | Reason | Where it is handled |
| --- | --- | --- |
| PRV-17 | engineering: Rate-limit window values: engineering checklist E15. | `engineering-checklist.md` |
| PRV-18 | engineering: Hosting log retention: engineering checklist E07. | `engineering-checklist.md` |
| PRV-19 | engineering: Regions and transfer safeguards of hosting, email and database providers: engineering checklist E03 and E07. | `engineering-checklist.md` |
| ABT-10, ABT-11 | Verifier task: the two official statute and regulator source entries of the About page are checked by a named verifier against the official text | Named verifier, evidence ledger (E16) |
| INS-xxx-10 to INS-xxx-99 | Verifier task: one entry per statutory source cited by an insight guide, checked by the editorial and source reviewer named in question 59 | Named reviewer (question 59), evidence ledger (E16) |
| PRV-16, PRV-20 (terms), PRV-22 (wording) | Legal-counsel only: legal basis, content of data-processing terms and the wording of individuals' rights. They stay in the map because question 51 names the adviser and questions 46 and 48 collect the management facts | Legal counsel (E14) |
| PRG-02, PRG-03, PRG-04, PRG-06, PRG-07 | Engineering or owner actions, not management facts | `engineering-checklist.md` |
| PLQ-01 to PLQ-08 | Category C post-launch queue: never a publication condition | `engineering-checklist.md` E19 |

### Anything else not asked

- ABT-PC-07 (years of operation) is asked in question 7 but cannot be stated on the About page until engineering adds a fact category (checklist E24).
- Education and retail sector pages are planned only and cannot publish; question 11 row e lets management name any other sector, which would need an engineering decision.
- OFF-xxx-07 is asked through question 15 on an assumption (see GAP-03).
