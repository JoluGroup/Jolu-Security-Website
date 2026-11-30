# docs/management

Mapping of the consolidated management verification document to the evidence the website gate needs. Prepared on branch `r05/mapq`. No answers, approvals or verifications are recorded here, nothing was sent to management, and no code was changed.

| File | Purpose |
| --- | --- |
| `question-evidence-map.md` | Question count, one mapping row per question, completeness check and the 13 proposed gap questions |
| `question-evidence-map.csv` | Same data, one row per question plus the gap rows (columns: QuestionId, RowType, DocQuestion, Section, EvidenceIds, GateCategory, WhatAnAnswerUnlocks, Ambiguity, ProposedQuestionText) |
| `engineering-checklist.md` | Provider, legal-mechanics and deployment items kept out of the management document (Resend, Upstash, Cloudflare, DNS, GitHub, Vercel, Search Console, GA4), with status |

Inputs: `/home/claude/reports/r04/management-doc.md` (the document text), the gate files in `lib/seo/`, `docs/seo/release04-evidence-gated-inventory.md`, `docs/seo/release04b-gate-dispositions.md`, `docs/privacy/privacy-notice-draft.md`, and the read-only `docs/release04b/management-questionnaire.{md,csv}`.
