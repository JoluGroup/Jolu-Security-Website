// Typed models for FUTURE service and location pages. INFRASTRUCTURE ONLY: every record is unpublished.
//
// Keywords are NOT stored here: the keyword registry (lib/seo/workbook-keywords.ts, keyword-map.ts, planned-pages.ts)
// stays the single source and lib/seo/page-resolve.ts reads it. The evidence a page needs is NOT stored here either:
// the canonical table is lib/seo/publication-requirements.ts, so a record cannot weaken its own requirements.
import type { ServiceId } from "@/lib/services"

export type ServiceSlug =
  | "manned-guarding"
  | "cctv-installation"
  | "electric-fencing"
  | "events-security"
  | "k9-unit-services"
  | "alarm-response"
  | "vip-close-protection"
export type LocationSlug = "nairobi" | "nakuru" | "rongo"
export type PageKind = "service" | "location" | "about" | "industry" | "insight" | "privacy"
/** The classes added in Release 05. Their records carry a typed `classData` (see below) that the gate validates per class. */
export type ClassPageKind = Exclude<PageKind, "service" | "location">
export type IndustrySlug = "construction" | "commercial" | "residential" | "hospitality"
export type InsightSlug =
  | "how-to-choose-a-security-company-in-kenya"
  | "how-to-verify-a-security-company-psra-licence"
  | "how-much-does-it-cost-to-hire-a-security-guard-in-kenya"
  | "how-much-does-cctv-installation-cost-in-kenya"
export type AboutSlug = "about"
export type PrivacySlug = "privacy"
export type PublicationStatus = "unpublished" | "approved"

/** A claim-sensitive statement inside one section. The statement must appear verbatim in the section body. */
export type SectionClaim = { claimId: string; statement: string }

/** One block of page text. Renders only if its evidence is verified and each claim in it has an explicit approval. */
export type ContentSection = {
  id: string
  heading: string
  body: readonly string[]
  /** Ids from the Business Verification register (docs/seo/business-verification, PR #7), for example "SVC-MG-01". */
  evidenceIds: readonly string[]
  claims: readonly SectionClaim[]
}

/**
 * `contentDigest` is the SHA-256 of the exact content reviewed (see contentDigest in publication-gate.ts). The gate
 * recomputes it, so any later change to the text, claims, NAP, coverage, evidence references or metadata voids the review.
 */
export type ReviewRecord = { reviewedBy: string; reviewedOn: string; reference: string; contentDigest: string }

/** Approval of one claim for one statement in one section. Binds the claim to the exact text it authorises. */
export type ClaimApproval = {
  claimId: string
  sectionId: string
  statement: string
  editorialApprovedBy: string
  /** Every claim needs both an editorial and a compliance approver. */
  complianceApprovedBy: string
}

/** The owner's written authorisation to publish exactly one page. */
export type ApprovalRecord = {
  authorization: "owner"
  approvedBy: string
  /** ISO calendar date, YYYY-MM-DD. */
  approvedOn: string
  /** Public path being approved, for example "/services/manned-guarding". */
  path: string
  reference: string
  layoutApproved: boolean
  /** Every evidence id the owner reviewed. Must cover everything the page requires and uses. */
  evidenceIds: readonly string[]
  /** Editorial review of ALL rendered text. */
  editorialReview: ReviewRecord
  /** Compliance review. Required whenever the page makes any claim. */
  complianceReview: ReviewRecord | null
  claimApprovals: readonly ClaimApproval[]
}

/** NAP shown on a location page. Every field must equal what the ledger entries for that office attest. */
export type LocationNap = {
  displayName: string
  branchDesignation: string
  streetAddress: string
  locality: string
  /** E.164, for example "+254700000000". */
  telephone: string
}

type PageRecordBase = {
  /** Public path without a trailing slash, as served (trailingSlash is off). */
  publicPath: string
  /** Path in lib/seo/planned-pages.ts (with the workbook's trailing slash). */
  plannedPath: string
  status: PublicationStatus
  /** Evidence the page's own content uses, in addition to the canonical requirements. */
  evidenceRefs: readonly string[]
  sections: readonly ContentSection[]
  approval: ApprovalRecord | null
}

export type ServicePageRecord = PageRecordBase & { kind: "service"; serviceId: ServiceId; slug: ServiceSlug }

export type LocationPageRecord = PageRecordBase & {
  kind: "location"
  locationId: LocationSlug
  slug: LocationSlug
  /** The office identity this page describes (see publication-requirements.ts). Shown values come from `nap`, never from siteConfig. */
  officeName: "Nairobi" | "Nakuru" | "Migori"
  /** null until the offices' details are verified. */
  nap: LocationNap | null
  verifiedCoverage: { serviceIds: readonly ServiceId[]; areas: readonly string[]; evidenceIds: readonly string[] }
}

// ---------------------------------------------------------------------------------------------------- Release 05 classes
// Typed content classifications. Each class names what the page is ABOUT and therefore which evidence it needs
// (lib/seo/page-classes.ts holds the table; lib/seo/class-rules.ts enforces it). They are data about content, not
// approvals: a record with classData is still unpublished until the gate, the manifest and the approval agree.
export type ContentClassification = "company-about" | "industry-sector" | "statutory-insight" | "privacy-notice"

/** Who a section speaks about. A statutory section explains the law and may not make claims about JOLU SECURITY. */
export type SectionSubject = "company-profile" | "statutory-information"

/** Kinds of fact about the company that a page may state only when verified evidence is bound to the exact statement. */
export type CompanyFactCategory = "legal-entity" | "regulatory-status" | "client-relationship" | "headcount" | "staffed-office" | "sector-experience"
export type CompanyFact = { factId: string; category: CompanyFactCategory; sectionId: string; statement: string; evidenceIds: readonly string[] }

/** An authoritative statutory or regulatory source behind statements of law. `evidenceId` is the ledger entry that attests it. */
export type StatutorySource = { sourceId: string; title: string; authority: string; citation: string; evidenceId: string; verification: "verified" | "unverified" }
/** One statement of law or regulation, bound to its source and verification status. Any unverified statement keeps the page draft. */
export type StatutoryStatement = { statementId: string; sectionId: string; statement: string; sourceId: string; verification: "verified" | "unverified" }

/** Internal links an approved page asks for. Rendered only for targets that are themselves published (lib/seo/links.ts). */
export type PageLinkPaths = readonly string[]

export type AboutClassData = {
  classification: "company-about"
  /** Every section must be classified. */
  sectionSubjects: Readonly<Record<string, SectionSubject>>
  facts: readonly CompanyFact[]
  sources: readonly StatutorySource[]
  statements: readonly StatutoryStatement[]
  links: PageLinkPaths
}
export type IndustryClassData = {
  classification: "industry-sector"
  /** Services the sector page associates itself with. Each needs the service's own verified evidence. */
  linkedServices: readonly ServiceSlug[]
  /** Sector facts (for example experience in the sector) are refused unless a fact with evidence is bound to the statement. */
  facts: readonly CompanyFact[]
  links: PageLinkPaths
}
export type InsightClassData = {
  classification: "statutory-insight"
  sources: readonly StatutorySource[]
  statements: readonly StatutoryStatement[]
  links: PageLinkPaths
}
/** One resolved privacy input: the value, and the ledger entry whose attested `value` must equal it. */
export type PrivacyInputValue = { inputId: string; value: string; evidenceId: string }
export type PrivacyClassData = {
  classification: "privacy-notice"
  inputs: readonly PrivacyInputValue[]
  noticeVersion: string
  /** ISO calendar date the notice takes effect. */
  effectiveOn: string
  /** Approver role as attested by PRV-01. */
  approverRole: string
}

export type AboutPageRecord = PageRecordBase & { kind: "about"; slug: AboutSlug; classData: AboutClassData | null }
export type IndustryPageRecord = PageRecordBase & { kind: "industry"; slug: IndustrySlug; classData: IndustryClassData | null }
export type InsightPageRecord = PageRecordBase & { kind: "insight"; slug: InsightSlug; classData: InsightClassData | null }
export type PrivacyPageRecord = PageRecordBase & { kind: "privacy"; slug: PrivacySlug; classData: PrivacyClassData | null }
export type ClassPageRecord = AboutPageRecord | IndustryPageRecord | InsightPageRecord | PrivacyPageRecord

export type PageRecord = ServicePageRecord | LocationPageRecord | ClassPageRecord

/** Compile-time marker. Runtime proof is `assertPublished` in publication-gate.ts: a cast cannot forge it. */
declare const PUBLISHED: unique symbol
export type Published<T extends PageRecord> = Readonly<T> & { readonly [PUBLISHED]: true }

export type EvidenceStatus = "VERIFIED" | "PROVISIONAL" | "CONFLICTED" | "MISSING" | "NOT APPLICABLE"

/**
 * An entry in the evidence ledger. Every key is required: a missing key is invalid metadata. EMPTY today.
 * An entry is usable only if VERIFIED, not revoked, not superseded, verified on or before the approval date, and
 * not expired.
 */
export type EvidenceRecord = {
  id: string
  status: EvidenceStatus
  verifiedBy: string
  /** ISO calendar date. */
  verifiedOn: string
  /** The independent document or record. Website configuration, the claims registry and legacy PDFs do not count. */
  document: string
  /** ISO date after which the evidence no longer counts, or null if it does not expire. Licences and permits must have one. */
  expiresOn: string | null
  /** ISO date the evidence was withdrawn, or null. */
  revokedOn: string | null
  /** Id of the entry that replaces this one, or null. */
  supersededBy: string | null
  /** Id of the entry this one replaces, or null. */
  replaces: string | null
  /** Values the evidence attests, for example { streetAddress, locality }. Pages must display exactly these values. */
  attested: Readonly<Record<string, string>> | null
  /** "company", "office:<location slug>" or "service:<service slug>". Must equal the scope derived from the evidence code. */
  scope: string
}
