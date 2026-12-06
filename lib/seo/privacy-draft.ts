// UNAPPROVED privacy notice draft, as typed server-only data (Release 05, lane PRIV).
//
// This module holds the text of docs/privacy/privacy-notice-draft.md and the typed status of every input the notice needs. It is
// NOT a page record: the real /privacy record (lib/seo/records/privacy.ts) stays an unpublished placeholder with no prose, so
// nothing here can reach a route, metadata, JSON-LD, the sitemap or a client bundle. Only tests and reviewers read it.
//
// Every input is UNRESOLVED and carries the marker the draft shows for it. An input becomes RESOLVED only when management
// supplies a value AND a ledger evidence id (the entry whose attested `value` equals it); the gate (lib/seo/class-rules.ts)
// re-checks that independently, so flipping a status here never publishes anything. This module is never imported by a client
// module (tests/privacy/privacy-record.test.mjs walks the import graph).
import { PRIVACY_REQUIRED_INPUTS } from "@/lib/seo/publication-requirements"
import { noticeTextDigest } from "@/lib/seo/class-rules"
import { deepFreeze } from "@/lib/seo/freeze"
import type { PageRecord, PrivacyPageRecord } from "@/lib/seo/page-models"
import type { GateDeps } from "@/lib/seo/publication-gate"
import { evaluatePublication } from "@/lib/seo/publication-gate"

export const PRIVACY_DRAFT_STATE = "DRAFT_UNAPPROVED" as const

export type DraftSection = { id: string; heading: string; body: readonly string[] }

type InputBase = { inputId: string; evidenceId: string; label: string; draftRef: string; owner: string }
export type UnresolvedInput = InputBase & { status: "UNRESOLVED"; marker: string }
/** A resolved input must carry the value and the evidence id that attests it. */
export type ResolvedInput = InputBase & { status: "RESOLVED"; value: string; evidenceId: string }
export type DraftInput = UnresolvedInput | ResolvedInput

const MARKERS: Record<string, { marker: string; owner: string }> = {
  "controller-identity": { marker: "[[VERIFY: registered legal name of the data controller, registration number and postal address; questionnaire A01 and A09]]", owner: "Management / legal" },
  "odpc-registration": { marker: "[[VERIFY: whether the company is registered with the Office of the Data Protection Commissioner (Kenya), and the registration number if so]]", owner: "Legal" },
  "privacy-contact": { marker: "[[VERIFY: privacy contact and whether a data protection officer is appointed]]", owner: "Management" },
  "mailbox-provider": { marker: "[[VERIFY: recipient mailbox and the provider that hosts it]]", owner: "Management / IT" },
  "mailbox-access-and-retention": { marker: "[[VERIFY: how long the enquiry email is kept in the company mailbox, who can read it, and when it is deleted]]", owner: "Management / IT" },
  "legal-basis": { marker: "[[VERIFY: the legal basis under the Data Protection Act, 2019 that legal counsel approves for this processing]]", owner: "Legal" },
  "abuse-window-values": { marker: "[[VERIFY: the rate-limit window values configured in production]]", owner: "IT" },
  "hosting-log-retention": { marker: "[[VERIFY: Vercel log retention for the plan in use]]", owner: "IT" },
  "processor-regions": { marker: "[[VERIFY: region and transfer safeguards for Vercel, Resend, Upstash and the mailbox provider]]", owner: "IT / legal" },
  "processor-terms": { marker: "[[VERIFY: whether data-processing terms are in place with each provider]]", owner: "Legal" },
  "marketing-practice": { marker: "[[VERIFY: whether enquiry details are ever used for marketing]]", owner: "Management" },
  "data-subject-rights": { marker: "[[VERIFY: data subject rights under the Data Protection Act, 2019, how to exercise them and the right to complain to the regulator]]", owner: "Legal" },
  "effective-date-version": { marker: "[[VERIFY: effective date and version, set at approval]]", owner: "Management" },
  "cookies-analytics-state": { marker: "[[VERIFY: cookies, analytics and consent state at the effective date; a consent banner does not exist yet]]", owner: "Management / legal" },
}

/** One entry per input the gate requires (PRIVACY_REQUIRED_INPUTS), all UNRESOLVED. */
export const PRIVACY_DRAFT_INPUTS: readonly DraftInput[] = deepFreeze(
  PRIVACY_REQUIRED_INPUTS.map((spec): DraftInput => {
    const m = MARKERS[spec.id]
    return { status: "UNRESOLVED", inputId: spec.id, evidenceId: spec.evidenceId, label: spec.label, draftRef: spec.draftRef, owner: m?.owner ?? "Management", marker: m?.marker ?? `[[VERIFY: ${spec.label}]]` }
  }),
)

/** Approvals the notice also needs, none given. PRV-01 names the authorised approver, PRV-02 attests the digest of the exact text. */
export const PRIVACY_DRAFT_APPROVALS: readonly { evidenceId: string; label: string; status: "UNRESOLVED" | "RESOLVED" }[] = deepFreeze([
  { evidenceId: "PRV-01", label: "Named authorised approver (name and role)", status: "UNRESOLVED" },
  { evidenceId: "PRV-02", label: "Approval record: reference, digest of the exact notice text, version", status: "UNRESOLVED" },
])

// Text of docs/privacy/privacy-notice-draft.md only. Nothing is added or reworded; a tests/privacy case pins it to that file.
export const PRIVACY_DRAFT_SECTIONS: readonly DraftSection[] = deepFreeze([
  {
    id: "who-we-are",
    heading: "Who we are",
    body: [
      'This website is operated by [[VERIFY: registered legal name of the data controller, registration number and postal address; questionnaire A01 and A09]], trading as JOLU SECURITY ("we").',
      "Contact for privacy questions: [[VERIFY: privacy contact, for example info@jolusecurity.com, and whether a data protection officer is appointed]].",
      "[[VERIFY: whether the company is registered with the Office of the Data Protection Commissioner (Kenya), and the registration number if so. Do not state a registration that has not been confirmed.]]",
    ],
  },
  {
    id: "what-we-collect",
    heading: "What we collect when you send an enquiry",
    body: [
      "When you use the enquiry form, you give us: your name, phone number and email address; the service you are interested in, your county and town; the details you write in the message box; optionally, how you heard about us (a choice from a fixed list).",
      "You must tick a box agreeing that we may use these details to respond to your enquiry before the form can be sent.",
    ],
  },
  {
    id: "what-happens",
    heading: "What happens to it",
    body: [
      "Email to our team. Your enquiry is sent as an email to our enquiry inbox [[VERIFY: recipient mailbox and the provider that hosts it]] through Resend, an email delivery service. The email's reply-to address is the email address you gave, so our reply comes straight to you. The email contains the details listed above and a reference number.",
      "We do not store enquiries in a website database. The website keeps no copy of your message after sending it. [[VERIFY: how long the enquiry email is kept in the company mailbox, who can read it, and when it is deleted. The website code sets no retention for the mailbox.]]",
      "Duplicate protection. To avoid sending the same enquiry twice, the website stores a one-way keyed fingerprint of the enquiry (an HMAC, from which the content cannot be read back) and the reference number, for 10 minutes, in Upstash Redis. A short lock entry exists for up to 30 seconds while an enquiry is being sent.",
      "Abuse protection. To prevent spam, the website counts enquiries per sender over a short window (10 minutes by default; the operator can set it between 1 minute and 24 hours). The counter is keyed by a one-way keyed hash of the network address the request came from; the address itself is not stored. Site-wide counters (per hour and per day by default, also configurable) hold numbers only. [[VERIFY: the window values configured in production.]] All counters expire automatically.",
      "Service logs. The hosting platform records operational log lines for each enquiry attempt: the outcome (for example accepted, rejected, rate-limited), the reference number and, for accepted enquiries, the \"how did you hear about us\" answer. Names, phone numbers, email addresses and messages are not written to these logs. [[VERIFY: Vercel log retention for the plan in use.]]",
      "Hidden spam field. The form contains a hidden field that people do not see. If it is filled in, the request is discarded.",
    ],
  },
  {
    id: "service-providers",
    heading: "Service providers",
    body: [
      "Vercel: hosts the website and runs the enquiry handler; request data in transit and operational logs. Location: [[VERIFY: region and transfer safeguards]].",
      "Resend: sends the enquiry email to our inbox; the enquiry content. Location: [[VERIFY: region and transfer safeguards]].",
      "Upstash (Redis): duplicate protection and rate limits; keyed fingerprints, reference numbers and counters (no readable enquiry content). Location: [[VERIFY: database region]].",
      "[[VERIFY: mailbox provider]]: stores the enquiry email we receive; the enquiry content. Location: [[VERIFY]].",
      "[[VERIFY: whether data-processing terms are in place with each provider. Do not state that agreements exist until confirmed.]]",
    ],
  },
  {
    id: "why-we-use",
    heading: "Why we use your information",
    body: [
      "To respond to your enquiry, arrange a site assessment if you ask for one, and prepare a written proposal. [[VERIFY: the legal basis under the Data Protection Act, 2019 that legal counsel approves for this processing.]] We do not use enquiry details for marketing unless you separately agree. [[VERIFY: confirm this matches company practice.]]",
    ],
  },
  {
    id: "cookies-analytics",
    heading: "Cookies and analytics",
    body: [
      "Today: the website sets no cookies of its own and uses no browser storage for tracking. No analytics or advertising script is installed.",
      "Planned (not active): the site contains analytics code that is switched off. It can only run after a Google Analytics measurement ID is configured AND you have given consent through a consent banner that does not exist yet. If it is ever switched on, it would record page paths, which service an enquiry concerns, the \"how did you hear about us\" answer and which kind of contact link was clicked. It is designed never to send names, phone numbers, email addresses or message text. This section must be rewritten and approved before analytics is activated.",
    ],
  },
  {
    id: "your-rights",
    heading: "Your rights",
    body: ["[[VERIFY: legal counsel to state the data subject rights under the Data Protection Act, 2019 and how to exercise them, including the right to complain to the Office of the Data Protection Commissioner.]]"],
  },
  {
    id: "security",
    heading: "Security",
    body: ["The enquiry handler validates every field on the server, limits request size and rate, refuses cross-origin submissions and fails closed if its protection services are unavailable. Data in transit uses HTTPS."],
  },
  { id: "changes", heading: "Changes", body: ["[[VERIFY: effective date and version, set at approval.]]"] },
])

/** Digest of the exact draft text, computed with the gate's own function. A reviewer attests THIS kind of value in PRV-02 for the final text. */
export function privacyDraftDigest(): string {
  return noticeTextDigest(PRIVACY_DRAFT_SECTIONS)
}

/** A candidate record carrying the draft, built only so the gate can judge it. It claims "approved" with NO approval, so the gate must refuse it. */
export function privacyDraftCandidate(): PrivacyPageRecord {
  return {
    kind: "privacy",
    slug: "privacy",
    publicPath: "/privacy",
    plannedPath: "/privacy/",
    status: "approved",
    evidenceRefs: [],
    sections: PRIVACY_DRAFT_SECTIONS.map((s) => ({ id: s.id, heading: s.heading, body: [...s.body], evidenceIds: [], claims: [] })),
    approval: null,
    // Empty class data (no input resolved) so the class rules run and name every open input, marker and approval.
    classData: { classification: "privacy-notice", inputs: [], noticeVersion: "", effectiveOn: "", approverRole: "" },
  } as unknown as PrivacyPageRecord
}

/** Why the draft cannot be published: input and approval status first, then the gate's own refusals. Never empty while the draft stands. */
export function privacyDraftBlockers(deps?: GateDeps): readonly string[] {
  const out: string[] = []
  for (const i of PRIVACY_DRAFT_INPUTS) if (i.status !== "RESOLVED") out.push(`input ${i.inputId} (${i.evidenceId}) is unresolved`)
  for (const a of PRIVACY_DRAFT_APPROVALS) if (a.status !== "RESOLVED") out.push(`${a.evidenceId} is unresolved: ${a.label}`)
  const markers = PRIVACY_DRAFT_SECTIONS.flatMap((s) => s.body).join("\n").match(/\[\[VERIFY/g) ?? []
  if (markers.length > 0) out.push(`${markers.length} unresolved-input marker(s) remain in the text`)
  out.push(...(deps ? evaluatePublication(privacyDraftCandidate() as PageRecord, deps) : evaluatePublication(privacyDraftCandidate() as PageRecord)).reasons)
  return out
}

/** Always false while any blocker stands. */
export function isPrivacyDraftPublishable(deps?: GateDeps): boolean {
  return privacyDraftBlockers(deps).length === 0
}
