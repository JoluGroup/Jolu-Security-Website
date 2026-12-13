// CANONICAL publication requirements for the ten planned pages. The gate reads this table; a page record cannot
// add, drop or replace an entry. Ids refer to the Business Verification register (docs/seo/business-verification on
// PR #7), plus the office identity items needed to display verified NAP.
//
// Release 04B: this table holds CONTENT EVIDENCE only (lib/seo/release-gates.ts). Deployment readiness (privacy notice
// CMP-07, canonical-host check DIG-05, live crawl DIG-08, legacy PDF review CLM-10) moved to the production release gate,
// and marketing integrations (Search Console DIG-02, GA4 DIG-03) to the post-launch queue. Confirmation that the service
// is actually offered (SVC-xx-01) remains mandatory for every service page.
import { deepFreeze } from "@/lib/seo/freeze"
import type { LocationSlug, ServiceSlug } from "@/lib/seo/page-models"
import { INDUSTRY_CODES, INDUSTRY_SLUGS, INSIGHT_CODES, INSIGHT_SLUGS } from "@/lib/seo/page-classes"
import { CONTENT_COMMON, SERVICE_CONTENT_COMPANY, SERVICE_CONTENT_SUFFIXES } from "@/lib/seo/release-gates"
import type { ServiceId } from "@/lib/services"

const service = (code: string) => [...CONTENT_COMMON, ...SERVICE_CONTENT_SUFFIXES.map((n) => `SVC-${code}-${n}`), ...SERVICE_CONTENT_COMPANY] as const
const office = (code: string) => [...CONTENT_COMMON, ...["01", "02", "05", "06", "07", "10"].map((n) => `OFF-${code}-${n}`)] as const

/**
 * Release 05 class evidence. Ids are class-specific only where no existing id fits (docs/seo/gate-architecture-r05.md):
 *  - ABT-01 approved About facts sheet; ABT-02 compliance sign-off of the About copy (company scope).
 *  - IND-<CODE>-01 which sector the company is entitled to describe and with which services; IND-<CODE>-02 compliance sign-off
 *    (scope industry:<slug>). The services an industry page links to add their own SVC-xx-01 and CMP-05 at evaluation.
 *  - INS-<CODE>-01 editorial and source review; INS-<CODE>-02 compliance sign-off; INS-<CODE>-10..99 one entry per statutory
 *    source the article cites (scope insight:<slug>).
 *  - PRV-01 authorised approver of the privacy notice; PRV-02 the approval record (reference, notice digest, version);
 *    PRV-11..24 one entry per mandatory privacy input (company scope).
 */
const industry = (code: string) => [...CONTENT_COMMON, `IND-${code}-01`, `IND-${code}-02`] as const
const insight = (code: string) => [...CONTENT_COMMON, `INS-${code}-01`, `INS-${code}-02`] as const

/**
 * Every input the privacy notice needs before it can be published, modelled from docs/privacy/privacy-notice-draft.md
 * (unresolved inputs P1 to P5 and the other [[VERIFY]] markers). `evidenceId` is the ledger entry whose attested `value`
 * resolves the input. Nothing here is a value: the table only says what must be supplied.
 */
export type PrivacyInputSpec = { id: string; evidenceId: string; label: string; draftRef: string }
export const PRIVACY_REQUIRED_INPUTS: readonly PrivacyInputSpec[] = deepFreeze([
  { id: "controller-identity", evidenceId: "PRV-11", label: "Data controller: registered legal name, registration number and postal address", draftRef: "P1" },
  { id: "odpc-registration", evidenceId: "PRV-12", label: "Registration status with the Office of the Data Protection Commissioner, and the number if registered", draftRef: "P2" },
  { id: "privacy-contact", evidenceId: "PRV-13", label: "Privacy contact and any appointed data protection officer", draftRef: "P3" },
  { id: "mailbox-provider", evidenceId: "PRV-14", label: "Recipient mailbox for enquiries and the provider that hosts it", draftRef: "P4" },
  { id: "mailbox-access-and-retention", evidenceId: "PRV-15", label: "Who can read enquiry mail, how long it is kept and when it is deleted", draftRef: "P4" },
  { id: "legal-basis", evidenceId: "PRV-16", label: "Legal basis under the Data Protection Act, 2019 approved by counsel", draftRef: "P5" },
  { id: "abuse-window-values", evidenceId: "PRV-17", label: "Rate-limit window values configured in production", draftRef: "draft: abuse protection" },
  { id: "hosting-log-retention", evidenceId: "PRV-18", label: "Hosting platform log retention for the plan in use", draftRef: "draft: service logs" },
  { id: "processor-regions", evidenceId: "PRV-19", label: "Regions and transfer safeguards for the hosting, email and database providers", draftRef: "draft: service providers" },
  { id: "processor-terms", evidenceId: "PRV-20", label: "Whether data-processing terms are in place with each provider", draftRef: "draft: service providers" },
  { id: "marketing-practice", evidenceId: "PRV-21", label: "Whether enquiry details are ever used for marketing", draftRef: "draft: why we use your information" },
  { id: "data-subject-rights", evidenceId: "PRV-22", label: "Data subject rights, how to exercise them and the right to complain to the regulator", draftRef: "draft: your rights" },
  { id: "effective-date-version", evidenceId: "PRV-23", label: "Effective date and version of the notice", draftRef: "draft: changes" },
  { id: "cookies-analytics-state", evidenceId: "PRV-24", label: "Cookies, analytics and consent state of the website at the effective date (including whether a consent banner exists)", draftRef: "P11" },
] as const)

/** Roles an approver of the privacy notice may hold. PRV-01 must attest the approver's name and one of these roles. */
export const PRIVACY_APPROVER_ROLES: readonly string[] = deepFreeze(["Director", "Data Protection Officer", "Legal counsel", "Chief Executive Officer"])

export const REQUIRED_EVIDENCE = deepFreeze({
  "/services/manned-guarding": service("MG"),
  "/services/cctv-installation": service("CC"),
  "/services/electric-fencing": service("EF"),
  "/services/events-security": service("EV"),
  "/services/k9-unit-services": service("K9"),
  "/services/alarm-response": service("AR"),
  "/services/vip-close-protection": service("VP"),
  "/locations/nairobi": office("NBO"),
  "/locations/nakuru": office("NAK"),
  "/locations/rongo": office("RON"),
  "/about": [...CONTENT_COMMON, "ABT-01", "ABT-02"],
  ...Object.fromEntries(INDUSTRY_SLUGS.map((slug) => [`/industries/${slug}`, industry(Object.entries(INDUSTRY_CODES).find(([, v]) => v === slug)![0])])),
  ...Object.fromEntries(INSIGHT_SLUGS.map((slug) => [`/insights/${slug}`, insight(Object.entries(INSIGHT_CODES).find(([, v]) => v === slug)![0])])),
  "/privacy": ["PRV-01", "PRV-02", ...PRIVACY_REQUIRED_INPUTS.map((i) => i.evidenceId)],
} as const satisfies Record<string, readonly string[]>)

/**
 * The page's own primary evidence: SVC-xx-01 (the service is offered, with its scope) for a service page and OFF-xxx-01
 * (the office exists under that name) for a location page. Content sections cite it. Returns null for an unknown path.
 */
export function primaryEvidence(publicPath: string): string | null {
  if (publicPath === "/privacy") return "PRV-02"
  const list = Object.hasOwn(REQUIRED_EVIDENCE, publicPath) ? (REQUIRED_EVIDENCE as Record<string, readonly string[]>)[publicPath] : undefined
  return list?.[CONTENT_COMMON.length] ?? null
}

/** Canonical identity of each page: which service or office it describes, and the entries that attest its NAP. */
export const SERVICE_IDENTITY: Readonly<Record<ServiceSlug, { serviceId: ServiceId }>> = deepFreeze({
  "manned-guarding": { serviceId: "manned-guarding" },
  "cctv-installation": { serviceId: "cctv-installation" },
  "electric-fencing": { serviceId: "electric-fencing" },
  "events-security": { serviceId: "events-security" },
  "k9-unit-services": { serviceId: "k9-unit" },
  "alarm-response": { serviceId: "alarm-response" },
  "vip-close-protection": { serviceId: "vip-close-protection" },
} as const)

export const LOCATION_IDENTITY: Readonly<
  Record<LocationSlug, { officeName: "Nairobi" | "Nakuru" | "Migori"; nameEvidence: string; addressEvidence: string; phoneEvidence: string; servicesEvidence: string; areasEvidence: string }>
> = deepFreeze({
  nairobi: { officeName: "Nairobi", nameEvidence: "OFF-NBO-01", addressEvidence: "OFF-NBO-02", phoneEvidence: "OFF-NBO-05", servicesEvidence: "OFF-NBO-06", areasEvidence: "OFF-NBO-10" },
  nakuru: { officeName: "Nakuru", nameEvidence: "OFF-NAK-01", addressEvidence: "OFF-NAK-02", phoneEvidence: "OFF-NAK-05", servicesEvidence: "OFF-NAK-06", areasEvidence: "OFF-NAK-10" },
  // The website's office record is "Migori"; the single public page is Rongo (owner decision, Milestone 5A.1).
  rongo: { officeName: "Migori", nameEvidence: "OFF-RON-01", addressEvidence: "OFF-RON-02", phoneEvidence: "OFF-RON-05", servicesEvidence: "OFF-RON-06", areasEvidence: "OFF-RON-10" },
} as const)

/**
 * The ONLY branch designations a location page may display. Any other value is rejected, so wording cannot slip past a
 * pattern list. Each entry names the evidence it additionally needs. This list approves nothing: it is the vocabulary a
 * verified designation must come from.
 *  - `offices`: pages that may use it (omit for any office).
 *  - `attestedBy`: the evidence entry that must attest `{ [key]: <that page's office name> }`.
 */
export const DESIGNATIONS: Readonly<Record<string, { evidenceIds: readonly string[]; offices?: readonly LocationSlug[]; attestedBy?: { id: string; key: string } }>> = deepFreeze({
  "Regional Office": { evidenceIds: [] },
  "Branch Office": { evidenceIds: [] },
  "Head Office": { evidenceIds: ["COM-03"], attestedBy: { id: "COM-03", key: "headOffice" } },
  "Regional Office & Showroom": { evidenceIds: ["OFF-NAK-11"], offices: ["nakuru"] },
} as const)

/** Designation wording is not allowed in a display name; it belongs in the allowlisted `branchDesignation` only. */
export const DESIGNATION_WORDS = /\b(head ?office|head ?quarters?|hq|main office|corporate|flagship|showroom|branch|regional office)\b/i

/**
 * Explicit evidence scope. Every ledger entry carries a `scope` string, and the gate requires it to equal the scope
 * this table derives from the evidence code: "company", "office:<location slug>" or "service:<service slug>". A page may
 * use company-wide evidence and evidence scoped to its own office or service, nothing else. An id that matches no code
 * here has no scope and is rejected.
 */
const OFFICE_CODES = { NBO: "nairobi", NAK: "nakuru", RON: "rongo" } as const
const SERVICE_CODES = { MG: "manned-guarding", CC: "cctv-installation", EF: "electric-fencing", EV: "events-security", K9: "k9-unit-services", AR: "alarm-response", VP: "vip-close-protection" } as const
export function expectedScope(id: unknown): string | null {
  if (typeof id !== "string") return null
  if (/^(COM|CMP|CNT|CLM|DIG)-\d{2}$/.test(id)) return "company"
  const o = /^OFF-(NBO|NAK|RON)-\d{2}$/.exec(id)
  if (o) return `office:${OFFICE_CODES[o[1] as keyof typeof OFFICE_CODES]}`
  const v = /^SVC-(MG|CC|EF|EV|K9|AR|VP)-\d{2}$/.exec(id)
  if (v) return `service:${SERVICE_CODES[v[1] as keyof typeof SERVICE_CODES]}`
  if (/^(ABT|PRV)-\d{2}$/.test(id)) return "company"
  const n = /^IND-(CON|COM|RES|HOS)-\d{2}$/.exec(id)
  if (n) return `industry:${INDUSTRY_CODES[n[1] as keyof typeof INDUSTRY_CODES]}`
  const i = /^INS-(HCS|VPL|CGH|CCI)-\d{2}$/.exec(id)
  if (i) return `insight:${INSIGHT_CODES[i[1] as keyof typeof INSIGHT_CODES]}`
  return null
}

/** Licence, permit and registration evidence. Entries used by a page must carry an expiry date. */
export const LICENCE_EVIDENCE: readonly string[] = deepFreeze(["CMP-01", "CMP-02", "CMP-03", "CMP-04", "CLM-01"])

/**
 * Everything the gate requires of an evidence entry, derived from the CANONICAL identities in its whole supersession
 * chain (Milestone 5D.10). An entry id that the registry recognises carries a profile: its scope and whether it needs an
 * expiry date. A chain may contain any number of unregistered ids (replacements inherit), but:
 *  - its ROOT must be registered (an unknown root has no profile and is rejected);
 *  - every registered id in the chain must carry the SAME profile. A registered id used as a replacement for an entry
 *    with a different registered meaning (a licence id replacing a non-licence root, or the reverse; a company id
 *    replacing an office id) is a conflict and the chain is rejected, never silently resolved to one side;
 *  - the combined requirement is the strictest of the profiles (identical here, but never a downgrade).
 */
export type EvidenceRequirements = { scope: string; expiryRequired: boolean }
export function rootRequirements(rootId: unknown): EvidenceRequirements | null {
  const scope = expectedScope(rootId)
  if (scope === null) return null
  return { scope, expiryRequired: typeof rootId === "string" && LICENCE_EVIDENCE.includes(rootId) }
}
export type ChainRequirements = { ok: true; req: EvidenceRequirements } | { ok: false; why: string }
/** `ids` is the complete chain in order, root first. */
export function chainRequirements(ids: readonly unknown[]): ChainRequirements {
  if (ids.length === 0) return { ok: false, why: "has no valid evidence scope" }
  const root = rootRequirements(ids[0])
  if (root === null) return { ok: false, why: "has no valid evidence scope" }
  let expiryRequired = root.expiryRequired
  for (const id of ids.slice(1)) {
    const p = rootRequirements(id)
    if (p === null) continue // an unregistered replacement id inherits the registered requirements
    if (p.scope !== root.scope || p.expiryRequired !== root.expiryRequired) return { ok: false, why: "mixes canonical evidence identities that carry different requirements" }
    expiryRequired = expiryRequired || p.expiryRequired
  }
  return { ok: true, req: { scope: root.scope, expiryRequired } }
}


/** The phone shown by the contact call to action must equal what COM-05 attests under this key. */
export const PHONE_ATTESTATION_KEY = "primaryPhone"
