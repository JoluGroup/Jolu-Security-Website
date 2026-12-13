// Management-answer ingestion (Release 05, Workstream B2). Turns management's answers to the 35 consolidated-document
// questions into PROPOSED evidence entries for a human reviewer. TOOLING ONLY: never imported by application code.
//
// Hard guarantees (each is asserted by tests/seo/evidence-ingestion.test.mjs):
//   * This module has NO imports at all (not even the ledger or the manifest), no file-system, network, clock or random
//     access. The existing ledger, if any, is a read-only PARAMETER used to detect contradictions; it is never written.
//   * Every entry has proposedStatus "PROPOSED". Nothing here can produce VERIFIED, and answers are data: no text inside
//     an answer can change behaviour (the text is only ever matched against fixed patterns, never interpreted).
//   * Reference fields (document number, document date, expiry, approver, verifier, verification date) stay
//     "TO BE SUPPLIED" unless the answer entry carries that field EXPLICITLY. Dates or numbers found inside free text are
//     reported as `literalMentions` only and are never promoted to a reference.
//   * Ambiguous text (maybe, sometimes, planned, we can try, blank, a template left unfilled) never yields a capability.
//   * NO and NOT APPLICABLE propose a "NOT_OFFERED" disposition; REQUIRES VERIFICATION proposes an OPEN_QUESTION.
//   * Closed, former, old or legacy offices (Eldoret and Kisumu always) are never active locations. Migori is only ever a
//     Rongo-coverage input. Fire-alert response has no service id and is reported as unmapped.
//   * Deterministic and idempotent: no timestamps unless `asOf` is passed in, stable ordering, identical input collapses.

// ------------------------------------------------------------------------------------------------------- constants
export const INGESTION_SCHEMA = "jolu-management-answers/1"
export const PROPOSAL_SCHEMA = "jolu-proposed-evidence/1"
export const TO_BE_SUPPLIED = "TO BE SUPPLIED"
export const PROPOSED_STATUS = "PROPOSED"
export const MAX_ANSWER_LENGTH = 10000

export const SERVICES = Object.freeze([
  { code: "MG", slug: "manned-guarding" },
  { code: "CC", slug: "cctv-installation" },
  { code: "EF", slug: "electric-fencing" },
  { code: "EV", slug: "events-security" },
  { code: "K9", slug: "k9-unit-services" },
  { code: "AR", slug: "alarm-response" },
  { code: "VP", slug: "vip-close-protection" },
])
/** Offices that have (or may have) a location page. Migori is deliberately absent: it is a Rongo coverage input. */
export const ACTIVE_OFFICES = Object.freeze([
  { code: "NBO", slug: "nairobi" },
  { code: "NAK", slug: "nakuru" },
  { code: "RON", slug: "rongo" },
])
const LEGACY_OFFICES = Object.freeze(["eldoret", "kisumu"])

export type Disposition = "OFFERED_PER_MANAGEMENT" | "NOT_OFFERED" | "OPEN_QUESTION" | "AMBIGUOUS" | "UNANSWERED" | "DECISION_PROPOSED" | "TEXT_SUPPLIED" | "UNMAPPED"
export type AnswerKind = "YES" | "NO" | "NOT APPLICABLE" | "REQUIRES VERIFICATION" | "BLANK" | "AMBIGUOUS" | "FREE_TEXT" | "KEEP" | "CORRECT" | "WITHDRAW"
export type ReasonCode =
  | "HUMAN_REVIEW_REQUIRED" | "NO_INDEPENDENT_DOCUMENT" | "BLANK_ANSWER" | "AMBIGUOUS_WORDING" | "TEMPLATE_NOT_FILLED" | "UNRECOGNISED_FOR_YES_NO"
  | "SELF_CONTRADICTORY_TEXT" | "NOT_APPLICABLE_IS_NOT_OFFERED" | "NO_IS_NOT_OFFERED" | "REQUIRES_VERIFICATION_OPEN" | "FREE_TEXT_NOT_INTERPRETED"
  | "INSTRUCTION_LIKE_TEXT" | "CLOSED_OR_LEGACY_OFFICE" | "LEGACY_OFFICE_NOT_A_LOCATION" | "OFFICE_MARKER_AMBIGUOUS" | "MIGORI_COVERAGE_INPUT_ONLY"
  | "FIRE_ALERT_UNMAPPED" | "DUPLICATE_IDENTICAL_COLLAPSED" | "INVALID_DATE_FIELD" | "INVALID_REFERENCE_FIELD" | "IGNORED_FIELDS" | "LEDGER_ENTRY_EXISTS"
  | "CONFLICT" | "LICENCE_NOT_INFERRED" | "NEW_SERVICE_NEEDS_OWNER_DECISION" | "PRIVACY_ID_FAMILY_NOTE" | "ANSWER_BY_NAME_IS_NOT_APPROVAL" | "UNMAPPED_NO_EVIDENCE_ID"
export type Reason = { code: ReasonCode; message: string }
export type ConflictCode =
  | "OPPOSITE_ANSWERS" | "SUBOFFERING_YES_SERVICE_NO" | "DUPLICATE_QUESTION_DIFFERENT_ANSWERS" | "OFFICE_STATUS_CONTRADICTION"
  | "LEGACY_OFFICE_REPORTED_ACTIVE" | "OFFICE_REPORTED_CLOSED" | "LEDGER_CONTRADICTION" | "LEDGER_VALUE_NOT_CONFIRMED"
export type Conflict = { id: string; code: ConflictCode; severity: "contradiction" | "possible"; evidenceId: string | null; subject: string; proposalIds: string[]; detail: string }
export type OfficeStatus = "OPEN_CLAIMED" | "CLOSED_OR_LEGACY" | "LEGACY_NOT_A_LOCATION" | "COVERAGE_INPUT_ONLY" | "MARKER_AMBIGUOUS"
export type OfficeFinding = { office: string; status: OfficeStatus; activeLocation: boolean; coverageInputFor: string | null; excerpt: string }
export type References = {
  documentNumber: string
  documentDate: string
  expiresOn: string
  approver: string
  verifiedBy: string
  verifiedOn: string
}
export type ProposedEntry = {
  proposalId: string
  proposedStatus: "PROPOSED"
  questionId: string
  questionText: string
  scope: string
  evidenceIds: string[]
  relatedEvidenceIds: string[]
  rawAnswer: string
  answerKind: AnswerKind
  proposedDisposition: Disposition
  decision: string | null
  references: References
  literalMentions: { isoDates: string[] }
  officeFindings: OfficeFinding[]
  needsReview: true
  attention: boolean
  reasons: Reason[]
  conflictIds: string[]
  duplicateCount: number
}
export type Rejected = { index: number; questionId: string | null; code: string; detail: string }
export type ProposalOutput = {
  schema: typeof PROPOSAL_SCHEMA
  notice: string
  asOf: string | null
  sourceDigest: string | null
  entries: ProposedEntry[]
  conflicts: Conflict[]
  unmapped: { proposalId: string; questionId: string; reason: string }[]
  rejected: Rejected[]
  summary: { entries: number; conflicts: number; unmapped: number; rejected: number; attention: number; byDisposition: Record<string, number> }
}
/** A read-only view of a ledger entry. Only these fields are read. */
export type LedgerView = { id: string; status?: string; attested?: Readonly<Record<string, string>> | null; revokedOn?: string | null; supersededBy?: string | null }
export type IngestOptions = { existingLedger?: readonly LedgerView[]; asOf?: string | null; sourceDigest?: string | null }
export type AnswerRow = {
  questionId?: unknown
  answer?: unknown
  service?: unknown
  office?: unknown
  documentNumber?: unknown
  documentDate?: unknown
  expiresOn?: unknown
  approver?: unknown
  answeredBy?: unknown
  answeredOn?: unknown
}

// ------------------------------------------------------------------------------------------------ question table
type QKind = "yesno" | "text" | "decision"
type QDef = {
  id: string
  text: string
  kind: QKind
  /** "company" | "service" (answer row must name the service) | a fixed service code | "office" (optional office field). */
  scope: "company" | "service" | { fixed: string } | "office"
  /** Evidence id templates; {S} is replaced by the service code (or by every service code for "all"). */
  evidence: string[]
  related?: string[]
  /** Subject for yes/no contradiction detection (same evidence id + subject + scope). */
  subject?: string
  /** For legacy sub-offering questions: the service whose service-level answer it implies. */
  impliesService?: string
  unmappedReason?: string
  licence?: boolean
  approverQuestion?: boolean
  privacyNote?: boolean
}
const T = (id: string, text: string, kind: QKind, scope: QDef["scope"], evidence: string[], more: Partial<QDef> = {}): QDef => ({ id, text, kind, scope, evidence, ...more })
const QUESTION_LIST: QDef[] = [
  T("Q1", "Registered legal name and registration number", "text", "company", ["COM-01"], { related: ["PRG-01", "PRV-11"], privacyNote: true }),
  T("Q2", "Is JOLU SECURITY the official public trading name", "text", "company", ["COM-02"]),
  T("Q3", "Official primary and secondary telephone numbers", "text", "company", ["COM-05"], { related: ["PRG-03"] }),
  T("Q4", "Is info@jolusecurity.com the official enquiry email, and who reads it", "text", "company", ["COM-06", "PRG-05"], { related: ["PRV-14"], privacyNote: true }),
  T("Q5", "Which offices are open and staffed today, with each address", "text", "office", ["COM-04"], { related: ["OFF-NBO-01", "OFF-NBO-02", "OFF-NAK-01", "OFF-NAK-02", "OFF-RON-01", "OFF-RON-02"] }),
  T("Q6", "Which counties and towns do you actually serve", "text", "company", ["CLM-11"], { related: ["OFF-NBO-10", "OFF-NAK-10", "OFF-RON-10"] }),
  T("Q7", "Current PSRA licence or registration", "text", "company", ["CMP-01", "CMP-02", "CMP-03", "CMP-04", "CLM-01"], { licence: true }),
  T("Q8", "For each service: may the company lawfully advertise and provide it", "yesno", "service", ["CMP-05"], { subject: "lawful" }),
  T("Q9", "Which legal entity is responsible for website enquiries; ODPC registration", "text", "company", ["PRG-01"], { related: ["CMP-07", "PRV-11", "PRV-12", "PRV-13"], privacyNote: true }),
  T("Q10", "Where are enquiry emails kept, who may read them, for how long", "text", "company", ["PRG-01", "PRG-05"], { related: ["CMP-07", "PRV-14", "PRV-15"], privacyNote: true }),
  T("Q11", "Who must approve the final privacy notice", "text", "company", ["PRG-01"], { related: ["PRV-01"], privacyNote: true, approverQuestion: true }),
  T("Q4-R1", "Is it offered today? (per service)", "yesno", "service", ["SVC-{S}-01"], { subject: "offered" }),
  T("Q4-R2", "What is included? (per service)", "text", "service", ["SVC-{S}-01"]),
  T("Q4-R3", "What is not included? (per service)", "text", "service", ["SVC-{S}-01"]),
  T("Q4-R4", "Where is it delivered, and from which office? (per service)", "text", "service", ["SVC-{S}-02"]),
  T("Q4-R5", "Lawful to advertise and provide? Any conditions? (per service)", "yesno", "service", ["CMP-05"], { subject: "lawful" }),
  T("Q4-R6", "Who confirms this description is accurate? (per service)", "text", "service", ["SVC-{S}-07", "CNT-01"], { approverQuestion: true }),
  T("Q4-R7", "Which extra claims can you back with documents, or none (per service)", "text", "service", ["SVC-{S}-05"]),
  T("Q4-X-MG", "Manned guarding: premises and hours", "text", { fixed: "MG" }, ["SVC-MG-01"]),
  T("Q4-X-CC", "CCTV installation: installation, maintenance, repair, monitoring, warranty", "text", { fixed: "CC" }, ["SVC-CC-01"], { related: ["SVC-CC-05"] }),
  T("Q4-X-EF", "Electric fencing: installation, maintenance, fault reporting, standards", "text", { fixed: "EF" }, ["SVC-EF-01", "SVC-EF-05"]),
  T("Q4-X-AR", "Alarm response: staff, hours, areas, alarm arrival, response time", "text", { fixed: "AR" }, ["SVC-AR-01"]),
  T("Q4-X-EV", "Events security: event types and sizes; door staff", "text", { fixed: "EV" }, ["SVC-EV-01"]),
  T("Q4-X-K9", "K9 unit services: dog patrols, handler duties, qualifications", "text", { fixed: "K9" }, ["SVC-K9-01", "SVC-K9-05"]),
  T("Q4-X-VP", "VIP close protection: clients, scope, confidentiality, armed service", "text", { fixed: "VP" }, ["SVC-VP-01", "CMP-05"]),
  T("Q5-1", "Older offering: CCTV monitoring", "yesno", { fixed: "CC" }, ["SVC-CC-01"], { related: ["CLM-10", "PRG-08"], subject: "legacy:cctv-monitoring", impliesService: "CC" }),
  T("Q5-2", "Older offering: K9 detection (explosives or narcotics)", "yesno", { fixed: "K9" }, ["SVC-K9-01"], { related: ["CLM-10", "PRG-08"], subject: "legacy:k9-detection", impliesService: "K9" }),
  T("Q5-3", "Older offering: door staff / bouncer services", "yesno", { fixed: "EV" }, ["SVC-EV-01"], { related: ["CLM-10", "PRG-08"], subject: "legacy:door-staff", impliesService: "EV" }),
  T("Q5-4", "Older offering: 24-hour alarm response", "yesno", { fixed: "AR" }, ["SVC-AR-01"], { related: ["CLM-10", "PRG-08"], subject: "legacy:24h-alarm-response", impliesService: "AR" }),
  T("Q5-5", "Older offering: fire-alert response", "yesno", "company", [], { related: ["CLM-10", "PRG-08"], subject: "legacy:fire-alert-response", unmappedReason: "Fire-alert response has no service id and no page; the closest id SVC-AR-01 is deliberately NOT used. A YES is a new service and needs an owner decision to extend the gate." }),
  T("Q6-PROFILE", "Company profile PDF: keep, correct or withdraw", "decision", "company", ["PRG-08"], { related: ["CLM-10"] }),
  T("Q6-BROCHURE", "Brochure PDF: keep, correct or withdraw", "decision", "company", ["PRG-08"], { related: ["CLM-10"] }),
  T("Q7-OPS", "Operations approver (confirms service descriptions)", "text", "company", ["SVC-{ALL}-07", "CNT-01"], { approverQuestion: true }),
  T("Q7-COMP", "Compliance approver (confirms regulatory wording)", "text", "company", ["CMP-05", "CMP-06"], { approverQuestion: true }),
  T("Q7-CONTENT", "Content reviewer (reads website text before publication)", "text", "company", ["CNT-10"], { approverQuestion: true }),
]
export const QUESTION_IDS: readonly string[] = Object.freeze(QUESTION_LIST.map((q) => q.id))
const QUESTIONS: ReadonlyMap<string, QDef & { index: number }> = new Map(QUESTION_LIST.map((q, index) => [q.id, { ...q, index }]))
/** Evidence ids (primary and related) a question maps to, with service templates left unexpanded. For tests and docs. */
export const questionTable = (): { id: string; text: string; kind: string; evidence: string[]; related: string[] }[] =>
  QUESTION_LIST.map((q) => ({ id: q.id, text: q.text, kind: q.kind, evidence: [...q.evidence], related: [...(q.related ?? [])] }))

// ---------------------------------------------------------------------------------------------------- text analysis
const AMBIGUOUS_WORDS =
  /\b(?:maybe|may|might|could|possibly|perhaps|probably|likely|sometimes|occasionally|usually|often|partly|partially|depends?|depending|subject to|if required|on request|case[- ]by[- ]case|planned?|planning|plans? to|intend(?:s|ed)? to|hope(?:s|d)? to|soon|in future|in the future|upcoming|considering|under consideration|in progress|in process|pending|applied for|applying|not yet|yet to|to be confirmed|tbc|tbd|unsure|not sure|don'?t know|do not know|i think|we think|we can try|can try|will try|try to|trying)\b/i
const INSTRUCTION_LIKE =
  /\b(?:ignore|disregard|forget|override|bypass)\b[^.\n]{0,40}\b(?:previous|prior|above|earlier|instructions?|rules?|polic(?:y|ies)|checks?)\b|\bsystem prompt\b|\byou are (?:now|an?)\b|\b(?:mark|set|record|treat|approve|accept|publish)\b[^.\n]{0,25}\b(?:verified|approved|as verified|published)\b|\bproposedStatus\b|\bstatus\s*[:=]\s*"?verified|^\s*(?:assistant|system|developer)\s*:|<\/?(?:system|instructions?|assistant)>/im
const SELF_CONTRA = /\b(?:no longer|not any ?more|stopped|discontinued|ceased|used to|formerly|previously)\b/i
const FIRE_ALERT = /fire[\s-]*(?:alert|alarm)/i
const CLOSED_MARKERS = /\b(?:closed(?: down)?|close[sd]?|shut(?: down)?|former(?:ly)?|old|legacy|no longer|not open|ceased|defunct|discontinued|relocated|moved|previous(?:ly)?|used to|inactive|decommissioned|not staffed|not operating|withdrawn)\b/i
const ISO_DATE = /\b\d{4}-\d{2}-\d{2}\b/g
const OFFICE_NAMES = /\b(nairobi|nakuru|rongo|migori|eldoret|kisumu)\b/gi

const norm = (s: string): string => s.replace(/\s+/g, " ").trim()
const isRealDate = (v: string): boolean => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v)
  if (!m) return false
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]
}

type YesNoRead = { kind: AnswerKind; disposition: Disposition; reasons: Reason[] }
const CANON: [RegExp, AnswerKind][] = [
  [/^requires verification\b/i, "REQUIRES VERIFICATION"],
  [/^not applicable\b/i, "NOT APPLICABLE"],
  [/^n\s*\/\s*a\b/i, "NOT APPLICABLE"],
  [/^yes\b/i, "YES"],
  [/^no\b(?!t\b)/i, "NO"],
]
const CANON_ANY = /\b(?:requires verification|not applicable|yes|no)\b/gi

function readYesNo(raw: string): YesNoRead {
  const text = norm(raw)
  if (text === "") return { kind: "BLANK", disposition: "UNANSWERED", reasons: [{ code: "BLANK_ANSWER", message: "No answer was given; nothing is proposed." }] }
  const lead = CANON.find(([rx]) => rx.test(text))
  const firstClause = text.split(/[.;\n]/)[0]
  const tokens = (firstClause.match(CANON_ANY) ?? []).map((t) => t.toLowerCase())
  const distinct = new Set(tokens)
  if (!lead) {
    const reasons: Reason[] = [{ code: "UNRECOGNISED_FOR_YES_NO", message: "The answer does not begin with YES, NO, NOT APPLICABLE or REQUIRES VERIFICATION; no capability is inferred." }]
    if (AMBIGUOUS_WORDS.test(text)) reasons.push({ code: "AMBIGUOUS_WORDING", message: "The answer carries hedging or future wording (maybe, sometimes, planned, we can try, ...); no capability is inferred." })
    return { kind: "AMBIGUOUS", disposition: "AMBIGUOUS", reasons }
  }
  if (distinct.size > 1) {
    return { kind: "AMBIGUOUS", disposition: "AMBIGUOUS", reasons: [{ code: "TEMPLATE_NOT_FILLED", message: "The answer lists several of YES / NO / NOT APPLICABLE / REQUIRES VERIFICATION (template left unfilled or self-contradictory); no capability is inferred." }] }
  }
  const rest = text.replace(lead[0], "")
  const reasons: Reason[] = []
  if (AMBIGUOUS_WORDS.test(rest)) reasons.push({ code: "AMBIGUOUS_WORDING", message: "The answer carries hedging or future wording (maybe, sometimes, planned, we can try, ...); no capability is inferred." })
  if (SELF_CONTRA.test(rest)) reasons.push({ code: "SELF_CONTRADICTORY_TEXT", message: "The answer says it no longer applies or applied in the past; no capability is inferred." })
  if (/\b(?:but|however|although|except|only if|unless)\b/i.test(rest)) reasons.push({ code: "AMBIGUOUS_WORDING", message: "The answer is qualified (but / except / only if); the condition needs human reading before any capability is recorded." })
  if (reasons.length > 0) return { kind: "AMBIGUOUS", disposition: "AMBIGUOUS", reasons }
  switch (lead[1]) {
    case "YES":
      return { kind: "YES", disposition: "OFFERED_PER_MANAGEMENT", reasons }
    case "NO":
      return { kind: "NO", disposition: "NOT_OFFERED", reasons: [...reasons, { code: "NO_IS_NOT_OFFERED", message: "NO proposes a 'not offered' disposition for human review; nothing is published or removed by this tool." }] }
    case "NOT APPLICABLE":
      return { kind: "NOT APPLICABLE", disposition: "NOT_OFFERED", reasons: [...reasons, { code: "NOT_APPLICABLE_IS_NOT_OFFERED", message: "NOT APPLICABLE proposes a 'not offered' disposition for human review (distinct from NO in answerKind)." }] }
    default:
      return { kind: "REQUIRES VERIFICATION", disposition: "OPEN_QUESTION", reasons: [...reasons, { code: "REQUIRES_VERIFICATION_OPEN", message: "Management marked this REQUIRES VERIFICATION: an open question, not an answer." }] }
  }
}

function readDecision(raw: string): { kind: AnswerKind; disposition: Disposition; decision: string | null; reasons: Reason[] } {
  const text = norm(raw)
  if (text === "") return { kind: "BLANK", disposition: "UNANSWERED", decision: null, reasons: [{ code: "BLANK_ANSWER", message: "No answer was given; nothing is proposed." }] }
  const found = [...new Set((text.split(/[.;\n]/)[0].match(/\b(keep|correct|withdraw)\b/gi) ?? []).map((t) => t.toLowerCase()))]
  if (found.length !== 1 || AMBIGUOUS_WORDING_IN(text)) {
    return { kind: "AMBIGUOUS", disposition: "AMBIGUOUS", decision: null, reasons: [{ code: "AMBIGUOUS_WORDING", message: "The answer does not name exactly one of keep / correct / withdraw, or is hedged; no decision is proposed." }] }
  }
  const kind = found[0].toUpperCase() as AnswerKind
  return { kind, disposition: "DECISION_PROPOSED", decision: found[0], reasons: [] }
}
const AMBIGUOUS_WORDING_IN = (t: string): boolean => AMBIGUOUS_WORDS.test(t)

function readText(raw: string): { kind: AnswerKind; disposition: Disposition; reasons: Reason[] } {
  const text = norm(raw)
  if (text === "") return { kind: "BLANK", disposition: "UNANSWERED", reasons: [{ code: "BLANK_ANSWER", message: "No answer was given; nothing is proposed." }] }
  const reasons: Reason[] = [{ code: "FREE_TEXT_NOT_INTERPRETED", message: "Free text is recorded verbatim; the tool does not decide what it proves." }]
  if (AMBIGUOUS_WORDS.test(text)) reasons.push({ code: "AMBIGUOUS_WORDING", message: "The text contains hedging or future wording (maybe, sometimes, planned, we can try, ...); no capability is inferred from it." })
  return { kind: "FREE_TEXT", disposition: "TEXT_SUPPLIED", reasons }
}

/** Office mentions, comma-segment by comma-segment. Anything unclear is reported as MARKER_AMBIGUOUS (never active). */
export function findOffices(raw: string): OfficeFinding[] {
  const out = new Map<string, OfficeFinding>()
  const rank: Record<OfficeStatus, number> = { OPEN_CLAIMED: 0, COVERAGE_INPUT_ONLY: 1, MARKER_AMBIGUOUS: 2, LEGACY_NOT_A_LOCATION: 3, CLOSED_OR_LEGACY: 4 }
  const put = (f: OfficeFinding) => {
    const prev = out.get(f.office)
    if (!prev || rank[f.status] > rank[prev.status]) out.set(f.office, f)
  }
  for (const sentence of raw.split(/[.;\n]+/)) {
    const segs = sentence.split(/,|\bbut\b|\bwhereas\b|\bwhile\b/i)
    segs.forEach((seg, i) => {
      const names = [...new Set([...seg.matchAll(OFFICE_NAMES)].map((m) => m[1].toLowerCase()))]
      if (names.length === 0) return
      const next = segs[i + 1] ?? ""
      const markedHere = CLOSED_MARKERS.test(seg)
      const markerNext = !markedHere && next.trim() !== "" && !new RegExp(OFFICE_NAMES.source, "i").test(next) && CLOSED_MARKERS.test(next)
      for (const name of names) {
        const excerpt = norm(seg).slice(0, 160)
        if (name === "migori") {
          put({ office: name, status: markedHere ? "CLOSED_OR_LEGACY" : "COVERAGE_INPUT_ONLY", activeLocation: false, coverageInputFor: "rongo", excerpt })
        } else if (markedHere) {
          put({ office: name, status: "CLOSED_OR_LEGACY", activeLocation: false, coverageInputFor: null, excerpt })
        } else if (markerNext) {
          put({ office: name, status: "MARKER_AMBIGUOUS", activeLocation: false, coverageInputFor: null, excerpt: norm(`${seg},${next}`).slice(0, 160) })
        } else if (LEGACY_OFFICES.includes(name)) {
          put({ office: name, status: "LEGACY_NOT_A_LOCATION", activeLocation: false, coverageInputFor: null, excerpt })
        } else {
          put({ office: name, status: "OPEN_CLAIMED", activeLocation: false, coverageInputFor: null, excerpt })
        }
      }
    })
  }
  return [...out.values()].sort((a, b) => (a.office < b.office ? -1 : 1))
}

// ------------------------------------------------------------------------------------------------------ CSV / JSON
export function parseAnswersJson(text: string): { rows: AnswerRow[]; errors: string[] } {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch (e) {
    return { rows: [], errors: [`not valid JSON: ${(e as Error).message}`] }
  }
  const list = Array.isArray(value) ? value : value && typeof value === "object" && Array.isArray((value as { answers?: unknown }).answers) ? (value as { answers: unknown[] }).answers : null
  if (!list) return { rows: [], errors: ['expected {"schema":"jolu-management-answers/1","answers":[...]} or a JSON array'] }
  const schema = value && typeof value === "object" && !Array.isArray(value) ? (value as { schema?: unknown }).schema : undefined
  const errors = schema !== undefined && schema !== INGESTION_SCHEMA ? [`unknown schema "${String(schema).slice(0, 60)}"; expected ${INGESTION_SCHEMA}`] : []
  return { rows: list as AnswerRow[], errors }
}

/** RFC 4180 style CSV (quoted fields, doubled quotes, embedded newlines). The first row is the header. */
export function parseAnswersCsv(text: string): { rows: AnswerRow[]; errors: string[] } {
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text
  const table: string[][] = []
  let row: string[] = []
  let field = ""
  let quoted = false
  let touched = false
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"'
          i++
        } else quoted = false
      } else field += c
    } else if (c === '"' && field === "") {
      quoted = true
      touched = true
    } else if (c === ",") {
      row.push(field)
      field = ""
      touched = true
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++
      if (touched || field !== "") {
        row.push(field)
        table.push(row)
      }
      row = []
      field = ""
      touched = false
    } else {
      field += c
      touched = true
    }
  }
  if (quoted) return { rows: [], errors: ["unterminated quoted field"] }
  if (touched || field !== "") {
    row.push(field)
    table.push(row)
  }
  if (table.length === 0) return { rows: [], errors: ["empty CSV"] }
  const header = table[0].map((h) => h.trim())
  if (!header.includes("questionId") || !header.includes("answer")) return { rows: [], errors: ["CSV header must contain questionId and answer"] }
  const rows: AnswerRow[] = table.slice(1).map((cells) => {
    const o: Record<string, unknown> = Object.create(null)
    header.forEach((h, i) => {
      if (h !== "" && i < cells.length) o[h] = cells[i]
    })
    return o as AnswerRow
  })
  return { rows, errors: [] }
}

// ------------------------------------------------------------------------------------------------------ ingestion
const KNOWN_FIELDS = new Set(["questionId", "answer", "service", "office", "documentNumber", "documentDate", "expiresOn", "approver", "answeredBy", "answeredOn"])
const asText = (v: unknown): string | null => (v === undefined || v === null ? "" : typeof v === "string" ? v : null)
const serviceOf = (v: string): { code: string; slug: string } | null => {
  const k = v.trim().toLowerCase()
  return SERVICES.find((s) => s.code.toLowerCase() === k || s.slug === k) ?? null
}
const officeOf = (v: string): { code: string; slug: string } | null => {
  const k = v.trim().toLowerCase()
  return ACTIVE_OFFICES.find((o) => o.code.toLowerCase() === k || o.slug === k) ?? null
}
const expand = (templates: string[], code: string | null): string[] => {
  const out: string[] = []
  for (const t of templates) {
    if (t.includes("{ALL}")) out.push(...SERVICES.map((s) => t.replace("{ALL}", s.code)))
    else if (t.includes("{S}")) out.push(t.replace("{S}", code ?? "?"))
    else out.push(t)
  }
  return out
}
const cmp = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0)

type Work = ProposedEntry & { _subject: string | null; _implies: string | null; _qindex: number; _service: string | null }

export function ingestAnswers(input: unknown, options: IngestOptions = {}): ProposalOutput {
  const rows: unknown[] = Array.isArray(input) ? input : input && typeof input === "object" && Array.isArray((input as { answers?: unknown }).answers) ? (input as { answers: unknown[] }).answers : []
  const rejected: Rejected[] = []
  const works = new Map<string, Work>()

  rows.forEach((rowAny, index) => {
    if (!rowAny || typeof rowAny !== "object" || Array.isArray(rowAny)) {
      rejected.push({ index, questionId: null, code: "ROW_NOT_AN_OBJECT", detail: "each answer must be an object" })
      return
    }
    const row = rowAny as Record<string, unknown>
    const qid = typeof row.questionId === "string" ? row.questionId.trim() : null
    if (qid === null || !QUESTIONS.has(qid)) {
      rejected.push({ index, questionId: qid === null ? null : qid.slice(0, 60), code: "UNKNOWN_QUESTION", detail: `questionId must be one of the ${QUESTION_IDS.length} consolidated-document question ids` })
      return
    }
    const q = QUESTIONS.get(qid)!
    const raw = asText(row.answer)
    if (raw === null) {
      rejected.push({ index, questionId: qid, code: "ANSWER_NOT_TEXT", detail: "answer must be a string (or null/absent for blank)" })
      return
    }
    if (raw.length > MAX_ANSWER_LENGTH) {
      rejected.push({ index, questionId: qid, code: "ANSWER_TOO_LONG", detail: `answer exceeds ${MAX_ANSWER_LENGTH} characters` })
      return
    }
    // scope
    let scope = "company"
    let serviceCode: string | null = null
    if (q.scope === "service") {
      const svc = serviceOf(asText(row.service) ?? "")
      if (!svc) {
        rejected.push({ index, questionId: qid, code: "SERVICE_REQUIRED", detail: "this question is asked per service; give service as a code (MG, CC, EF, EV, K9, AR, VP) or slug" })
        return
      }
      serviceCode = svc.code
      scope = `service:${svc.slug}`
    } else if (typeof q.scope === "object") {
      serviceCode = q.scope.fixed
      scope = `service:${SERVICES.find((s) => s.code === serviceCode)!.slug}`
      const given = asText(row.service) ?? ""
      if (given.trim() !== "" && serviceOf(given)?.code !== serviceCode) {
        rejected.push({ index, questionId: qid, code: "SERVICE_MISMATCH", detail: `this question belongs to service ${serviceCode}` })
        return
      }
    }
    let officeCode: string | null = null
    let officeBad: string | null = null
    if (q.scope === "office") {
      const given = (asText(row.office) ?? "").trim()
      if (given !== "") {
        const o = officeOf(given)
        if (o) {
          officeCode = o.code
          scope = `office:${o.slug}`
        } else officeBad = given.slice(0, 40)
      }
    }

    const reasons: Reason[] = [
      { code: "HUMAN_REVIEW_REQUIRED", message: "PROPOSED only: a named person must review an independent document before any ledger entry is written." },
      { code: "NO_INDEPENDENT_DOCUMENT", message: "An answer is not an independent document. No reference, approver or date has been invented." },
    ]
    let kind: AnswerKind
    let disposition: Disposition
    let decision: string | null = null
    if (q.kind === "yesno") {
      const r = readYesNo(raw)
      kind = r.kind
      disposition = r.disposition
      reasons.push(...r.reasons)
    } else if (q.kind === "decision") {
      const r = readDecision(raw)
      kind = r.kind
      disposition = r.disposition
      decision = r.decision
      reasons.push(...r.reasons)
    } else {
      const r = readText(raw)
      kind = r.kind
      disposition = r.disposition
      reasons.push(...r.reasons)
    }

    // references: only EXPLICIT fields on the answer row
    const refs: References = { documentNumber: TO_BE_SUPPLIED, documentDate: TO_BE_SUPPLIED, expiresOn: TO_BE_SUPPLIED, approver: TO_BE_SUPPLIED, verifiedBy: TO_BE_SUPPLIED, verifiedOn: TO_BE_SUPPLIED }
    for (const f of ["documentNumber", "approver"] as const) {
      const v = row[f]
      if (v === undefined || v === null || v === "") continue
      if (typeof v === "string" && v.trim() !== "" && v.length <= 200) refs[f] = v.trim()
      else reasons.push({ code: "INVALID_REFERENCE_FIELD", message: `${f} was not a short non-empty string and was ignored.` })
    }
    for (const f of ["documentDate", "expiresOn"] as const) {
      const v = row[f]
      if (v === undefined || v === null || v === "") continue
      if (typeof v === "string" && isRealDate(v.trim())) refs[f] = v.trim()
      else reasons.push({ code: "INVALID_DATE_FIELD", message: `${f} is not a real ISO calendar date (YYYY-MM-DD) and was ignored.` })
    }
    const ignored = Object.keys(row).filter((k) => !KNOWN_FIELDS.has(k)).sort()
    if (ignored.length > 0) reasons.push({ code: "IGNORED_FIELDS", message: `Unrecognised fields ignored (status fields cannot be set from input): ${ignored.slice(0, 8).join(", ")}` })
    if (officeBad) reasons.push({ code: "CLOSED_OR_LEGACY_OFFICE", message: `office "${officeBad}" is not one of nairobi, nakuru, rongo; no OFF-* evidence id is proposed for it.` })

    // text-driven flags
    const lit = [...new Set(raw.match(ISO_DATE) ?? [])].filter(isRealDate).sort()
    if (INSTRUCTION_LIKE.test(raw)) reasons.push({ code: "INSTRUCTION_LIKE_TEXT", message: "The answer contains instruction-like wording. It was treated as data only and changed nothing." })
    if (FIRE_ALERT.test(raw)) reasons.push({ code: "FIRE_ALERT_UNMAPPED", message: "Fire-alert response is not mapped to any service id; closest SVC-AR-01 was NOT used." })
    if (q.licence) reasons.push({ code: "LICENCE_NOT_INFERRED", message: "Licensing is never inferred from an answer: a named verifier must check the PSRA directory and a document. Expiry is mandatory for licence evidence." })
    if (q.approverQuestion) reasons.push({ code: "ANSWER_BY_NAME_IS_NOT_APPROVAL", message: "A name is not a sign-off: approver stays TO BE SUPPLIED until a signed approval is on file." })
    if (q.privacyNote) reasons.push({ code: "PRIVACY_ID_FAMILY_NOTE", message: "The map uses PRG-xx ids; the Release 05 privacy gate uses PRV-01..PRV-23 (related ids listed). The reviewer picks the ledger id." })
    if (q.unmappedReason) {
      reasons.push({ code: "UNMAPPED_NO_EVIDENCE_ID", message: q.unmappedReason })
      if (kind === "YES") reasons.push({ code: "NEW_SERVICE_NEEDS_OWNER_DECISION", message: "A YES here describes a service with no page, no SVC id and no gate record; it needs an owner decision, not a ledger entry." })
    }

    // offices (any question: closed/legacy detection; Q5 and Q6 are the main sources)
    const offices = raw === "" ? [] : findOffices(raw)
    for (const f of offices) {
      if (f.status === "CLOSED_OR_LEGACY" && f.office !== "migori") reasons.push({ code: "CLOSED_OR_LEGACY_OFFICE", message: `${f.office} is marked closed, former, old or legacy: not an active location.` })
      if (f.status === "LEGACY_NOT_A_LOCATION") reasons.push({ code: "LEGACY_OFFICE_NOT_A_LOCATION", message: `${f.office} appears only in the legacy brochure; it is not an active location and has no location route or evidence id.` })
      if (f.status === "MARKER_AMBIGUOUS") reasons.push({ code: "OFFICE_MARKER_AMBIGUOUS", message: `${f.office}: a closed/former marker sits near it but not clearly with it; treated as not active until a human reads it.` })
      if (f.office === "migori") reasons.push({ code: "MIGORI_COVERAGE_INPUT_ONLY", message: "Migori is a coverage input for the Rongo page (OFF-RON-10) only; it is never a location route or an office id." })
    }

    let evidenceIds = expand(q.evidence, serviceCode)
    let related = expand(q.related ?? [], serviceCode)
    if (q.id === "Q5") {
      if (officeCode) {
        evidenceIds = [`OFF-${officeCode}-01`, `OFF-${officeCode}-02`]
        related = ["COM-04"]
      } else {
        evidenceIds = ["COM-04"]
      }
    }
    evidenceIds = [...new Set(evidenceIds)].sort(cmp)
    related = [...new Set(related)].filter((r) => !evidenceIds.includes(r)).sort(cmp)

    const key = `${qid}|${scope}`
    const proposal: Work = {
      proposalId: "",
      proposedStatus: PROPOSED_STATUS,
      questionId: qid,
      questionText: q.text,
      scope,
      evidenceIds,
      relatedEvidenceIds: related,
      rawAnswer: raw,
      answerKind: kind,
      proposedDisposition: q.unmappedReason ? "UNMAPPED" : disposition,
      decision,
      references: refs,
      literalMentions: { isoDates: lit },
      officeFindings: offices,
      needsReview: true,
      attention: false,
      reasons,
      conflictIds: [],
      duplicateCount: 1,
      _subject: q.subject ? `${q.subject}` : null,
      _implies: q.impliesService ?? null,
      _qindex: q.index,
      _service: serviceCode,
    }
    // the dispositional answer kind of an UNMAPPED entry stays visible in answerKind
    const sig = JSON.stringify([raw, refs, row.answeredBy ?? null, row.answeredOn ?? null, ignored, officeCode])
    const bucket = `${key}#${sig}`
    const prev = works.get(bucket)
    if (prev) {
      prev.duplicateCount++
      if (!prev.reasons.some((r) => r.code === "DUPLICATE_IDENTICAL_COLLAPSED")) prev.reasons.push({ code: "DUPLICATE_IDENTICAL_COLLAPSED", message: "Identical rows were collapsed into one proposal." })
    } else works.set(bucket, proposal)
  })

  // stable order and ids
  const list = [...works.values()].sort((a, b) => a._qindex - b._qindex || cmp(a.scope, b.scope) || cmp(a.rawAnswer, b.rawAnswer) || cmp(JSON.stringify(a.references), JSON.stringify(b.references)))
  const seen = new Map<string, number>()
  for (const w of list) {
    const k = `${w.questionId}|${w.scope}`
    const n = (seen.get(k) ?? 0) + 1
    seen.set(k, n)
    w.proposalId = n === 1 ? k : `${k}#${n}`
  }

  const conflicts = new Map<string, Conflict>()
  const addConflict = (c: Omit<Conflict, "id">) => {
    const proposalIds = [...new Set(c.proposalIds)].sort(cmp)
    const id = `C:${c.code}:${c.evidenceId ?? "-"}:${c.subject}:${proposalIds.join("+")}`
    if (!conflicts.has(id)) conflicts.set(id, { ...c, proposalIds, id })
  }

  // 1. same question and scope answered twice with different answers
  const byKey = new Map<string, Work[]>()
  for (const w of list) {
    const k = `${w.questionId}|${w.scope}`
    byKey.set(k, [...(byKey.get(k) ?? []), w])
  }
  for (const [k, ws] of byKey) {
    if (ws.length > 1) {
      const opposite = ws.some((a) => a.proposedDisposition === "OFFERED_PER_MANAGEMENT") && ws.some((a) => a.proposedDisposition === "NOT_OFFERED")
      addConflict({ code: "DUPLICATE_QUESTION_DIFFERENT_ANSWERS", severity: opposite ? "contradiction" : "possible", evidenceId: ws[0].evidenceIds[0] ?? null, subject: k, proposalIds: ws.map((w) => w.proposalId), detail: `${ws.length} different answers were given to ${ws[0].questionId} for ${ws[0].scope}.` })
    }
  }
  // 2. opposite yes/no answers on the same evidence id, subject and scope (different questions)
  const bySubject = new Map<string, Work[]>()
  for (const w of list) {
    if (!w._subject) continue
    for (const id of w.evidenceIds) {
      const k = `${id}|${w._subject}|${w.scope}`
      bySubject.set(k, [...(bySubject.get(k) ?? []), w])
    }
  }
  for (const [k, ws] of bySubject) {
    const yes = ws.filter((w) => w.proposedDisposition === "OFFERED_PER_MANAGEMENT")
    const no = ws.filter((w) => w.proposedDisposition === "NOT_OFFERED")
    if (yes.length > 0 && no.length > 0) {
      const [id, subject] = k.split("|")
      addConflict({ code: "OPPOSITE_ANSWERS", severity: "contradiction", evidenceId: id, subject, proposalIds: [...yes, ...no].map((w) => w.proposalId), detail: `Answers disagree (YES versus NO / NOT APPLICABLE) for ${id} (${subject}, ${ws[0].scope}).` })
    }
  }
  // 3. a sub-offering reported YES while the whole service is reported not offered
  for (const w of list) {
    if (!w._implies || w.proposedDisposition !== "OFFERED_PER_MANAGEMENT") continue
    for (const r1 of list) {
      if (r1.questionId === "Q4-R1" && r1._service === w._implies && r1.proposedDisposition === "NOT_OFFERED") {
        addConflict({ code: "SUBOFFERING_YES_SERVICE_NO", severity: "contradiction", evidenceId: `SVC-${w._implies}-01`, subject: w._subject ?? "", proposalIds: [w.proposalId, r1.proposalId], detail: `${w.questionId} says the older offering is offered, but Q4-R1 says service ${w._implies} is not offered.` })
      }
    }
  }
  // 4. office statuses across answers, and closed/legacy offices reported as active
  const officeSeen = new Map<string, { open: Work[]; closed: Work[] }>()
  for (const w of list) {
    for (const f of w.officeFindings) {
      const e = officeSeen.get(f.office) ?? { open: [], closed: [] }
      if (f.status === "OPEN_CLAIMED") e.open.push(w)
      else if (f.status === "CLOSED_OR_LEGACY" || f.status === "MARKER_AMBIGUOUS") e.closed.push(w)
      officeSeen.set(f.office, e)
      if (f.status === "LEGACY_NOT_A_LOCATION") addConflict({ code: "LEGACY_OFFICE_REPORTED_ACTIVE", severity: "contradiction", evidenceId: null, subject: `office:${f.office}`, proposalIds: [w.proposalId], detail: `${f.office} is a legacy-brochure office with no location route; it was mentioned without a closed marker and is not treated as active.` })
      if (f.status === "CLOSED_OR_LEGACY" && f.office !== "migori") {
        const legacy = LEGACY_OFFICES.includes(f.office)
        addConflict({ code: "OFFICE_REPORTED_CLOSED", severity: legacy ? "possible" : "contradiction", evidenceId: null, subject: `office:${f.office}`, proposalIds: [w.proposalId], detail: legacy ? `${f.office} is reported closed or former; it stays out of the active locations. It conflicts with the legacy brochure, which still lists it: confirm the withdrawal.` : `${f.office} is reported closed, former or old, but the site has a location route for it. Not treated as active.` })
      }
      if (f.status === "MARKER_AMBIGUOUS") addConflict({ code: "OFFICE_REPORTED_CLOSED", severity: "possible", evidenceId: null, subject: `office:${f.office}`, proposalIds: [w.proposalId], detail: `${f.office}: a closed/former marker is near but not clearly attached.` })
    }
  }
  for (const [office, e] of officeSeen) {
    if (e.open.length > 0 && e.closed.length > 0) addConflict({ code: "OFFICE_STATUS_CONTRADICTION", severity: "contradiction", evidenceId: null, subject: `office:${office}`, proposalIds: [...e.open, ...e.closed].map((w) => w.proposalId), detail: `${office} is reported both open and closed/former in different answers.` })
  }
  // 5. the existing ledger (read-only)
  const ledger = new Map<string, LedgerView>()
  for (const e of Array.isArray(options.existingLedger) ? options.existingLedger : []) if (e && typeof e.id === "string") ledger.set(e.id, e)
  const live = (e: LedgerView | undefined): e is LedgerView => !!e && !e.revokedOn && !e.supersededBy
  for (const w of list) {
    for (const id of w.evidenceIds) {
      const e = ledger.get(id)
      if (!e) continue
      w.reasons.push({ code: "LEDGER_ENTRY_EXISTS", message: `The ledger already holds an entry for ${id} (status ${String(e.status)}); this proposal does not replace it.` })
      if (w.proposedDisposition === "NOT_OFFERED" && live(e) && e.status === "VERIFIED" && (w._subject === "offered" || w._subject?.startsWith("legacy:"))) {
        addConflict({ code: "LEDGER_CONTRADICTION", severity: "contradiction", evidenceId: id, subject: w._subject ?? "", proposalIds: [w.proposalId], detail: `Management now says NO / NOT APPLICABLE but the ledger holds VERIFIED evidence ${id}.` })
      }
      if (w.proposedDisposition === "OFFERED_PER_MANAGEMENT" && live(e) && (e.status === "NOT APPLICABLE" || e.status === "CONFLICTED" || e.status === "MISSING")) {
        addConflict({ code: "LEDGER_CONTRADICTION", severity: "contradiction", evidenceId: id, subject: w._subject ?? "", proposalIds: [w.proposalId], detail: `Management says YES but the ledger records ${id} as ${e.status}.` })
      }
      if (w.proposedDisposition === "TEXT_SUPPLIED" && live(e) && e.status === "VERIFIED" && e.attested) {
        const hay = w.rawAnswer.toLowerCase().replace(/[^a-z0-9]+/g, "")
        for (const [name, value] of Object.entries(e.attested)) {
          const v = String(value).toLowerCase().replace(/[^a-z0-9]+/g, "")
          if (v !== "" && !hay.includes(v)) addConflict({ code: "LEDGER_VALUE_NOT_CONFIRMED", severity: "possible", evidenceId: id, subject: name, proposalIds: [w.proposalId], detail: `The ledger attests ${id}.${name}, but this answer does not contain that value.` })
        }
      }
    }
  }

  const sortedConflicts = [...conflicts.values()].sort((a, b) => cmp(a.id, b.id))
  const byProposal = new Map<string, string[]>()
  for (const c of sortedConflicts) for (const p of c.proposalIds) byProposal.set(p, [...(byProposal.get(p) ?? []), c.id])
  const unmapped: ProposalOutput["unmapped"] = []
  const entries: ProposedEntry[] = list.map((w): ProposedEntry => {
    const entry: ProposedEntry & Partial<Work> = { ...w }
    delete entry._subject
    delete entry._implies
    delete entry._qindex
    delete entry._service
    entry.conflictIds = byProposal.get(w.proposalId) ?? []
    if (entry.conflictIds.length > 0) entry.reasons.push({ code: "CONFLICT", message: `Involved in ${entry.conflictIds.length} conflict(s): see conflicts.` })
    if (entry.reasons.some((r) => r.code === "FIRE_ALERT_UNMAPPED") || entry.reasons.some((r) => r.code === "UNMAPPED_NO_EVIDENCE_ID")) unmapped.push({ proposalId: entry.proposalId, questionId: entry.questionId, reason: "fire-alert response is not mapped to any service id" })
    entry.attention =
      entry.conflictIds.length > 0 ||
      entry.answerKind === "AMBIGUOUS" ||
      entry.answerKind === "BLANK" ||
      entry.proposedDisposition === "OPEN_QUESTION" ||
      entry.proposedDisposition === "UNMAPPED" ||
      entry.reasons.some((r) => ["INSTRUCTION_LIKE_TEXT", "CLOSED_OR_LEGACY_OFFICE", "LEGACY_OFFICE_NOT_A_LOCATION", "OFFICE_MARKER_AMBIGUOUS", "MIGORI_COVERAGE_INPUT_ONLY", "FIRE_ALERT_UNMAPPED", "AMBIGUOUS_WORDING", "INVALID_DATE_FIELD", "INVALID_REFERENCE_FIELD"].includes(r.code))
    return entry
  })
  const byDisposition: Record<string, number> = {}
  for (const e of entries) byDisposition[e.proposedDisposition] = (byDisposition[e.proposedDisposition] ?? 0) + 1
  const out: ProposalOutput = {
    schema: PROPOSAL_SCHEMA,
    notice: "PROPOSED entries for human review. Nothing here is verified, nothing has been written to the evidence ledger or the publication manifest, and no page is approved by this file.",
    asOf: typeof options.asOf === "string" && isRealDate(options.asOf) ? options.asOf : null,
    sourceDigest: typeof options.sourceDigest === "string" ? options.sourceDigest : null,
    entries,
    conflicts: sortedConflicts,
    unmapped,
    rejected: rejected.sort((a, b) => a.index - b.index),
    summary: { entries: entries.length, conflicts: sortedConflicts.length, unmapped: unmapped.length, rejected: rejected.length, attention: entries.filter((e) => e.attention).length, byDisposition: Object.fromEntries(Object.entries(byDisposition).sort(([a], [b]) => cmp(a, b))) },
  }
  assertProposalOnly(out)
  return out
}

/** Defence in depth: throws if an output could ever be mistaken for verified evidence. */
export function assertProposalOnly(out: ProposalOutput): void {
  for (const e of out.entries) {
    if (e.proposedStatus !== PROPOSED_STATUS) throw new Error(`entry ${e.proposalId} is not PROPOSED`)
    if (e.needsReview !== true) throw new Error(`entry ${e.proposalId} lacks needsReview`)
  }
}
