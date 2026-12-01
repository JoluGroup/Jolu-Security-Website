// Insight page records (/insights/<slug>): the four educational guides, written as UNPUBLISHED DRAFTS (Release 05, insights lane).
// Server-only data (draft prose lives here and must never reach a client bundle; tests/seo/class-pages.test.mjs proves no client
// module reaches this file). Every record stays status "unpublished" with no approval: nothing here is added to the real ledger or
// manifest, so the four routes keep answering 404.
//
// Rules the drafts are written to:
//  - Educational only. No statement about JOLU SECURITY (no "we", "our", company name, licence status, clients, staff or offices).
//  - Cost guides explain cost DRIVERS only: no money amount, range, rate, discount, guarantee or lowest-price claim. Price words
//    appear only in the educational frames of the 04B pricing policy (docs/seo/release04b-gate-dispositions.md) and in single-clause
//    sentences, because the gate requires every clause of a sentence with a price word to carry a frame.
//  - Every sentence of law, regulation or licensing sits inside a STATEMENT bound to a source and a verification status. The
//    sources could not be read verbatim when these drafts were written (see INSIGHT_PROVENANCE), so every statement is
//    UNVERIFIED and the gate refuses each guide until a human verifies the statements against the source text.
//  - Each guide keeps FAQ sections with ids faq-1..faq-n (heading = question, body = answer); the FAQPage markup is built from them
//    (lib/seo/insight-json-ld.ts) and only after the page is published.
import { deepFreeze } from "@/lib/seo/freeze"
import { WORKBOOK_KEYWORDS } from "@/lib/seo/keyword-map"
import type { ContentSection, InsightClassData, InsightPageRecord, InsightSlug, StatutorySource, StatutoryStatement } from "@/lib/seo/page-models"
import { insightPlaceholder } from "@/lib/seo/records/factory"

// ---------------------------------------------------------------------------------------------------- provenance model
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
const URL_FAQ = "https://www.psra.go.ke/faq/"
const URL_ACT = "https://new.kenyalaw.org/akn/ke/act/2016/13/eng@2022-12-31"
const NOTE_SUMMARY = "Retrieved on 2026-12-01 through a fetch tool that returned a machine summary of the page, not its verbatim text. The wording of this statement is therefore NOT confirmed against the source: a human must read the page and confirm or correct it."
const NOTE_ACT = "The Act text at Kenya Law could not be read on 2026-12-01 (the page returned no text to the fetch tool). Only a section index on a secondary site was seen (not authoritative). A human must read the Act itself and confirm the provision."

// ---------------------------------------------------------------------------------------------------- sources and statements
const sourceFaq = (evidenceId: string): StatutorySource => ({ sourceId: "SRC-PSRA-FAQ", title: "Private Security Regulatory Authority frequently asked questions", authority: "Private Security Regulatory Authority", citation: "Frequently asked questions published by the Private Security Regulatory Authority", evidenceId, verification: "unverified" })
const sourceAct = (evidenceId: string): StatutorySource => ({ sourceId: "SRC-ACT", title: "Private Security Regulation Act, 2016", authority: "Kenya Law", citation: "Private Security Regulation Act, 2016 (Act 13 of 2016), consolidated text published by Kenya Law", evidenceId, verification: "unverified" })

type Stmt = { statementId: string; sectionId: string; statement: string; sourceId: string }
const toStatement = (s: Stmt): StatutoryStatement => ({ ...s, verification: "unverified" })

// Statement sentences. Each is one whole sentence, reused verbatim inside the page paragraph that carries it.
const S = {
  authorityRole: "The Private Security Regulatory Authority regulates, supervises and controls the private security sector in Kenya.",
  actPurpose: "The Private Security Regulation Act, 2016 provides for the regulation of the private security industry in Kenya.",
  mustBeRegistered: "The Private Security Regulatory Authority states that any person or company offering private security services in Kenya must hold registration with the Authority.",
  licencePeriod: "The Authority states that a licence is issued for a limited period and is renewed.",
  verifyByContact: "The Authority states that the status of a company can be confirmed by contacting the Authority with the company name as it appears on its registration certificate together with its registration number.",
  authorityChecks: "The Authority states that it checks its database and then confirms the status of the company.",
  uniforms: "The Authority states that private security providers may not use uniforms that resemble those of the disciplined forces or national security organs.",
  complaints: "The Authority states that complaints about a provider must be submitted in writing to its Director General with supporting documents.",
  guardingInScope: "The Private Security Regulatory Authority states that guarding services fall within the scope of the Private Security Regulation Act.",
  cctvInScope: "The Private Security Regulatory Authority states that alarm and access control installation and CCTV fall within the scope of the Private Security Regulation Act.",
} as const

const sec = (id: string, heading: string, body: readonly string[], evidenceIds: readonly string[]): ContentSection => ({ id, heading, body, evidenceIds, claims: [] })

type Draft = {
  slug: InsightSlug
  code: "HCS" | "VPL" | "CGH" | "CCI"
  sections: readonly ContentSection[]
  sources: readonly StatutorySource[]
  statements: readonly Stmt[]
  links: readonly string[]
  provenance: readonly StatementProvenance[]
}

const prov = (code: string, st: Stmt, source: StatutorySource, evidenceId: string, provision: string): StatementProvenance =>
  source.sourceId === "SRC-ACT"
    ? { statementId: st.statementId, sourceId: source.sourceId, sourceUrl: URL_ACT, sourceTitle: "Private Security Regulation Act, 2016 (Kenya Law)", provision, retrievedOn: RETRIEVED_ON, readAs: "not-readable", status: "UNVERIFIED", evidenceId, note: NOTE_ACT }
    : { statementId: st.statementId, sourceId: source.sourceId, sourceUrl: URL_FAQ, sourceTitle: "Private Security Regulatory Authority: Frequently Asked Questions", provision, retrievedOn: RETRIEVED_ON, readAs: "summary-of-source", status: "UNVERIFIED", evidenceId, note: `${NOTE_SUMMARY} (${code})` }

// ---------------------------------------------------------------------------------------------------- guide 1: how to choose
const HCS_ST: Stmt[] = [{ statementId: "HCS-ST-1", sectionId: "credentials", statement: S.mustBeRegistered, sourceId: "SRC-PSRA-FAQ" }]
const HCS: Draft = {
  slug: "how-to-choose-a-security-company-in-kenya",
  code: "HCS",
  sources: [sourceFaq("INS-HCS-10")],
  statements: HCS_ST,
  links: ["/services/manned-guarding", "/services/cctv-installation", "/insights/how-to-verify-a-security-company-psra-licence", "/insights/how-much-does-it-cost-to-hire-a-security-guard-in-kenya"],
  provenance: [prov("HCS", HCS_ST[0], sourceFaq("INS-HCS-10"), "INS-HCS-10", "Registration section of the FAQ page (who must be registered)")],
  sections: [
    sec("answer", "The short answer", [
      "Choose a security company by confirming its credentials with the sector regulator, describing your site in writing, putting the same questions to every provider and comparing the proposals on scope and supervision as much as price.",
      "This guide follows that order. It starts with what to prepare, then covers the credential check, the questions worth asking and the signs that a proposal needs more work before you sign anything.",
    ], ["INS-HCS-01"]),
    sec("prepare", "Prepare a written description of the site", [
      "Before contacting any provider, write down what the site is, who uses it, when it is busiest and when it is empty, where people and vehicles enter, and what has gone wrong in the past.",
      "A written description lets every provider respond to the same facts, which makes the proposals comparable. Without it, each provider fills the gaps differently and the proposals end up describing different jobs.",
      "Note any rules from your insurer, landlord, estate committee or management that the arrangement must follow, and say who in your organisation can approve changes.",
    ], ["INS-HCS-01"]),
    sec("credentials", "Check the provider's credentials first", [
      `${S.mustBeRegistered} Ask every provider to state in writing the credentials it holds, and to give the details the Authority needs to confirm them.`,
      "Treat a reluctance to share those details as information about the provider. A separate guide in this series explains the checking steps in detail.",
    ], ["INS-HCS-10"]),
    sec("questions", "Questions to ask a security company before you sign", [
      "Put the same questions to each provider and ask for the answers in writing, so you can compare them later without relying on memory or on a sales conversation.",
      "Scope: What exactly will the guards or equipment cover, which hours and posts are included, and what is left out of the written scope?",
      "People: How are guards selected for a post like yours, what preparation do they receive for it, and who checks that the preparation is kept up to date?",
      "Supervision: Who supervises the post, how often is it checked, and how are lapses recorded and corrected?",
      "Reporting: How are incidents recorded, who is told, and in what form will you receive the report?",
      "Cover: What happens when a guard is absent, or when an incident needs more people than the post normally has?",
      "Equipment: Which equipment will be supplied or installed, who owns it, who maintains it and what happens when it fails?",
      "Contract: Who is the contracting party, is any part of the service handled by another company, and how can the agreement be changed or ended?",
      "Insurance: What cover applies if a guard or a piece of equipment is involved in loss or damage, and can the provider show that cover in writing?",
      "Ask for the quotation to list the cost items separately. Also ask which items are excluded and under what conditions a change to the written scope would alter the amount.",
      "Experience: Can the provider arrange a conversation with a client that has a similar site, if that client agrees?",
    ], ["INS-HCS-01"]),
    sec("compare", "Compare proposals on the same basis", [
      "Put the written proposals side by side and compare the scope, the hours covered, the supervision and the reporting before looking at the totals.",
      "Where one proposal is far shorter than the others, ask what has been left out rather than assuming that the work is simpler.",
      "Compare providers on the strength of their answers as much as price. Ask the same follow-up questions of each provider so that none benefits from a different conversation.",
    ], ["INS-HCS-01"]),
    sec("warnings", "Signs that a proposal needs more work", [
      "A proposal that is vague about hours, posts or supervision, that cannot say who the contracting party is, or that avoids written answers to direct questions needs more work before it can be compared.",
      "Be cautious where a provider presses for a signature before visiting the site, or where the scope in the proposal does not match what was discussed.",
    ], ["INS-HCS-01"]),
    sec("assessment", "Ask for a site assessment before you commit", [
      "A site assessment lets a provider see the access points, lighting, boundaries and working patterns before proposing a deployment, which tends to produce a proposal that fits the site better than one written from a description alone.",
      "Send an enquiry that describes the site, the hours and the concern, ask for a site assessment and compare what each provider proposes after the visit. A written quotation should follow the assessment.",
    ], ["INS-HCS-01"]),
    sec("faq-1", "What is the first thing to check when choosing a security company in Kenya?", [
      "Check the provider's credentials with the sector regulator before comparing proposals. A provider that cannot supply the details needed for that check is not yet ready to be compared with others.",
    ], ["INS-HCS-01"]),
    sec("faq-2", "What questions should I ask a security company before hiring one?", [
      "Ask about scope and hours, how guards are selected and supervised, how incidents are reported, how the contract can change and how the quotation is structured. The questions section of this guide lists them in full.",
    ], ["INS-HCS-01"]),
    sec("faq-3", "Is it wise to choose a security company on price alone?", [
      "Choosing on price alone can leave gaps in scope, supervision or reporting that only become visible after something goes wrong. Compare scope and supervision before the quotation.",
    ], ["INS-HCS-01"]),
    sec("faq-4", "How does a site assessment help when choosing a provider?", [
      "It lets each provider see the real access points, boundaries and working patterns, so the proposals describe the same site and can be compared fairly.",
    ], ["INS-HCS-01"]),
  ],
}

// ---------------------------------------------------------------------------------------------------- guide 2: how to verify
const VPL_ST: Stmt[] = [
  { statementId: "VPL-ST-1", sectionId: "why", statement: S.actPurpose, sourceId: "SRC-ACT" },
  { statementId: "VPL-ST-2", sectionId: "why", statement: S.authorityRole, sourceId: "SRC-PSRA-FAQ" },
  { statementId: "VPL-ST-3", sectionId: "why", statement: S.mustBeRegistered, sourceId: "SRC-PSRA-FAQ" },
  { statementId: "VPL-ST-4", sectionId: "why", statement: S.licencePeriod, sourceId: "SRC-PSRA-FAQ" },
  { statementId: "VPL-ST-5", sectionId: "confirm", statement: S.verifyByContact, sourceId: "SRC-PSRA-FAQ" },
  { statementId: "VPL-ST-6", sectionId: "confirm", statement: S.authorityChecks, sourceId: "SRC-PSRA-FAQ" },
  { statementId: "VPL-ST-7", sectionId: "people", statement: S.uniforms, sourceId: "SRC-PSRA-FAQ" },
  { statementId: "VPL-ST-8", sectionId: "mismatch", statement: S.complaints, sourceId: "SRC-PSRA-FAQ" },
]
const vplSource = (id: string) => (id === "SRC-ACT" ? sourceAct("INS-VPL-10") : sourceFaq("INS-VPL-11"))
const VPL: Draft = {
  slug: "how-to-verify-a-security-company-psra-licence",
  code: "VPL",
  sources: [sourceAct("INS-VPL-10"), sourceFaq("INS-VPL-11")],
  statements: VPL_ST,
  links: ["/insights/how-to-choose-a-security-company-in-kenya", "/services/manned-guarding", "/services/cctv-installation"],
  provenance: [
    prov("VPL", VPL_ST[0], vplSource("SRC-ACT"), "INS-VPL-10", "Long title of the Act (read only on a secondary index; the Kenya Law text was not readable)"),
    prov("VPL", VPL_ST[1], vplSource("SRC-PSRA-FAQ"), "INS-VPL-11", "Opening overview of the FAQ page (role of the Authority)"),
    prov("VPL", VPL_ST[2], vplSource("SRC-PSRA-FAQ"), "INS-VPL-11", "Registration section of the FAQ page (who must be registered); the Act heading Mandatory registration was seen only on a secondary index"),
    prov("VPL", VPL_ST[3], vplSource("SRC-PSRA-FAQ"), "INS-VPL-11", "Licence validity and renewal answer on the FAQ page"),
    prov("VPL", VPL_ST[4], vplSource("SRC-PSRA-FAQ"), "INS-VPL-11", "Answer on how registration status can be verified (FAQ page)"),
    prov("VPL", VPL_ST[5], vplSource("SRC-PSRA-FAQ"), "INS-VPL-11", "Answer on how registration status can be verified (FAQ page)"),
    prov("VPL", VPL_ST[6], vplSource("SRC-PSRA-FAQ"), "INS-VPL-11", "Uniform restriction answer on the FAQ page"),
    prov("VPL", VPL_ST[7], vplSource("SRC-PSRA-FAQ"), "INS-VPL-11", "Complaints answer on the FAQ page"),
  ],
  sections: [
    sec("answer", "The short answer", [
      "To verify a security company, obtain its credential details in writing and confirm them with the sector regulator yourself, using contact details you found independently rather than details printed in the provider's own documents.",
      "A copy of a certificate shows what the provider chooses to share, while a confirmation from the regulator shows the current position. The sections below explain what to ask for, how to confirm it and what to do when something does not match.",
    ], ["INS-VPL-01"]),
    sec("why", "What the PSRA licence and registration mean for a buyer", [
      `${S.actPurpose} ${S.authorityRole}`,
      `${S.mustBeRegistered} ${S.licencePeriod}`,
      "For a buyer this means that the status of a provider is something you can ask about and check, and that it can change over time. It is worth confirming before you sign and again whenever the contract is renewed.",
    ], ["INS-VPL-10", "INS-VPL-11"]),
    sec("ask", "What to ask the provider for", [
      "Ask the provider to give in writing its full company name as it appears on its certificate, the number printed on that certificate, the services the certificate covers and the date until which it remains valid.",
      "Ask for the same details for every provider you are comparing, and keep the answers with your procurement records so that the checks can be repeated later by someone else in your organisation.",
    ], ["INS-VPL-01"]),
    sec("confirm", "Confirm the details with the Authority", [
      `${S.verifyByContact} ${S.authorityChecks}`,
      "Use contact details taken from the Authority's own published channels, not from the provider's documents. Keep the reply with your records, and ask the provider to explain any difference between what it told you and what the Authority confirms.",
    ], ["INS-VPL-11"]),
    sec("people", "Check the people and the uniform on site", [
      `${S.uniforms} A uniform alone therefore tells you nothing about the status of a company.`,
      "Ask the guards or their supervisor for the name of the company they work for and compare it with the details you have already confirmed. For an installation visit, ask the installer to introduce the company in the same way.",
    ], ["INS-VPL-11"]),
    sec("mismatch", "When the details do not match", [
      "If the details do not match, pause the process and ask the provider to explain in writing. Do not sign until the difference has been resolved to your satisfaction, and keep copies of the correspondence.",
      `${S.complaints} Check the Authority's current process before you write, because the steps can change.`,
    ], ["INS-VPL-11"]),
    sec("assessment", "Move to a site assessment once the credentials are confirmed", [
      "Once the credential details are confirmed, the next step is a site assessment, so that the provider sees the real access points, boundaries and working patterns before proposing a deployment.",
      "Send an enquiry that describes the site and the concern, ask for a site assessment, and keep the confirmation you received from the Authority with the proposal you are comparing.",
    ], ["INS-VPL-01"]),
    sec("faq-1", "How do I check a security company in Kenya?", [
      "Ask for the credential details in writing and confirm them with the sector regulator using contact details you found yourself. Do not rely on a copy of a certificate alone.",
    ], ["INS-VPL-01"]),
    sec("faq-2", "Can a provider show a certificate and still need checking?", [
      "Yes. A copy shows what the provider chooses to share, while a confirmation from the regulator shows the current position, so the two answer different questions.",
    ], ["INS-VPL-01"]),
    sec("faq-3", "What should I do if a company's details cannot be confirmed?", [
      "Pause the process, ask the provider to explain in writing and do not sign until the position is clear. You can also ask the sector regulator how to raise a concern about a provider.",
    ], ["INS-VPL-01"]),
    sec("faq-4", "Does a guard's uniform show that a company has been verified?", [
      "No. A uniform says nothing about a company's status, so confirm the company's details directly with the sector regulator instead.",
    ], ["INS-VPL-01"]),
  ],
}

// ---------------------------------------------------------------------------------------------------- guide 3: guard cost drivers
const CGH_ST: Stmt[] = [{ statementId: "CGH-ST-1", sectionId: "regulated", statement: S.guardingInScope, sourceId: "SRC-PSRA-FAQ" }]
const CGH: Draft = {
  slug: "how-much-does-it-cost-to-hire-a-security-guard-in-kenya",
  code: "CGH",
  sources: [sourceFaq("INS-CGH-10")],
  statements: CGH_ST,
  links: ["/services/manned-guarding", "/insights/how-to-choose-a-security-company-in-kenya", "/insights/how-to-verify-a-security-company-psra-licence"],
  provenance: [prov("CGH", CGH_ST[0], sourceFaq("INS-CGH-10"), "INS-CGH-10", "Overview of covered services on the FAQ page")],
  sections: [
    sec("answer", "The short answer", [
      "The cost of hiring a security guard in Kenya depends on the number of posts, the hours each post is covered and the supervision the site needs.",
      "No fair figure can be given without knowing the site. This guide explains the cost drivers and how to compare quotations on a like-for-like basis.",
    ], ["INS-CGH-01"]),
    sec("hours", "Hours and cover pattern", [
      "The hours a post must be covered are a major cost driver. A post covered only at night, only at weekends or across the full day needs different numbers of people, because guards cannot work without breaks, leave or time to rest.",
      "The pattern of cover therefore affects the budget. Ask the provider to explain which pattern its proposal assumes for each post and what happens when the pattern changes.",
    ], ["INS-CGH-01"]),
    sec("posts", "Number of posts and people", [
      "The number of simultaneous posts affects the budget. Relief arrangements for breaks, leave and sickness mean that a post usually needs more people than the number on duty at any moment, and a provider should be able to explain how it plans for that.",
    ], ["INS-CGH-01"]),
    sec("site", "The site and the risk", [
      "The risk profile of the site shapes the budget. A site with several entrances, poor lighting, public access or a history of incidents needs more attention than a small, quiet site with a single gate, and the proposal should say how the arrangement reflects that.",
      "Specific duties such as access control, key handling, visitor logging or patrol rounds can change the scope of the work. Each added duty is a budget factor.",
    ], ["INS-CGH-01"]),
    sec("supervision", "Supervision, equipment and contract terms", [
      "Supervision, vehicles, radios, uniforms and patrol tools are cost drivers that a quotation may list separately or include within the guard arrangement.",
      "Contract length, notice terms, how changes are handled and when invoices are issued are cost drivers that affect the total commitment.",
    ], ["INS-CGH-01"]),
    sec("regulated", "Credentials behind the service", [
      `${S.guardingInScope} Ask each provider to confirm in writing which of its credentials cover the service being proposed.`,
      "A quotation that omits the credentials is incomplete. The guide on verifying a provider explains how to confirm them.",
    ], ["INS-CGH-10"]),
    sec("structure", "How a quotation is usually structured", [
      "A written quotation normally separates labour, supervision, equipment, uniforms and transport from any set-up items that occur only once.",
      "Ask the provider to show how the quotation treats overtime, public holidays, replacement of absent guards and contract changes.",
      "Ask whether the quotation shows taxes and employment-related items separately. Ask how the proposal accounts for the pay and benefits of the guards on the post.",
    ], ["INS-CGH-01"]),
    sec("compare", "What to compare and what to ask", [
      "Compare the scope, the hours and the supervision in the quotation that each provider supplies before looking at the totals.",
      "Give every provider the same written description of posts, hours and duties. A quotation that is far below the others needs an explanation of what has been left out.",
      "Ask which parts of the guard arrangement are fixed for the contract period and which can change. Ask how changes to hours or posts during the contract would be charged.",
      "Ask what happens when a guard is absent, such as who arranges the replacement and what the replacement is expected to know about the site. Ask whether equipment is supplied by the provider, hired from a third party or provided by you.",
    ], ["INS-CGH-01"]),
    sec("assessment", "From cost drivers to a proposal for your site", [
      "The practical way to move from cost drivers to a proposal for your site is a site assessment, after which a written quotation can be prepared.",
      "Send an enquiry that describes the site, the hours you need covered and the duties you expect, and ask for a site assessment before any commitment is made.",
    ], ["INS-CGH-01"]),
    sec("faq-1", "What are the cost drivers for hiring a security guard?", [
      "The main cost drivers are the hours each post is covered, the number of posts, the supervision the site needs, the duties of the guards, the equipment supplied and the terms of the contract.",
    ], ["INS-CGH-01"]),
    sec("faq-2", "Does a written quotation show everything that matters?", [
      "Only if it lists the scope, the hours, the supervision, the equipment and the exclusions. Ask the provider to explain anything that is missing before you compare totals.",
    ], ["INS-CGH-01"]),
    sec("faq-3", "Why is a site assessment needed before a quotation?", [
      "The cost drivers depend on the site, the hours and the supervision. A provider needs to understand them before preparing the quotation.",
    ], ["INS-CGH-01"]),
    sec("faq-4", "Should a guard arrangement be chosen on price alone?", [
      "No. Choosing on price alone can leave gaps in scope, supervision or reporting that only appear after an incident.",
    ], ["INS-CGH-01"]),
  ],
}

// ---------------------------------------------------------------------------------------------------- guide 4: CCTV cost drivers
const CCI_ST: Stmt[] = [{ statementId: "CCI-ST-1", sectionId: "regulated", statement: S.cctvInScope, sourceId: "SRC-PSRA-FAQ" }]
const CCI: Draft = {
  slug: "how-much-does-cctv-installation-cost-in-kenya",
  code: "CCI",
  sources: [sourceFaq("INS-CCI-10")],
  statements: CCI_ST,
  links: ["/services/cctv-installation", "/insights/how-to-choose-a-security-company-in-kenya", "/insights/how-to-verify-a-security-company-psra-licence"],
  provenance: [prov("CCI", CCI_ST[0], sourceFaq("INS-CCI-10"), "INS-CCI-10", "Overview of covered services on the FAQ page")],
  sections: [
    sec("answer", "The short answer", [
      "The cost of a CCTV installation depends on the number and type of cameras, the area to be covered, the recording and storage design and the work needed to install it.",
      "No fair figure can be given without a site assessment. This guide explains the cost drivers and how a quotation is structured.",
    ], ["INS-CCI-01"]),
    sec("cameras", "Cameras and what they must capture", [
      "Camera type, lens, resolution and low-light performance are cost drivers that vary with what each camera must capture.",
      "A camera that must identify a face at an entrance has a different specification from one that only shows general activity in a yard, so the purpose of each camera should be written down before any design is proposed.",
    ], ["INS-CCI-01"]),
    sec("area", "Area, layout and installation work", [
      "The area and layout shape the budget. Cable runs, ceiling or wall construction, mounting height, poles and power points all affect the amount of installation work, which is why two buildings of the same size can need different designs.",
      "Whether existing cabling or cameras can be reused affects the cost of installation.",
    ], ["INS-CCI-01"]),
    sec("recording", "Recording, storage and monitoring", [
      "How long footage must be kept, how many cameras record at the same time and whether footage is stored on site or remotely are cost drivers.",
      "Whether anyone watches the footage live, reviews it after an incident or only stores it also affects the budget.",
      "Ask how access to recorded footage is controlled and who can export it.",
    ], ["INS-CCI-01"]),
    sec("support", "Power, network and support", [
      "Network equipment, power backup, surge protection and supplementary lighting are budget factors for many sites.",
      "Support terms, maintenance visits, remote support and the handling of faults are cost drivers that continue after installation.",
    ], ["INS-CCI-01"]),
    sec("regulated", "Credentials behind the installer", [
      `${S.cctvInScope} Ask the installer to state in writing which credentials it holds for installation work.`,
      "Confirm those details as described in the guide on verifying a provider. Keep the confirmation with the quotation you are comparing.",
    ], ["INS-CCI-10"]),
    sec("structure", "How a quotation is usually structured", [
      "A written quotation normally separates equipment, installation labour, cabling and materials, recording and storage, commissioning, training and any support period.",
      "Ask whether the quotation names the make and model of each item or only a general description.",
      "Ask the provider to show how the quotation treats additional cameras, changes to the layout and faults found after handover.",
    ], ["INS-CCI-01"]),
    sec("compare", "What to compare and what to ask an installer", [
      "Compare the quotation that each installer supplies on camera types, recording design, support terms and exclusions before comparing totals.",
      "Ask who will carry out the installation and whether any of the work is subcontracted. Ask what is handed over at the end, such as plans, passwords, manuals and training for your staff.",
      "Ask how faults are reported and who deals with them. Ask what happens to the system and the footage if the contract with the installer ends.",
    ], ["INS-CCI-01"]),
    sec("assessment", "Start with a site assessment", [
      "A site assessment lets an installer walk the site, check where cameras are needed and where cabling can run before proposing a design.",
      "Send an enquiry that describes the site and what the cameras must achieve. Ask for a site assessment and compare the written quotation that each installer supplies.",
    ], ["INS-CCI-01"]),
    sec("faq-1", "What are the cost drivers of CCTV installation?", [
      "The main cost drivers are the number and type of cameras, the area and layout, the recording and storage design, the installation work, the equipment around the cameras and the support terms.",
    ], ["INS-CCI-01"]),
    sec("faq-2", "Should a CCTV system be chosen on price alone?", [
      "No. A system chosen on price alone can leave gaps in coverage, recording or support that only show up when footage is needed.",
    ], ["INS-CCI-01"]),
    sec("faq-3", "Why does a CCTV installer need a site assessment?", [
      "An installer needs to see the building to decide where cameras can go, how cables will run and what each camera must capture.",
    ], ["INS-CCI-01"]),
    sec("faq-4", "What should be handed over when the installation is finished?", [
      "Ask for the plans, the make and model of each item, the passwords and access arrangements, the manuals and training for your staff, in writing.",
    ], ["INS-CCI-01"]),
  ],
}

// ---------------------------------------------------------------------------------------------------- assembly
const DRAFTS: readonly Draft[] = [HCS, VPL, CGH, CCI]
const record = (d: Draft): InsightPageRecord => {
  const classData: InsightClassData = { classification: "statutory-insight", sources: d.sources, statements: d.statements.map(toStatement), links: d.links }
  return { ...insightPlaceholder(d.slug), sections: d.sections, classData }
}

/** The four insight records. UNPUBLISHED: status "unpublished", no approval, statements UNVERIFIED. */
export const INSIGHT_PAGE_RECORDS: readonly InsightPageRecord[] = deepFreeze(DRAFTS.map(record))

/** Provenance of every statement of law or regulation, per guide. The gate and the tests read it; nothing renders it. */
export const INSIGHT_PROVENANCE: Readonly<Record<InsightSlug, readonly StatementProvenance[]>> = deepFreeze({
  [HCS.slug]: HCS.provenance,
  [VPL.slug]: VPL.provenance,
  [CGH.slug]: CGH.provenance,
  [CCI.slug]: CCI.provenance,
} as Record<InsightSlug, readonly StatementProvenance[]>)

/** Proposed manifest title and description per guide (the manifest entry carries them; the manifest stays empty until approval). */
export const INSIGHT_METADATA_DRAFTS: Readonly<Record<InsightSlug, { title: string; description: string }>> = deepFreeze({
  [HCS.slug]: {
    title: "How to choose a security company in Kenya",
    description: "A practical buyer's guide to choosing a security company in Kenya: confirm credentials, describe the site, ask the right questions and compare proposals on the same basis.",
  },
  [VPL.slug]: {
    title: "How to verify a security company's PSRA licence",
    description: "How to check a security company's PSRA licence and registration status before you hire it: what to ask for, how to confirm it with the Authority and what to do if details do not match.",
  },
  [CGH.slug]: {
    title: "What drives the cost of hiring a security guard in Kenya",
    description: "This guide explains the cost drivers behind hiring a security guard in Kenya. It shows how a quotation is structured and what to compare before you sign.",
  },
  [CCI.slug]: {
    title: "What drives the cost of CCTV installation in Kenya",
    description: "This guide explains the cost drivers behind CCTV installation in Kenya. It shows how a quotation is structured and what to compare before you sign.",
  },
} as Record<InsightSlug, { title: string; description: string }>)

/** Minimum substantive content per guide. Enforced by tests/seo/insight-guides.test.mjs. Not a ranking target: a floor against thin pages. */
export const INSIGHT_MIN_WORDS = 600
export const INSIGHT_MIN_SECTIONS = 9
export const INSIGHT_MIN_FAQ = 3

// ---------------------------------------------------------------------------------------------------- keyword traceability
/**
 * Keyword rows (ids from the workbook registry, text read from it, never copied) that each guide answers. `primary` rows have the
 * guide as their planned page today. `absorbed` rows currently have their own planned page with no route: this lane consolidates
 * their intent into the guide, and the route-architecture override that moves them (KEYWORD_OVERRIDES) is a coordinator decision
 * recorded in docs/seo/insights-r05.md. No row is dropped.
 */
export const INSIGHT_KEYWORD_PLAN: Readonly<Record<InsightSlug, { primary: readonly string[]; absorbed: readonly string[] }>> = deepFreeze({
  "how-to-choose-a-security-company-in-kenya": { primary: ["KW-294"], absorbed: ["KW-311"] },
  "how-to-verify-a-security-company-psra-licence": { primary: ["KW-295"], absorbed: ["KW-296"] },
  "how-much-does-it-cost-to-hire-a-security-guard-in-kenya": { primary: ["KW-293"], absorbed: [] },
  "how-much-does-cctv-installation-cost-in-kenya": { primary: ["KW-299"], absorbed: [] },
} as Record<InsightSlug, { primary: readonly string[]; absorbed: readonly string[] }>)

/** The workbook rows of a guide, resolved from the keyword registry. */
export function insightKeywords(slug: InsightSlug) {
  const ids = [...INSIGHT_KEYWORD_PLAN[slug].primary, ...INSIGHT_KEYWORD_PLAN[slug].absorbed]
  return ids.map((id) => WORKBOOK_KEYWORDS.find((k) => k.id === id)).filter((k): k is NonNullable<typeof k> => !!k)
}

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
