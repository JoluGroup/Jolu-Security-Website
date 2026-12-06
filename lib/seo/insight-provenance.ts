// Provenance of every statement of law, regulation or licensing in the four insight guides (Release 05, insights lane).
// Server-only data kept apart from the draft prose (lib/seo/records/insights.ts) so a reviewer verifies the sources in one place.
// Nothing here is rendered. A statement is VERIFIED-FROM-SOURCE only after a human read the verbatim source text; until then every
// entry is UNVERIFIED and the class rules refuse the guide. See docs/seo/insights-sources-r05.md.
import { deepFreeze } from "@/lib/seo/freeze"
import type { InsightClassData, InsightSlug } from "@/lib/seo/page-models"

/** Where a statement of law or regulation came from and whether a human has confirmed it against the source text. */
export type ProvenanceStatus = "VERIFIED-FROM-SOURCE" | "UNVERIFIED"
export type StatementProvenance = {
  statementId: string
  sourceId: string
  /** Address of the authoritative page. A URL, kept here and never rendered. */
  sourceUrl: string
  sourceTitle: string
  /** Section or title of the source the statement rests on, exactly as far as it could be read. */
  provision: string
  /** ISO date the source was retrieved. */
  retrievedOn: string
  /** How the source was read. A summary is not the source text, so it can never support VERIFIED-FROM-SOURCE. */
  readAs: "verbatim-source-text" | "summary-of-source" | "not-readable"
  status: ProvenanceStatus
  /** The ledger entry (INS-<CODE>-10 and up) that must attest the source before the page can publish. */
  evidenceId: string
  note: string
}

export const RETRIEVED_ON = "2026-12-01"
export const URL_FAQ = "https://www.psra.go.ke/faq/"
export const URL_ACT = "https://new.kenyalaw.org/akn/ke/act/2016/13/eng@2022-12-31"
const NOTE_SUMMARY = "Retrieved on 2026-12-01 through a fetch tool that returned a machine summary of the page, not its verbatim text. The wording of this statement is therefore NOT confirmed against the source: a human must read the page and confirm or correct it."
const NOTE_ACT = "The Act text at Kenya Law could not be read on 2026-12-01 (the page returned no text to the fetch tool). Only a section index on a secondary site was seen (not authoritative). A human must read the Act itself and confirm the provision."


type Row = { statementId: string; sourceId: "SRC-ACT" | "SRC-PSRA-FAQ"; evidenceId: string; provision: string }
const entry = (code: string, r: Row): StatementProvenance =>
  r.sourceId === "SRC-ACT"
    ? { ...r, sourceUrl: URL_ACT, sourceTitle: "Private Security Regulation Act, 2016 (Kenya Law)", retrievedOn: RETRIEVED_ON, readAs: "not-readable", status: "UNVERIFIED", note: NOTE_ACT }
    : { ...r, sourceUrl: URL_FAQ, sourceTitle: "Private Security Regulatory Authority: Frequently Asked Questions", retrievedOn: RETRIEVED_ON, readAs: "summary-of-source", status: "UNVERIFIED", note: `${NOTE_SUMMARY} (${code})` }

const FAQ_VERIFY = "Answer on how registration status can be verified (FAQ page)"
/** Provenance of every statement, per guide. The gate and the tests read it; nothing renders it. */
export const INSIGHT_PROVENANCE: Readonly<Record<InsightSlug, readonly StatementProvenance[]>> = deepFreeze({
  "how-to-choose-a-security-company-in-kenya": [
    entry("HCS", { statementId: "HCS-ST-1", sourceId: "SRC-PSRA-FAQ", evidenceId: "INS-HCS-10", provision: "Registration section of the FAQ page (who must be registered)" }),
  ],
  "how-to-verify-a-security-company-psra-licence": [
    entry("VPL", { statementId: "VPL-ST-1", sourceId: "SRC-ACT", evidenceId: "INS-VPL-10", provision: "Long title of the Act (read only on a secondary index; the Kenya Law text was not readable)" }),
    entry("VPL", { statementId: "VPL-ST-2", sourceId: "SRC-PSRA-FAQ", evidenceId: "INS-VPL-11", provision: "Opening overview of the FAQ page (role of the Authority)" }),
    entry("VPL", { statementId: "VPL-ST-3", sourceId: "SRC-PSRA-FAQ", evidenceId: "INS-VPL-11", provision: "Registration section of the FAQ page (who must be registered); the Act heading Mandatory registration was seen only on a secondary index" }),
    entry("VPL", { statementId: "VPL-ST-4", sourceId: "SRC-PSRA-FAQ", evidenceId: "INS-VPL-11", provision: "Licence validity and renewal answer on the FAQ page" }),
    entry("VPL", { statementId: "VPL-ST-5", sourceId: "SRC-PSRA-FAQ", evidenceId: "INS-VPL-11", provision: FAQ_VERIFY }),
    entry("VPL", { statementId: "VPL-ST-6", sourceId: "SRC-PSRA-FAQ", evidenceId: "INS-VPL-11", provision: FAQ_VERIFY }),
    entry("VPL", { statementId: "VPL-ST-7", sourceId: "SRC-PSRA-FAQ", evidenceId: "INS-VPL-11", provision: "Uniform restriction answer on the FAQ page" }),
    entry("VPL", { statementId: "VPL-ST-8", sourceId: "SRC-PSRA-FAQ", evidenceId: "INS-VPL-11", provision: "Complaints answer on the FAQ page" }),
  ],
  "how-much-does-it-cost-to-hire-a-security-guard-in-kenya": [
    entry("CGH", { statementId: "CGH-ST-1", sourceId: "SRC-PSRA-FAQ", evidenceId: "INS-CGH-10", provision: "Overview of covered services on the FAQ page" }),
  ],
  "how-much-does-cctv-installation-cost-in-kenya": [
    entry("CCI", { statementId: "CCI-ST-1", sourceId: "SRC-PSRA-FAQ", evidenceId: "INS-CCI-10", provision: "Overview of covered services on the FAQ page" }),
  ],
} as Record<InsightSlug, readonly StatementProvenance[]>)

/** Statements that a human must still verify before the guide can publish. Empty only when every statement is VERIFIED-FROM-SOURCE. */
export function unverifiedStatements(slug: InsightSlug): readonly string[] {
  return INSIGHT_PROVENANCE[slug].filter((p) => p.status !== "VERIFIED-FROM-SOURCE").map((p) => p.statementId)
}

/**
 * Consistency problems between the class data and the provenance of one guide (empty = consistent). Rules: every statement has
 * exactly one provenance entry and vice versa; the source and evidence id agree; a retrieval date, an https address and the
 * section read are recorded; "VERIFIED-FROM-SOURCE" needs the verbatim source text to have been read; the statement's
 * `verification` flag and the provenance status agree (a flag cannot be flipped without the provenance, or the reverse).
 */
export function provenanceProblems(classData: InsightClassData | null, provenance: readonly StatementProvenance[]): string[] {
  const out: string[] = []
  if (!classData) return ["no class data"]
  const sources = new Map(classData.sources.map((s) => [s.sourceId, s]))
  const seen = new Set<string>()
  for (const st of classData.statements) {
    const ps = provenance.filter((p) => p.statementId === st.statementId)
    if (ps.length !== 1) { out.push(`statement ${st.statementId} has ${ps.length} provenance entries`); continue }
    const p = ps[0]
    seen.add(p.statementId)
    const src = sources.get(st.sourceId)
    if (!src) out.push(`statement ${st.statementId} cites an unknown source`)
    if (p.sourceId !== st.sourceId) out.push(`statement ${st.statementId}: provenance source differs from the statement source`)
    if (src && p.evidenceId !== src.evidenceId) out.push(`statement ${st.statementId}: provenance evidence id differs from the source evidence id`)
    if (!/^https:\/\/[a-z0-9.-]+\/[^\s]*$/i.test(p.sourceUrl)) out.push(`statement ${st.statementId}: source address is not an https URL`)
    if (!p.provision.trim()) out.push(`statement ${st.statementId}: no section or title recorded`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.retrievedOn)) out.push(`statement ${st.statementId}: no retrieval date`)
    if (p.status !== "VERIFIED-FROM-SOURCE" && p.status !== "UNVERIFIED") out.push(`statement ${st.statementId}: unknown verification status`)
    if (p.status === "VERIFIED-FROM-SOURCE" && p.readAs !== "verbatim-source-text") out.push(`statement ${st.statementId}: marked verified although the verbatim source text was not read`)
    if ((p.status === "VERIFIED-FROM-SOURCE") !== (st.verification === "verified")) out.push(`statement ${st.statementId}: verification flag and provenance status disagree`)
    if (src && (p.status === "VERIFIED-FROM-SOURCE") !== (src.verification === "verified")) out.push(`statement ${st.statementId}: source verification and provenance status disagree`)
  }
  for (const p of provenance) if (!seen.has(p.statementId)) out.push(`provenance ${p.statementId} has no statement`)
  return out
}
