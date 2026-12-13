// Class-specific publication rules (Release 05, lane A): what each new page class must prove ON TOP OF the generic gate in
// publication-gate.ts (evidence lifecycle, claim scan, pricing policy, digests, manifest). Pure functions over a snapshot of
// the record: no clock, no environment, no I/O. The gate calls classEvaluate() once per page and adds the result to its own
// reasons and evidence list, so everything returned here can only make a page LESS publishable.
//
//   about      mandatory compliance review; no legal entity, PSRA status or licence number, client relationship, headcount,
//              years, staffed office or nationwide coverage unless a fact with verified evidence is bound to the EXACT
//              statement; statutory educational sections are separate from claims about JOLU SECURITY.
//   industry   mandatory compliance review; every linked service needs that service's own verified evidence; no invented
//              sector experience or client history (a fact with evidence, or the statement is refused).
//   insight    every statement of law or regulation is bound to an authoritative source with a verification status and a
//              ledger entry that attests the source; an unverified source or statement keeps the page draft; it may not
//              make claims about JOLU SECURITY. Cost-education wording stays under the 04B pricing policy (generic gate).
//   privacy    all mandatory inputs resolved and attested, no placeholder marker anywhere, a named authorised approver,
//              approval of the EXACT notice text (digest) and a verifiable approval reference.
//   location   the single Rongo page may address Migori County only where its verified coverage says so; no OTHER page of ANY class
//              (service, location, about, industry, insight, privacy) may mention Migori on any rendered or declared surface.
import { sha256Hex } from "@/lib/seo/digest"
import { PAGE_CLASSES, classRoutePaths, kindOfPath } from "@/lib/seo/page-classes"
import type { PageKind } from "@/lib/seo/page-models"
import { LICENCE_EVIDENCE, PRIVACY_APPROVER_ROLES, PRIVACY_REQUIRED_INPUTS, REQUIRED_EVIDENCE, expectedScope, primaryEvidence } from "@/lib/seo/publication-requirements"
import { textProblem } from "@/lib/seo/text-policy"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Obj = Record<string, any>
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v)
const nonEmpty = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0
const isStringArray = (v: unknown): v is readonly string[] => Array.isArray(v) && v.every((x) => typeof x === "string")

export type ClassCtx = {
  kind: PageKind
  slug: string
  record: Obj
  sections: readonly Obj[]
  /** The manifest entry the gate matched, if any (its title and description are rendered text). */
  entry: { title?: unknown; description?: unknown } | null
  /** Epoch day of the decision date, and a real-calendar-date parser, so this module has no clock. */
  asOfDay: number
  calendarDay: (v: unknown) => number | null
  /** Attested values of the CURRENT ledger entry for an id (end of any supersession chain), or null. */
  attestedOf: (id: string) => Record<string, unknown> | null
}
export type ClassResult = { reasons: string[]; needs: string[]; scopes: string[] }

// ---------------------------------------------------------------------------------------------------- vocabularies
/** The only authorities a statutory source may name. A vocabulary, not an approval: each source still needs its own ledger entry. */
export const STATUTORY_AUTHORITIES: readonly string[] = Object.freeze([
  "Parliament of Kenya",
  "Kenya Law",
  "Kenya Gazette",
  "Private Security Regulatory Authority",
  "Office of the Data Protection Commissioner",
  "Government of Kenya",
])

/** Markers that show a text still contains an unresolved input or a template. Used on the privacy notice (and available to every class). */
export const PLACEHOLDER_MARKERS = /\[\[|\]\]|\[\s*verify\b|\bverify\s*:|\{\{|\}\}|\bTODO\b|\bTBD\b|\bFIXME\b|\bXXX+\b|lorem ipsum|<[^<>]{0,40}\bplaceholder\b[^<>]{0,40}>|\[(?:insert|to be (?:confirmed|supplied|added)|name|date|address|company)[^\]]*\]|\b(?:pending|awaiting) (?:confirmation|verification|legal|management)\b|_{3,}/i

/** Wording that makes a statement ABOUT the company or in the first person. */
const SELF_REFERENCE = /\b(?:jolu(?:\s+security)?|we|our|ours|us|ourselves)\b/i

type FactPattern = { category: string; pattern: RegExp }
/** Facts about the company. A span is allowed only inside a fact statement of the same category, bound to verified evidence. */
const COMPANY_FACT_PATTERNS: readonly FactPattern[] = [
  { category: "legal-entity", pattern: /\b(?:ltd|limited|plc|llc|incorporated|registered (?:company|in kenya|office)|company registration|registration (?:number|no\.?)|(?:business|company) (?:number|no\.?)|kra pin|pin number|certificate of incorporation|private limited|public limited|sole proprietor\w*)\b/i },
  { category: "regulatory-status", pattern: /\b(?:psra|private security regulatory authority)\b[^.?!]{0,60}\b(?:licen[cs]\w*|regist\w*|accredit\w*|approved|member\w*|number|no\.?|compliant)\b|\blicen[cs]e (?:number|no\.?)\b|\b(?:licen[cs]ed|accredited|certified)\b[^.?!]{0,30}\b(?:psra|private security|security (?:company|firm|provider))\b|\bpsra[- ](?:licen[cs]ed|registered|approved)\b/i },
  { category: "client-relationship", pattern: /\b(?:our|its|their)\s+(?:\w+\s+)?(?:clients?|customers?|partners?)\b|\bclients?\s+(?:include|such as|like)\b|\btrusted by\b|\b(?:we|jolu security)\s+(?:have\s+)?(?:work(?:ed|s)?|serv(?:e|es|ed)|protect(?:s|ed)?|secur(?:e|es|ed)|guard(?:s|ed)?|partner(?:s|ed)?)\s+(?:with\s+)?(?:\w+\s+){0,3}(?:clients?|customers?|companies|businesses|hotels?|estates?|sites?|schools?|contractors?|developers?)\b|\bcase stud(?:y|ies)\b|\btestimonials?\b|\bproud to (?:serve|protect)\b|\bour (?:track record|portfolio)\b|\b(?:long[- ]standing|existing|current|past|repeat) (?:clients?|customers?|relationships?)\b/i },
  { category: "headcount", pattern: /\b\d[\d,]*\+?\s+(?:security\s+)?(?:guards?|officers?|staff|employees|personnel|handlers?|dogs|k9s?|supervisors?|technicians?|team members)\b|\b(?:hundreds|thousands|dozens) of (?:guards?|officers?|staff|employees|personnel)\b|\b(?:team|workforce) of \d/i },
  { category: "staffed-office", pattern: /\b(?:our|its)\s+(?:\w+\s+){0,2}(?:offices?|branch(?:es)?|depots?|showrooms?)\b|\bstaffed\s+(?:office|branch|desk|control|reception)\b|\b(?:we|jolu security)\s+(?:have|operate|maintain|run)\b[^.?!]{0,30}\b(?:offices?|branch(?:es)?)\b|\b(?:nairobi|nakuru|rongo|migori|eldoret|kisumu|mombasa)\s+(?:office|branch)\b/i },
  { category: "sector-experience", pattern: /\b(?:years?|decades?)\s+(?:of\s+)?(?:experience|expertise)\b|\bexperience\s+(?:in|with|across|protecting|securing)\b|\bexperienced\s+in\b|\bexpert(?:s|ise)?\s+in\b|\bspeciali[sz](?:e|es|ed|ing|t|ts)\s+in\b|\b(?:proven|extensive|deep|long)\s+(?:track record|experience|expertise|history)\b|\b(?:we|jolu security)\s+(?:have|has)\s+(?:protected|guarded|secured|served|worked|delivered|completed|supported)\b|\b(?:have|has) protected\b|\bprojects?\s+(?:completed|delivered)\b|\bsuccessful(?:ly)?\s+(?:protected|secured|delivered|completed)\b|\bunderstand(?:s)?\s+the\s+(?:unique\s+)?(?:needs|challenges|risks)\s+of\b/i },
]
/** Statements of law, regulation or licensing. Allowed only inside a statement bound to a verified authoritative source. */
const STATUTORY_PATTERN = /\b(?:acts?|regulations?|statut\w*|legislation|section\s+\d+|cap\.?\s*\d+|legal notice|gazette|psra|private security regulat\w*|licen[cs]\w*|permits?|registration|registered|accredit\w*|complian\w*|laws?|lawful\w*|legal(?:ly)?|required by|mandatory|obligat\w*|penalt\w*|fines?|offences?|prosecut\w*|data protection|nssf|nhif|shif|kra)\b/i
const URL_OR_PATH = /https?:\/\/|\bwww\.|(?:^|[\s(])\/(?:services|locations|industries|insights|about|privacy)(?:\/|\b)/i

type Span = { from: number; to: number; category: string }
function factSpans(text: string): Span[] {
  const out: Span[] = []
  for (const { category, pattern } of COMPANY_FACT_PATTERNS) {
    const re = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`)
    for (let m = re.exec(text); m; m = re.exec(text)) {
      out.push({ from: m.index, to: m.index + Math.max(m[0].length, 1), category })
      if (m[0].length === 0) re.lastIndex++
    }
  }
  return out
}
function sentencesOf(text: string): { from: number; text: string }[] {
  const out: { from: number; text: string }[] = []
  const re = /[^.?!]+[.?!]*/g
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const lead = m[0].length - m[0].trimStart().length // a sentence starts at its first letter, so a statement can cover it exactly
    out.push({ from: m.index + lead, text: m[0].slice(lead) })
  }
  return out
}
function statutorySpans(text: string): Span[] {
  const out: Span[] = []
  for (const s of sentencesOf(text)) {
    const m = STATUTORY_PATTERN.exec(s.text)
    if (m) out.push({ from: s.from, to: s.from + s.text.length, category: "statutory" })
  }
  return out
}
function coveredBy(span: Span, windows: readonly { from: number; to: number }[]): boolean {
  return windows.some((w) => span.from >= w.from && span.to <= w.to)
}
function windowsOf(para: string, statements: readonly string[]): { from: number; to: number }[] {
  const out: { from: number; to: number }[] = []
  for (const st of statements) for (let i = para.indexOf(st); i !== -1 && st.length > 0; i = para.indexOf(st, i + 1)) out.push({ from: i, to: i + st.length })
  return out
}

/** Digest of the exact notice text: headings and paragraphs of every section, in order. The approver attests this value (PRV-02). */
export function noticeTextDigest(sections: readonly unknown[]): string {
  const parts: string[] = []
  for (const s of sections) if (isObj(s)) parts.push(String(s.heading ?? ""), ...(Array.isArray(s.body) ? s.body.map(String) : []))
  return sha256Hex(parts.join("\n"))
}

// ---------------------------------------------------------------------------------------------------- topic vocabulary
// The generic claim scan (lib/seo/claim-classifier.ts) treats licence, PSRA, registration and compliance WORDS as claims, which is
// right for marketing copy and wrong for text that EXPLAINS the law or states the notice's legal particulars. For statutory
// sections (every insight section, the statutory sections of the About page) and the privacy notice, the gate therefore reads
// these NOUN topic words as neutral while it scans. Nothing else is relaxed: adjectival claims ("licensed", "registered",
// "certified", "accredited", "compliant", "approved"), superlatives, availability, statistics, guarantees and every pricing rule
// still apply, first-person wording is refused outright in statutory sections, and every sentence of law must sit inside a
// statement bound to a verified authoritative source (below). The replacement keeps the length, so spans keep their positions.
const TOPIC_STATUTORY = /\b(?:psra|licen[cs]es?|licen[cs]ing|registration|compliance|certificates?)\b/gi
const TOPIC_PRIVACY = /\b(?:psra|licen[cs]es?|licen[cs]ing|registration|registered|compliance|certificates?)\b/gi
export type TopicProfile = "statutory" | "privacy"
export function neutraliseTopicTerms(text: string, profile: TopicProfile): string {
  return text.replace(profile === "privacy" ? TOPIC_PRIVACY : TOPIC_STATUTORY, (m) => "x".repeat(m.length))
}
/** Which topic profile applies to a section (or, with null, to the manifest title and description) of this record. */
export function topicScanFor(record: Obj, sectionId: string | null): TopicProfile | null {
  const kind = record.kind
  if (kind === "insight") return "statutory"
  if (kind === "privacy") return "privacy"
  if (kind === "about" && sectionId !== null) return isObj(record.classData) && isObj(record.classData.sectionSubjects) && record.classData.sectionSubjects[sectionId] === "statutory-information" ? "statutory" : null
  return null
}

// ---------------------------------------------------------------------------------------------------- fact rules
type FactRule = { needs: (ids: readonly string[]) => string | null; scope: (id: string, pageScope: string) => boolean }
const companyScoped = (id: string) => expectedScope(id) === "company"
const FACT_RULES: Readonly<Record<string, FactRule>> = {
  "legal-entity": { needs: (ids) => (ids.includes("COM-01") ? null : "a legal-entity fact must cite COM-01 (registered name and number)"), scope: companyScoped },
  "regulatory-status": { needs: (ids) => (ids.some((i) => LICENCE_EVIDENCE.includes(i)) ? null : "a regulatory-status fact must cite licence evidence (it carries an expiry date)"), scope: companyScoped },
  "client-relationship": { needs: () => null, scope: companyScoped },
  headcount: { needs: () => null, scope: companyScoped },
  "staffed-office": { needs: (ids) => (ids.some((i) => /^OFF-(NBO|NAK|RON)-01$/.test(i)) ? null : "a staffed-office fact must cite an office record (OFF-xxx-01)"), scope: (id) => /^OFF-(NBO|NAK|RON)-\d{2}$/.test(id) || companyScoped(id) },
  // sector evidence of the page's OWN sector only: an industry page can never lean on another sector's entries
  "sector-experience": { needs: () => null, scope: (id, pageScope) => expectedScope(id) === pageScope || companyScoped(id) },
}

function factProblems(facts: unknown, sections: readonly Obj[], res: ClassResult, allowed: readonly string[], pageScope: string) {
  if (!Array.isArray(facts)) return void res.reasons.push("class data facts are malformed")
  const seen = new Set<string>()
  for (const f of facts) {
    if (!isObj(f) || !nonEmpty(f.factId) || !nonEmpty(f.category) || !nonEmpty(f.sectionId) || !nonEmpty(f.statement) || !isStringArray(f.evidenceIds) || f.evidenceIds.length === 0) {
      res.reasons.push("a company fact is malformed or cites no evidence")
      continue
    }
    if (seen.has(f.factId)) res.reasons.push(`duplicate fact id ${f.factId}`)
    seen.add(f.factId)
    const rule = Object.hasOwn(FACT_RULES, f.category) ? FACT_RULES[f.category] : undefined
    if (!rule || !allowed.includes(f.category)) {
      res.reasons.push(`fact ${f.factId} has a category this page class may not state`)
      continue
    }
    const why = rule.needs(f.evidenceIds)
    if (why) res.reasons.push(`fact ${f.factId}: ${why}`)
    for (const id of f.evidenceIds) {
      if (!rule.scope(id, pageScope)) res.reasons.push(`fact ${f.factId} cites evidence ${id} that is out of scope for a ${f.category} fact`)
      else {
        res.needs.push(id)
        const sc = expectedScope(id)
        if (sc && sc !== "company") res.scopes.push(sc)
      }
    }
    const sec = sections.find((s) => isObj(s) && s.id === f.sectionId)
    if (!sec || !isStringArray(sec.body) || !sec.body.some((p) => p.includes(f.statement))) res.reasons.push(`fact ${f.factId} statement does not appear in section ${f.sectionId}`)
    textProblemOf(f.statement, `fact ${f.factId} statement`, res)
  }
}
function textProblemOf(t: unknown, label: string, res: ClassResult) {
  const bad = textProblem(t)
  if (bad) res.reasons.push(`${label} ${bad}`)
}

// ---------------------------------------------------------------------------------------------------- statutory sources
function sourceProblems(sources: unknown, statements: unknown, sections: readonly Obj[], res: ClassResult, kind: PageKind, attestedOf: ClassCtx["attestedOf"]) {
  if (!Array.isArray(sources) || !Array.isArray(statements)) return void res.reasons.push("statutory sources or statements are malformed")
  const bySource = new Map<string, Obj>()
  const evidenceCode = kind === "insight" ? /^INS-(HCS|VPL|CGH|CCI)-\d{2}$/ : /^ABT-\d{2}$/
  for (const s of sources) {
    if (!isObj(s) || !nonEmpty(s.sourceId) || !nonEmpty(s.title) || !nonEmpty(s.authority) || !nonEmpty(s.citation) || !nonEmpty(s.evidenceId)) {
      res.reasons.push("a statutory source is malformed")
      continue
    }
    if (bySource.has(s.sourceId)) res.reasons.push(`duplicate source id ${s.sourceId}`)
    bySource.set(s.sourceId, s)
    if (!STATUTORY_AUTHORITIES.includes(s.authority)) res.reasons.push(`source ${s.sourceId} names an authority that is not an authoritative statutory source`)
    if (s.verification !== "verified") res.reasons.push(`source ${s.sourceId} is unverified: statements that rely on it keep the page draft`)
    if (!evidenceCode.test(s.evidenceId)) res.reasons.push(`source ${s.sourceId} evidence id is not a source entry for this class`)
    else if (kind === "insight" && Number(s.evidenceId.slice(-2)) < 10) res.reasons.push(`source ${s.sourceId} evidence id is reserved for page-level evidence`)
    else res.needs.push(s.evidenceId)
    for (const [k, label] of [["title", "title"], ["authority", "authority"], ["citation", "citation"]] as const) textProblemOf(s[k], `source ${s.sourceId} ${label}`, res)
    const att = attestedOf(s.evidenceId)
    if (!isObj(att) || att.sourceId !== s.sourceId || att.citation !== s.citation || att.authority !== s.authority) res.reasons.push(`source ${s.sourceId} does not match the values attested by ${s.evidenceId}`)
  }
  const seen = new Set<string>()
  for (const st of statements) {
    if (!isObj(st) || !nonEmpty(st.statementId) || !nonEmpty(st.sectionId) || !nonEmpty(st.statement) || !nonEmpty(st.sourceId)) {
      res.reasons.push("a statutory statement is malformed")
      continue
    }
    if (seen.has(st.statementId)) res.reasons.push(`duplicate statement id ${st.statementId}`)
    seen.add(st.statementId)
    if (st.verification !== "verified") res.reasons.push(`statement ${st.statementId} is unverified: the page stays draft`)
    if (!bySource.has(st.sourceId)) res.reasons.push(`statement ${st.statementId} cites an unknown source`)
    const sec = sections.find((s) => isObj(s) && s.id === st.sectionId)
    if (!sec || !isStringArray(sec.body) || !sec.body.some((p) => p.includes(st.statement))) res.reasons.push(`statement ${st.statementId} does not appear in section ${st.sectionId}`)
    textProblemOf(st.statement, `statement ${st.statementId}`, res)
  }
}

function allText(sections: readonly Obj[]): string[] {
  return sections.flatMap((s) => (isObj(s) ? [String(s.heading ?? ""), ...(Array.isArray(s.body) ? s.body.map(String) : [])] : []))
}

// ---------------------------------------------------------------------------------------------------- per class
function linkProblems(links: unknown, kind: PageKind, publicPath: string, res: ClassResult) {
  if (!isStringArray(links)) return void res.reasons.push("class data links are malformed")
  const known = new Set([...classRoutePaths(), ...(Object.keys(REQUIRED_EVIDENCE) as string[])])
  const seen = new Set<string>()
  for (const l of links) {
    if (!known.has(l) || kindOfPath(l) === null) res.reasons.push(`link ${l} is not a planned page`)
    else if (l === publicPath) res.reasons.push("a page may not link to itself")
    if (seen.has(l)) res.reasons.push(`duplicate link ${l}`)
    seen.add(l)
  }
}

function textHygiene(sections: readonly Obj[], res: ClassResult) {
  for (const t of allText(sections)) {
    if (URL_OR_PATH.test(t)) res.reasons.push("text contains a URL or an internal path: links come only from class data and render only for published targets")
  }
}

function companyFactText(sections: readonly Obj[], facts: readonly Obj[], subjects: Readonly<Record<string, string>> | null, kind: PageKind, res: ClassResult) {
  for (const s of sections) {
    if (!isObj(s) || !isStringArray(s.body)) continue
    const statutory = subjects?.[s.id] === "statutory-information"
    const inSection = facts.filter((f) => isObj(f) && f.sectionId === s.id)
    for (const para of s.body as string[]) {
      const sentences = sentencesOf(para)
      if (statutory || kind === "insight") {
        for (const sn of sentences) if (SELF_REFERENCE.test(sn.text)) res.reasons.push(`section ${s.id} is statutory information but speaks about the company or in the first person`)
        continue
      }
      for (const span of factSpans(para)) {
        const win = windowsOf(para, inSection.filter((f) => f.category === span.category).map((f) => String(f.statement)))
        if (!coveredBy(span, win)) res.reasons.push(`section ${s.id} states a company fact (${span.category}) with no verified fact bound to that exact statement`)
      }
      // statutory wording inside a company-profile section must itself sit inside a bound fact
      for (const span of statutorySpans(para)) {
        const win = windowsOf(para, inSection.map((f) => String(f.statement)))
        if (!coveredBy(span, win)) res.reasons.push(`section ${s.id} states law or regulation inside company text: move it to a statutory section with a verified source`)
      }
    }
  }
}
function statutoryText(sections: readonly Obj[], statements: readonly Obj[], subjects: Readonly<Record<string, string>> | null, kind: PageKind, res: ClassResult) {
  for (const s of sections) {
    if (!isObj(s) || !isStringArray(s.body)) continue
    if (kind === "about" && subjects?.[s.id] !== "statutory-information") continue
    const mine = statements.filter((x) => isObj(x) && x.sectionId === s.id && x.verification === "verified").map((x) => String(x.statement))
    for (const para of s.body as string[]) {
      const win = windowsOf(para, mine)
      for (const span of statutorySpans(para)) if (!coveredBy(span, win)) res.reasons.push(`section ${s.id} states law, regulation or licensing with no verified statement bound to an authoritative source`)
      if (kind === "insight") for (const span of factSpans(para)) if (SELF_REFERENCE.test(para.slice(Math.max(0, span.from - 80), span.to + 80))) res.reasons.push(`section ${s.id} makes a claim about the company, which an insight may not state`)
    }
  }
}

function privacyProblems(ctx: ClassCtx, res: ClassResult) {
  const r = ctx.record
  const cd = r.classData
  const text = allText(ctx.sections)
  const rendered = [...text, String(ctx.entry?.title ?? ""), String(ctx.entry?.description ?? "")]
  for (const t of rendered) if (PLACEHOLDER_MARKERS.test(t)) res.reasons.push("the notice still contains an unresolved input or placeholder marker")
  if (!isObj(cd) || !Array.isArray(cd.inputs)) return void res.reasons.push("privacy inputs are missing")
  // (a) every mandatory input resolved, attested and used in the exact text
  const joined = text.join("\n")
  const ids = new Set<string>()
  for (const spec of PRIVACY_REQUIRED_INPUTS) {
    const hits = cd.inputs.filter((i: unknown) => isObj(i) && i.inputId === spec.id)
    if (hits.length !== 1) {
      res.reasons.push(`privacy input ${spec.id} is ${hits.length === 0 ? "unresolved" : "duplicated"}`)
      continue
    }
    const inp = hits[0]
    ids.add(spec.id)
    if (inp.evidenceId !== spec.evidenceId) res.reasons.push(`privacy input ${spec.id} cites the wrong evidence entry`)
    if (!nonEmpty(inp.value) || textProblem(inp.value) || PLACEHOLDER_MARKERS.test(inp.value)) res.reasons.push(`privacy input ${spec.id} has no resolved value`)
    else {
      const att = ctx.attestedOf(spec.evidenceId)
      if (!isObj(att) || att.value !== inp.value) res.reasons.push(`privacy input ${spec.id} does not match the value attested by ${spec.evidenceId}`)
      if (!joined.includes(inp.value)) res.reasons.push(`privacy input ${spec.id} does not appear in the notice text`)
    }
  }
  for (const i of cd.inputs) if (!isObj(i) || !ids.has(i.inputId)) res.reasons.push("an unknown privacy input is present")
  // (b) a named, authorised approver
  const a = r.approval
  const approver = ctx.attestedOf("PRV-01")
  if (!isObj(approver) || !nonEmpty(approver.approverName) || !nonEmpty(approver.approverRole)) res.reasons.push("no named authorised approver is attested by PRV-01")
  else {
    if (!PRIVACY_APPROVER_ROLES.includes(String(approver.approverRole))) res.reasons.push("the attested approver role is not an authorised role")
    if (!isObj(a) || a.approvedBy !== approver.approverName) res.reasons.push("the approval is not by the authorised approver named in PRV-01")
    if (cd.approverRole !== approver.approverRole) res.reasons.push("the recorded approver role differs from PRV-01")
  }
  // (c) approval of the EXACT notice text, (d) a verifiable reference (both attested by PRV-02, independent of the record)
  const rec = ctx.attestedOf("PRV-02")
  if (!isObj(rec)) res.reasons.push("no approval record is attested by PRV-02")
  else {
    if (rec.noticeDigest !== noticeTextDigest(ctx.sections)) res.reasons.push("the approved notice text differs from the text now in the page")
    if (!isObj(a) || !nonEmpty(a.reference) || rec.reference !== a.reference) res.reasons.push("the approval reference is not the one recorded by PRV-02")
    if (!nonEmpty(rec.version) || rec.version !== cd.noticeVersion) res.reasons.push("the notice version differs from the approved version")
  }
  // (e) a valid publication state: effective date is real and not in the future
  const eff = ctx.calendarDay(cd.effectiveOn)
  if (eff === null) res.reasons.push("the effective date is missing or not a real date")
  else if (eff > ctx.asOfDay) res.reasons.push("the notice is not yet effective")
  if (!nonEmpty(cd.noticeVersion)) res.reasons.push("the notice has no version")
  const evd = cd.inputs.find((i: unknown) => isObj(i) && i.inputId === "effective-date-version")
  if (isObj(evd) && typeof evd.value === "string" && (!evd.value.includes(String(cd.noticeVersion)) || !evd.value.includes(String(cd.effectiveOn)))) res.reasons.push("the effective date and version input does not state this version and date")
}

/** Every string reachable inside a value (depth-limited, cycle-safe), so a rendered or declared field cannot hide Migori in a nested class-data object. */
function stringsIn(v: unknown, out: string[] = [], depth = 0): string[] {
  if (typeof v === "string") out.push(v)
  else if (depth < 8 && Array.isArray(v)) for (const x of v) stringsIn(x, out, depth + 1)
  else if (depth < 8 && isObj(v)) for (const x of Object.values(v)) stringsIn(x, out, depth + 1)
  return out
}

function migoriProblems(ctx: ClassCtx, res: ClassResult) {
  // Migori County may appear ONLY as a coverage input on the Rongo page, for EVERY page class. Every rendered or declared surface
  // is scanned: section ids, headings, body and claim statements; the manifest title and description (which become the H1, metadata
  // and JSON-LD name); the verified coverage areas; the location NAP fields (the LocalBusiness JSON-LD name, street address and locality
  // and the branch designation); and every string in the class data (facts, sources, statements, links, privacy inputs).
  // The Rongo NAP is exempt from the coverage requirement because it must equal what the ledger attests for that office (the office
  // record itself is named Migori); on every other page a NAP naming Migori is refused.
  const r = ctx.record
  const isRongo = ctx.kind === "location" && ctx.slug === "rongo"
  const areas = isObj(r.verifiedCoverage) && Array.isArray(r.verifiedCoverage.areas) ? r.verifiedCoverage.areas : []
  const text: string[] = []
  for (const s of ctx.sections) if (isObj(s)) text.push(String(s.id ?? ""), String(s.heading ?? ""), ...(Array.isArray(s.body) ? s.body.map(String) : []), ...stringsIn(s.claims))
  if (ctx.entry && typeof ctx.entry.title === "string") text.push(ctx.entry.title)
  if (ctx.entry && typeof ctx.entry.description === "string") text.push(ctx.entry.description)
  text.push(...stringsIn(r.classData))
  const nap = ctx.kind === "location" && isObj(r.nap) ? stringsIn([r.nap.displayName, r.nap.branchDesignation, r.nap.streetAddress, r.nap.locality]) : []
  const mentionsInText = text.some((t) => /migori/i.test(t))
  const migoriInAreas = areas.some((a: unknown) => typeof a === "string" && /migori/i.test(a))
  const migoriInNap = nap.some((t) => /migori/i.test(t))
  if (!mentionsInText && !migoriInAreas && !migoriInNap) return
  if (!isRongo) return void res.reasons.push("only the Rongo page may mention Migori")
  if (mentionsInText && !migoriInAreas) res.reasons.push("Migori County is mentioned but is not in the verified coverage areas of the Rongo page")
}

// ---------------------------------------------------------------------------------------------------- entry point
/** Class-specific checks. Returns reasons (any reason blocks publication), extra evidence ids the gate must also require, and extra evidence scopes. */
export function classEvaluate(ctx: ClassCtx): ClassResult {
  const res: ClassResult = { reasons: [], needs: [], scopes: [] }
  const { kind, record: r } = ctx
  const policy = Object.hasOwn(PAGE_CLASSES, kind) ? PAGE_CLASSES[kind] : undefined
  if (!policy) return { ...res, reasons: ["kind is not a known page kind"] }
  migoriProblems(ctx, res)
  if (kind === "location" || kind === "service") return res
  const cd = r.classData
  if (!isObj(cd) || cd.classification !== policy.classification) {
    res.reasons.push("class data is missing or of the wrong classification")
    return res
  }
  const a = r.approval
  if (policy.mandatoryCompliance && (!isObj(a) || !isObj(a.complianceReview))) res.reasons.push(`${kind} pages require a compliance review`)
  if (isObj(a) && isObj(a.complianceReview) && isObj(a.editorialReview) && a.complianceReview.reviewedBy === a.editorialReview.reviewedBy) res.reasons.push("the compliance reviewer must be a different person from the editorial reviewer")
  const publicPath = typeof r.publicPath === "string" ? r.publicPath : ""
  if (kind !== "privacy") {
    linkProblems(cd.links, kind, publicPath, res)
    textHygiene(ctx.sections, res)
  }
  {
    if (kind === "about") {
      const subjects = isObj(cd.sectionSubjects) ? (cd.sectionSubjects as Record<string, string>) : null
      if (!subjects) res.reasons.push("about sections are not classified")
      else for (const s of ctx.sections) if (isObj(s) && subjects[s.id] !== "company-profile" && subjects[s.id] !== "statutory-information") res.reasons.push(`section ${String(s.id)} is not classified as company profile or statutory information`)
      factProblems(cd.facts, ctx.sections, res, ["legal-entity", "regulatory-status", "client-relationship", "headcount", "staffed-office"], "company")
      sourceProblems(cd.sources, cd.statements, ctx.sections, res, kind, ctx.attestedOf)
      companyFactText(ctx.sections, Array.isArray(cd.facts) ? cd.facts : [], subjects, kind, res)
      statutoryText(ctx.sections, Array.isArray(cd.statements) ? cd.statements : [], subjects, kind, res)
    } else if (kind === "industry") {
      const linked = cd.linkedServices
      if (!isStringArray(linked)) res.reasons.push("linked services are malformed")
      else {
        for (const s of linked) {
          const p = `/services/${s}`
          const prim = primaryEvidence(p)
          if (!prim || !Object.hasOwn(REQUIRED_EVIDENCE, p)) res.reasons.push(`linked service ${s} is not a planned service`)
          else {
            res.needs.push(prim, "CMP-05")
            res.scopes.push(`service:${s}`)
          }
        }
        if (new Set(linked).size !== linked.length) res.reasons.push("a linked service is listed twice")
      }
      factProblems(cd.facts, ctx.sections, res, ["sector-experience", "client-relationship", "headcount", "staffed-office", "legal-entity", "regulatory-status"], `industry:${ctx.slug}`)
      companyFactText(ctx.sections, Array.isArray(cd.facts) ? cd.facts : [], null, kind, res)
    } else if (kind === "insight") {
      sourceProblems(cd.sources, cd.statements, ctx.sections, res, kind, ctx.attestedOf)
      companyFactText(ctx.sections, [], null, kind, res)
      statutoryText(ctx.sections, Array.isArray(cd.statements) ? cd.statements : [], null, kind, res)
    } else if (kind === "privacy") {
      privacyProblems(ctx, res)
      for (const i of PRIVACY_REQUIRED_INPUTS) res.needs.push(i.evidenceId)
      res.needs.push("PRV-01", "PRV-02")
    }
  }
  return res
}
