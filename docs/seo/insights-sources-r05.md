# Insight guides: sources and provenance of regulatory statements (Release 05, insights lane)

Retrieved on 2026-12-01. Every sentence of law, regulation or licensing in the four guides is a typed **statement** in `lib/seo/records/insights.ts` (class data `statements`), bound to a source and a verification status. The same record holds a parallel provenance entry per statement (`INSIGHT_PROVENANCE`): source address, the section or title the statement rests on, retrieval date, how the source was read and the status.

## Status vocabulary

- `VERIFIED-FROM-SOURCE`: a human read the verbatim source text and the statement matches it. Only allowed when `readAs` is `verbatim-source-text` (checked by `provenanceProblems`).
- `UNVERIFIED`: the draft wording is not confirmed against the source text. The class rules refuse the guide while any statement or source is unverified.

## What could and could not be read on 2026-12-01

| Source | Address | Result |
| --- | --- | --- |
| Private Security Regulatory Authority, frequently asked questions | https://www.psra.go.ke/faq/ | Reached. The fetch tool returned a machine SUMMARY of the page, not its verbatim text, so wording is unconfirmed. The summary supported the statements below (registration required for anyone offering private security services; licence period and renewal; status check by contacting the Authority with the company name and registration number; uniform restriction; complaints to the Director General; covered services). |
| Private Security Regulation Act, 2016 (Kenya Law) | https://new.kenyalaw.org/akn/ke/act/2016/13/eng@2022-12-31 | NOT readable. The page returned no text to the fetch tool (script rendered). Two other attempts (kenyalaw.org PDF address, interior.go.ke PDF) also returned nothing. Only a section index on a secondary, non-authoritative site was seen (long title; section headings such as Mandatory registration and Authority Register). No section text was read. |
| Private Security Regulatory Authority home page | https://www.psra.go.ke/ | Reached through a summary only. It described the Authority's mandate (considering applications for registration and renewal, suspending or withdrawing registration, maintaining a computerised database). No statement in the guides currently relies on it alone. |

Consequence: every statement below is `UNVERIFIED`, every source is `unverified`, and the guides cannot publish. A reviewer must open the Act at Kenya Law and the Authority's page, read the provisions, correct the wording where it differs, and only then flip the status (statement, source and provenance together, because a test fails if only one is changed).

## Statements per guide

### /insights/how-to-choose-a-security-company-in-kenya

Evidence ids to attest: INS-HCS-10 (SRC-PSRA-FAQ: Private Security Regulatory Authority frequently asked questions; authority Private Security Regulatory Authority).

| Statement id | Section | Source | Address | Provision read | Retrieved | Read as | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HCS-ST-1 | credentials | SRC-PSRA-FAQ | https://www.psra.go.ke/faq/ | Registration section of the FAQ page (who must be registered) | 2026-12-01 | summary-of-source | UNVERIFIED |

Statement text (draft, UNVERIFIED):

- HCS-ST-1: The Private Security Regulatory Authority states that any person or company offering private security services in Kenya must hold registration with the Authority.

### /insights/how-to-verify-a-security-company-psra-licence

Evidence ids to attest: INS-VPL-10 (SRC-ACT: Private Security Regulation Act, 2016; authority Kenya Law); INS-VPL-11 (SRC-PSRA-FAQ: Private Security Regulatory Authority frequently asked questions; authority Private Security Regulatory Authority).

| Statement id | Section | Source | Address | Provision read | Retrieved | Read as | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| VPL-ST-1 | why | SRC-ACT | https://new.kenyalaw.org/akn/ke/act/2016/13/eng@2022-12-31 | Long title of the Act (read only on a secondary index; the Kenya Law text was not readable) | 2026-12-01 | not-readable | UNVERIFIED |
| VPL-ST-2 | why | SRC-PSRA-FAQ | https://www.psra.go.ke/faq/ | Opening overview of the FAQ page (role of the Authority) | 2026-12-01 | summary-of-source | UNVERIFIED |
| VPL-ST-3 | why | SRC-PSRA-FAQ | https://www.psra.go.ke/faq/ | Registration section of the FAQ page (who must be registered); the Act heading Mandatory registration was seen only on a secondary index | 2026-12-01 | summary-of-source | UNVERIFIED |
| VPL-ST-4 | why | SRC-PSRA-FAQ | https://www.psra.go.ke/faq/ | Licence validity and renewal answer on the FAQ page | 2026-12-01 | summary-of-source | UNVERIFIED |
| VPL-ST-5 | confirm | SRC-PSRA-FAQ | https://www.psra.go.ke/faq/ | Answer on how registration status can be verified (FAQ page) | 2026-12-01 | summary-of-source | UNVERIFIED |
| VPL-ST-6 | confirm | SRC-PSRA-FAQ | https://www.psra.go.ke/faq/ | Answer on how registration status can be verified (FAQ page) | 2026-12-01 | summary-of-source | UNVERIFIED |
| VPL-ST-7 | people | SRC-PSRA-FAQ | https://www.psra.go.ke/faq/ | Uniform restriction answer on the FAQ page | 2026-12-01 | summary-of-source | UNVERIFIED |
| VPL-ST-8 | mismatch | SRC-PSRA-FAQ | https://www.psra.go.ke/faq/ | Complaints answer on the FAQ page | 2026-12-01 | summary-of-source | UNVERIFIED |

Statement text (draft, UNVERIFIED):

- VPL-ST-1: The Private Security Regulation Act, 2016 provides for the regulation of the private security industry in Kenya.
- VPL-ST-2: The Private Security Regulatory Authority regulates, supervises and controls the private security sector in Kenya.
- VPL-ST-3: The Private Security Regulatory Authority states that any person or company offering private security services in Kenya must hold registration with the Authority.
- VPL-ST-4: The Authority states that a licence is issued for a limited period and is renewed.
- VPL-ST-5: The Authority states that the status of a company can be confirmed by contacting the Authority with the company name as it appears on its registration certificate together with its registration number.
- VPL-ST-6: The Authority states that it checks its database and then confirms the status of the company.
- VPL-ST-7: The Authority states that private security providers may not use uniforms that resemble those of the disciplined forces or national security organs.
- VPL-ST-8: The Authority states that complaints about a provider must be submitted in writing to its Director General with supporting documents.

### /insights/how-much-does-it-cost-to-hire-a-security-guard-in-kenya

Evidence ids to attest: INS-CGH-10 (SRC-PSRA-FAQ: Private Security Regulatory Authority frequently asked questions; authority Private Security Regulatory Authority).

| Statement id | Section | Source | Address | Provision read | Retrieved | Read as | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CGH-ST-1 | regulated | SRC-PSRA-FAQ | https://www.psra.go.ke/faq/ | Overview of covered services on the FAQ page | 2026-12-01 | summary-of-source | UNVERIFIED |

Statement text (draft, UNVERIFIED):

- CGH-ST-1: The Private Security Regulatory Authority states that guarding services fall within the scope of the Private Security Regulation Act.

### /insights/how-much-does-cctv-installation-cost-in-kenya

Evidence ids to attest: INS-CCI-10 (SRC-PSRA-FAQ: Private Security Regulatory Authority frequently asked questions; authority Private Security Regulatory Authority).

| Statement id | Section | Source | Address | Provision read | Retrieved | Read as | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CCI-ST-1 | regulated | SRC-PSRA-FAQ | https://www.psra.go.ke/faq/ | Overview of covered services on the FAQ page | 2026-12-01 | summary-of-source | UNVERIFIED |

Statement text (draft, UNVERIFIED):

- CCI-ST-1: The Private Security Regulatory Authority states that alarm and access control installation and CCTV fall within the scope of the Private Security Regulation Act.

## Not asserted anywhere

The guides make no statement about JOLU SECURITY: no licence or registration status, no number, no client, office, staff or experience claim. Company licence facts remain typed evidence requirements for management (CMP and company-scope ledger ids), never prose.

## Verification checklist for the human reviewer

1. Open the Act at Kenya Law (the address above) and read the long title and the sections on registration, the Authority's register, licences, offences and uniforms. Record the section numbers in the provenance `provision` field.
2. Open the Authority's FAQ page and read each answer behind the statements marked with that source.
3. Correct any statement that does not match. Statement text is bound to the paragraph that carries it, so edit both together.
4. Create the ledger entries INS-<CODE>-10 and up (attested values: sourceId, citation, authority) and set statement, source and provenance status together.
5. Confirm nothing was added about the company, then complete the editorial and compliance reviews (INS-<CODE>-01 and -02).
