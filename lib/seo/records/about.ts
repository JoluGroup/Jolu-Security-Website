// About page record (/about). UNPUBLISHED DRAFT. Server-only data: never import from a client component (a module-graph test
// proves no client module reaches the records).
//
// What this draft states and what it does not:
//  - Company-profile sections say only what the public site already supports: the public brand JOLU SECURITY, the seven
//    services at the level of lib/services.ts, and how to start an enquiry. Group affiliation, operating footprint, legal
//    entity, licence status and every other company fact are NOT stated here. They are listed in ABOUT_PENDING_COMPANY_CLAIMS as
//    typed evidence requirements awaiting management and can enter the page only as a fact bound to verified evidence.
//  - The regulatory section is statutory EDUCATIONAL information about how private security regulation works in Kenya. It never
//    speaks about JOLU SECURITY. Every sentence of it is an UNVERIFIED draft statement (classData.statements, verification
//    "unverified"): the page cannot publish until each statement and source is verified against the official text and attested
//    by a ledger entry (ABT-10, ABT-11).
//  - No approval, no manifest entry, no ledger entry, no price, no URL in text. Links come only from classData.links and render
//    only for targets that are themselves published.
import { deepFreeze } from "@/lib/seo/freeze"
import type { AboutPageRecord, ContentSection } from "@/lib/seo/page-models"
import { aboutPlaceholder } from "@/lib/seo/records/factory"

const section = (id: string, heading: string, body: readonly string[], evidenceIds: readonly string[]): ContentSection => ({ id, heading, body, evidenceIds, claims: [] })

const ST1 = "The Private Security Regulation Act, 2016 regulates the private security industry in Kenya."
const ST2 = "The Act establishes the Private Security Regulatory Authority, which oversees providers of private security services."
const ST3 = "A provider of private security services needs a licence from the Authority before it operates."
const ST4 = "A buyer can ask any provider for its licence details and check them with the Authority before signing a contract."

export const ABOUT_SECTIONS: readonly ContentSection[] = [
  section("overview", "About JOLU SECURITY", [
    "JOLU SECURITY is a security services business that offers manned guarding, events security, K9 unit services, CCTV installation, electric fencing, alarm response and VIP close protection.",
    "This page explains how the business presents itself on this site, what each service covers in general terms, how buyers can check any security provider, and how to ask for a site assessment.",
    "Details about the company that a buyer may reasonably want to confirm, such as the contracting entity or where services are delivered, are given in writing when you ask, and this page does not substitute for that written confirmation.",
  ], ["ABT-01"]),
  section("group", "Contracting entity and group relationships", [
    "Before signing a security contract, ask for the full name of the company that will sign it and for the contact person responsible for the account.",
    "If a provider belongs to a wider group of companies, ask the provider to say so in writing, and ask which company in the group employs the guards and which one holds the insurance for the work.",
    "Keeping these answers in the quotation or contract avoids confusion later about who is responsible for the people on your site.",
  ], ["ABT-01"]),
  section("services", "Service portfolio", [
    "Manned Guarding places security guards at the sites and entrances you choose, so that access is observed by people on the ground.",
    "Events Security provides security personnel for public and private events, from small private gatherings to larger public occasions.",
    "K9 Unit Services adds dog and handler teams as part of the security arrangements at a site that needs them.",
    "CCTV Installation covers the supply and installation of CCTV camera systems for homes, businesses and other premises.",
    "Electric Fencing covers the installation of electric fencing along the boundaries of a property that needs a perimeter barrier.",
    "Alarm Response is the service that deals with an alarm activation when one occurs at a protected property.",
    "VIP Close Protection provides personal protection for individuals and for their movements between places.",
    "Each service is described on its own page once that page is published. What a particular site needs depends on its layout, hours of use and risks.", "The arrangement for a site is set out in a written quotation after a site assessment.",
  ], ["ABT-01"]),
  section("footprint", "Where services are delivered", [
    "The place where a security service is delivered shapes the arrangement: travel time for supervisors, the number of sites to be covered and the way incidents are reported all depend on location.",
    "When you enquire, give the town or area and the address of the site, so that the arrangement reflects where the work would take place.", "The written quotation then reflects the place where the work would be done.",
    "Ask any provider to confirm in writing the areas it will cover for your contract and the person who will supervise your site.",
  ], ["ABT-01"]),
  section("regulatory", "How private security is regulated in Kenya", [
    `${ST1} ${ST2}`,
    `${ST3} ${ST4}`,
    "Checking a provider before you sign protects your site and the people who work on it, and a provider that is confident in its standing should expect the question.",
  ], ["ABT-10", "ABT-11"]),
  section("contact", "Contact and site assessment", [
    "Use the enquiry form on this site, call or message JOLU SECURITY, and describe the site, the service you are considering and the hours you want covered.",
    "A site assessment normally begins with a walk around the premises with the person responsible for them, covering entrances, boundaries, blind spots and existing measures, followed by a written quotation for you to review.",
    "Compare each written quotation with others on the same basis of posts, hours, supervision, equipment and the arrangements for absences.",
  ], ["ABT-01"]),
]

export const ABOUT_CLASS_DATA = {
  classification: "company-about",
  sectionSubjects: {
    overview: "company-profile",
    group: "company-profile",
    services: "company-profile",
    footprint: "company-profile",
    regulatory: "statutory-information",
    contact: "company-profile",
  },
  // No company fact is stated: see ABOUT_PENDING_COMPANY_CLAIMS.
  facts: [],
  sources: [
    { sourceId: "SRC-PSRA-ACT", title: "Private Security Regulation Act, 2016", authority: "Kenya Law", citation: "Official text of the Act as published by Kenya Law: citation and section numbers to be confirmed from the official text.", evidenceId: "ABT-10", verification: "unverified" },
    { sourceId: "SRC-PSRA-FAQ", title: "Private Security Regulatory Authority frequently asked questions", authority: "Private Security Regulatory Authority", citation: "Frequently asked questions published by the Authority: exact page and date to be confirmed.", evidenceId: "ABT-11", verification: "unverified" },
  ],
  statements: [
    { statementId: "ABT-ST-1", sectionId: "regulatory", statement: ST1, sourceId: "SRC-PSRA-ACT", verification: "unverified" },
    { statementId: "ABT-ST-2", sectionId: "regulatory", statement: ST2, sourceId: "SRC-PSRA-ACT", verification: "unverified" },
    { statementId: "ABT-ST-3", sectionId: "regulatory", statement: ST3, sourceId: "SRC-PSRA-FAQ", verification: "unverified" },
    { statementId: "ABT-ST-4", sectionId: "regulatory", statement: ST4, sourceId: "SRC-PSRA-FAQ", verification: "unverified" },
  ],
  // Rendered only for targets that are themselves published (lib/seo/links.ts).
  links: ["/services/manned-guarding", "/services/events-security", "/services/k9-unit-services", "/services/cctv-installation", "/services/electric-fencing", "/services/alarm-response", "/services/vip-close-protection", "/locations/nairobi", "/locations/nakuru", "/locations/rongo"],
} as const

/** Draft manifest title and description (the manifest entry is added only at publication). Unique among all class pages. */
export const ABOUT_METADATA_DRAFT = deepFreeze({
  title: "About JOLU SECURITY",
  description: "What JOLU SECURITY offers, how private security is regulated in Kenya, how to check any provider and how to request a site assessment.",
})

/**
 * Company claims this page may NOT state yet. Each is an evidence requirement awaiting management, never prose. A claim enters
 * the page only as a CompanyFact (classData.facts) of the stated category, bound to the exact statement and to verified
 * evidence (class-rules.ts), with compliance review. Nothing here is a statement about JOLU SECURITY.
 */
export type PendingCompanyClaim = { id: string; topic: string; section: string; factCategory: string; evidenceNeeded: readonly string[]; state: "awaiting-management"; note: string }
export const ABOUT_PENDING_COMPANY_CLAIMS: readonly PendingCompanyClaim[] = deepFreeze([
  { id: "ABT-PC-01", topic: "JOLU Group affiliation (that the business belongs to JOLU Group and which group companies exist)", section: "group", factCategory: "legal-entity", evidenceNeeded: ["ABT-01", "COM-01"], state: "awaiting-management", note: "The repo supports only the brand JOLU SECURITY; the workbook suffix 'Jolu Group Security' is not the approved brand (docs/seo/implementation-matrix.md). Needs the entity facts sheet." },
  { id: "ABT-PC-02", topic: "Legal entity name and registration number of the contracting company", section: "group", factCategory: "legal-entity", evidenceNeeded: ["COM-01"], state: "awaiting-management", note: "Never invented. One approved legal name and trading name required." },
  { id: "ABT-PC-03", topic: "Operating footprint: staffed offices and the areas actually covered", section: "footprint", factCategory: "staffed-office", evidenceNeeded: ["OFF-NBO-01", "OFF-NAK-01", "OFF-RON-01"], state: "awaiting-management", note: "Only offices with a verified office record may be named. Nationwide or countrywide wording is never allowed." },
  { id: "ABT-PC-04", topic: "PSRA licence or registration status of JOLU SECURITY (status, holder, number, expiry)", section: "regulatory", factCategory: "regulatory-status", evidenceNeeded: ["CMP-01"], state: "awaiting-management", note: "Management questionnaire A06. Licence evidence carries an expiry date; no number or status appears on the page until verified and approved as a claim. Kept apart from the statutory section." },
  { id: "ABT-PC-05", topic: "Client relationships, sectors served and any client names", section: "overview", factCategory: "client-relationship", evidenceNeeded: ["ABT-01"], state: "awaiting-management", note: "No client named or implied without written client permission." },
  { id: "ABT-PC-06", topic: "Headcount (guards, handlers, supervisors, technicians)", section: "overview", factCategory: "headcount", evidenceNeeded: ["ABT-01"], state: "awaiting-management", note: "No number or size band until payroll-level evidence exists." },
  { id: "ABT-PC-07", topic: "Years of operation and experience", section: "overview", factCategory: "sector-experience", evidenceNeeded: ["ABT-01"], state: "awaiting-management", note: "Not available to the about class as a fact category: needs a rule change before it can be stated at all." },
] as const)

export const ABOUT_PAGE_RECORDS: readonly AboutPageRecord[] = deepFreeze([
  { ...aboutPlaceholder(), sections: ABOUT_SECTIONS, classData: ABOUT_CLASS_DATA },
] as unknown as AboutPageRecord[])
