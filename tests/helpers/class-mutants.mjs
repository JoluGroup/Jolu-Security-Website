// Mutation definitions for the Release 05 gate extension (see tests/seo/class-gate-mutation.test.mjs for how they run).
// Mirrors tests/helpers/gate-mutants.mjs: each mutant makes ONE edit to a copy of production source and must be killed by a
// "rejects:" case of tests/helpers/class-world.mjs (a case the gate must refuse but the mutant lets through). Three kinds:
//  - hand-written mutants for the class registry, the requirements tables, the gate's manifest bindings and the regexes;
//  - AUTOMATIC reason-deletion mutants: every `res.reasons.push(...)` in lib/seo/class-rules.ts is removed in turn, so a new
//    refusal added without a test fails the suite (a surviving auto mutant is listed in AUTO_EQUIVALENT with a reason, or is a gap);
//  - property mutants (killBy "accepts"): weakening that makes a good page refused; counted separately.
import { readFileSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "../..")
export const GATE = "lib/seo/publication-gate.ts"
export const RULES = "lib/seo/class-rules.ts"
export const REQS = "lib/seo/publication-requirements.ts"
export const CLASSES = "lib/seo/page-classes.ts"
const M = (name, file, from, to, extra = {}) => ({ name, file, edits: [[from, to]], ...extra })
export const TRACE = (id) => `globalThis.__mutHit("${id}")`

/** Finds every `needle(` call in `src` and returns [start, end) of the whole call (balanced parentheses, strings skipped). */
export function callRanges(src, needle) {
  const out = []
  for (let i = src.indexOf(needle); i !== -1; i = src.indexOf(needle, i + 1)) {
    let j = i + needle.length
    let depth = 1
    while (j < src.length && depth > 0) {
      const c = src[j]
      if (c === '"' || c === "'" || c === "`") {
        const q = c
        j++
        while (j < src.length && src[j] !== q) { if (src[j] === "\\") j++; j++ }
      } else if (c === "(") depth++
      else if (c === ")") depth--
      j++
    }
    out.push([i, j])
  }
  return out
}

const read = (f) => readFileSync(path.join(ROOT, f), "utf8")
const rulesSrc = read(RULES)
/** One mutant per refusal in class-rules.ts: the push is replaced by a no-op that traces its execution. */
export const AUTO = callRanges(rulesSrc, "res.reasons.push(").map(([a, b], n) => {
  const text = rulesSrc.slice(a, b)
  const label = text.replace(/\s+/g, " ").slice(18, 110)
  return { name: `auto #${n}: ${label}`, file: RULES, auto: n, trace: `A${n}`, edits: [[text, `(${TRACE(`A${n}`)}, void 0)`, rulesSrc.slice(0, a).split(text).length - 1]] }
})

export const MUTANTS = [
  // ---- manifest bindings (gate)
  M("binding: content digest not compared", GATE, "if (b.content !== contentDigest(r, entry))", "if (false)"),
  M("binding: approval digest not compared", GATE, "if (b.approval !== approvalDigest(r.approval))", "if (false)"),
  M("binding: evidence digest not compared", GATE, "if (b.evidence !== evidenceDigest(deps.ledger, [...evidence]))", "if (false)"),
  M("binding: as-of floor not enforced", GATE, "if (floor === null || floor > asOfDay)", "if (false)"),
  M("binding: as-of floor off by one day", GATE, "floor === null || floor > asOfDay)", "floor === null || floor > asOfDay + 1)"),
  M("binding: required for no class", GATE, "PAGE_CLASSES[r.kind as PageKind]?.manifestBindingRequired === true", "false"),
  M("binding: not enforced when present", GATE, "} else if (isObj(b)) {", "} else if (false) {"),
  M("binding: shape not validated (some instead of every)", GATE, "[m.bindings.content, m.bindings.approval, m.bindings.evidence].every(", "[m.bindings.content, m.bindings.approval, m.bindings.evidence].some("),
  M("binding: digests not checked for format", GATE, "typeof x === \"string\" && DIGEST.test(x))", "typeof x === \"string\")"),
  M("binding: as-of date not checked for a real date", GATE, "&& calendarDay(m.bindings.asOfNotBefore) !== null)", ")"),
  M("binding: indexable flag type not checked", GATE, 'if (m.indexable !== undefined && typeof m.indexable !== "boolean") reasons.push("manifest indexable flag is malformed")', ""),
  M("binding: manifest entry drops its bindings", GATE, "...(m.bindings !== undefined ? { bindings: m.bindings } : {}) }", "}"),
  M("digest: class data not part of the reviewed content", GATE, "...(isClassPageKind(r.kind) ? { kind: r.kind, classData: classDataText(r.classData) } : {}),", ""),
  M("digest: indexable flag not part of the reviewed content", GATE, "...(entry && typeof entry.indexable === \"boolean\" ? { indexable: entry.indexable } : {}),", ""),
  M("approval digest is constant", GATE, "return sha256Hex(stableStringify(approval ?? null))", 'return sha256Hex("x")'),
  M("approval digest ignores the approval", GATE, "return sha256Hex(stableStringify(approval ?? null))", "return sha256Hex(stableStringify(null))"),
  M("evidence digest is constant", GATE, "return sha256Hex(stableStringify(list))", 'return sha256Hex("x")'),
  M("evidence digest ignores the ledger entries", GATE, "(Array.isArray(ledger) ? ledger : []).find((e) => isObj(e) && e.id === id) ?? null", "null"),
  // ---- class integration (gate)
  M("class rules never called", GATE, "const cls = classEvaluate({ kind: r.kind, slug, record: r, sections, entry, asOfDay, calendarDay, attestedOf })", "const cls = { reasons: [] as string[], needs: [] as string[], scopes: [] as string[] }"),
  M("class reasons dropped", GATE, "reasons.push(...cls.reasons)", ""),
  M("class evidence needs dropped", GATE, "      needed.add(id)\n      classNeeds.add(id)", "      classNeeds.add(id)"),
  { ...M("class scopes dropped (linked service evidence out of scope)", GATE, "for (const sc of cls.scopes) classScopes.add(sc)", ""), killBy: "accepts" },
  M("class evidence scope bypass ignores the scope list", GATE, "if (classNeeds.has(id) && classScopes.has(req.scope))", "if (classNeeds.has(id))"),
  M("class evidence scope bypass ignores the id", GATE, "if (classNeeds.has(id) && classScopes.has(req.scope))", "if (classScopes.has(req.scope))"),
  M("every class page requires the phone", GATE, "PAGE_CLASSES[r.kind as PageKind]?.showsPhone !== false && (", "true && (", { killBy: "accepts" }),
  M("no class page requires the phone", GATE, "PAGE_CLASSES[r.kind as PageKind]?.showsPhone !== false && (", "false && ("),
  { ...M("insight page scope is not its own", GATE, '`${r.kind}:${slug}` : "company"', '`industry:${slug}` : "company"'), killBy: "accepts" },
  { ...M("industry and insight pages are company scoped", GATE, '? `${r.kind}:${slug}` : "company"', '? "company" : "company"'), killBy: "accepts" },
  M("class slug from the path wrong", GATE, "slug = slugOfPath(r.publicPath)", 'slug = r.publicPath.split("/")[2] ?? ""', { killBy: "accepts" }),
  M("class planned paths not accepted", GATE, "|| CLASS_PLANNED_PATHS.includes(r.plannedPath))", "|| false)", { killBy: "accepts" }),
  M("class route files not accepted", GATE, "const ROUTE_FILE = /^app\\/(?:(?:services|locations|industries|insights)\\/[a-z0-9]+(?:-[a-z0-9]+)*|about|privacy)\\/page\\.tsx$/", "const ROUTE_FILE = /^app\\/(?:(?:services|locations)\\/[a-z0-9]+(?:-[a-z0-9]+)*)\\/page\\.tsx$/", { killBy: "accepts" }),
  M("class public paths not accepted", GATE, "const PATH = /^(?:\\/(?:services|locations|industries|insights)\\/[a-z0-9]+(?:-[a-z0-9]+)*|\\/about|\\/privacy)$/", "const PATH = /^\\/(?:services|locations)\\/[a-z0-9]+(?:-[a-z0-9]+)*$/", { killBy: "accepts" }),
  M("known slugs of the classes empty", GATE, "return isClassPageKind(kind) ? CLASS_SLUGS[kind] : []", "return []", { killBy: "accepts" }),
  M("topic words never neutral (statutory text becomes a claim)", GATE, "if (TOPIC_SCAN !== null) text = neutraliseTopicTerms(text, TOPIC_SCAN)", "", { killBy: "accepts" }),
  { ...M("topic scan not set per section", GATE, "TOPIC_SCAN = topicScanFor(r, isObj(s) && typeof s.id === \"string\" ? s.id : null)", ""), killBy: "accepts" },
  // ---- class registry and requirements tables
  M("about needs no compliance review (registry)", CLASSES, 'about: { kind: "about", prefix: "/about", singleton: true, classification: "company-about", mandatoryCompliance: true', 'about: { kind: "about", prefix: "/about", singleton: true, classification: "company-about", mandatoryCompliance: false'),
  M("industry needs no compliance review (registry)", CLASSES, 'classification: "industry-sector", mandatoryCompliance: true', 'classification: "industry-sector", mandatoryCompliance: false'),
  M("insight needs no compliance review (registry)", CLASSES, 'classification: "statutory-insight", mandatoryCompliance: true', 'classification: "statutory-insight", mandatoryCompliance: false'),
  M("privacy needs no compliance review (registry)", CLASSES, 'classification: "privacy-notice", mandatoryCompliance: true', 'classification: "privacy-notice", mandatoryCompliance: false'),
  M("about needs no manifest bindings (registry)", CLASSES, 'classification: "company-about", mandatoryCompliance: true, showsPhone: true, manifestBindingRequired: true', 'classification: "company-about", mandatoryCompliance: true, showsPhone: true, manifestBindingRequired: false'),
  M("industry needs no manifest bindings (registry)", CLASSES, 'classification: "industry-sector", mandatoryCompliance: true, showsPhone: true, manifestBindingRequired: true', 'classification: "industry-sector", mandatoryCompliance: true, showsPhone: true, manifestBindingRequired: false'),
  M("insight needs no manifest bindings (registry)", CLASSES, 'classification: "statutory-insight", mandatoryCompliance: true, showsPhone: true, manifestBindingRequired: true', 'classification: "statutory-insight", mandatoryCompliance: true, showsPhone: true, manifestBindingRequired: false'),
  M("privacy needs no manifest bindings (registry)", CLASSES, 'classification: "privacy-notice", mandatoryCompliance: true, showsPhone: false, manifestBindingRequired: true', 'classification: "privacy-notice", mandatoryCompliance: true, showsPhone: false, manifestBindingRequired: false'),
  M("about shows no phone (registry)", CLASSES, 'classification: "company-about", mandatoryCompliance: true, showsPhone: true', 'classification: "company-about", mandatoryCompliance: true, showsPhone: false'),
  M("privacy shows the phone (registry)", CLASSES, "showsPhone: false, manifestBindingRequired: true", "showsPhone: true, manifestBindingRequired: true", { killBy: "accepts" }),
  M("insight classification wrong (registry)", CLASSES, 'classification: "statutory-insight"', 'classification: "company-about"', { killBy: "accepts" }),
  M("canonical evidence of /about reduced", REQS, '"/about": [...CONTENT_COMMON, "ABT-01", "ABT-02"],', '"/about": [...CONTENT_COMMON, "ABT-01"],'),
  M("industry evidence drops the compliance sign-off", REQS, "const industry = (code: string) => [...CONTENT_COMMON, `IND-${code}-01`, `IND-${code}-02`] as const", "const industry = (code: string) => [...CONTENT_COMMON, `IND-${code}-01`] as const"),
  M("insight evidence drops the compliance sign-off", REQS, "const insight = (code: string) => [...CONTENT_COMMON, `INS-${code}-01`, `INS-${code}-02`] as const", "const insight = (code: string) => [...CONTENT_COMMON, `INS-${code}-01`] as const"),
  M("industry evidence drops the sector scope entry", REQS, "const industry = (code: string) => [...CONTENT_COMMON, `IND-${code}-01`, `IND-${code}-02`] as const", "const industry = (code: string) => [...CONTENT_COMMON, `IND-${code}-02`] as const"),
  M("class evidence drops the common phone and content entries", REQS, '"/about": [...CONTENT_COMMON, "ABT-01", "ABT-02"],', '"/about": ["ABT-01", "ABT-02"],'),
  M("privacy input table loses one input", REQS, '  { id: "legal-basis", evidenceId: "PRV-16", label: "Legal basis under the Data Protection Act, 2019 approved by counsel", draftRef: "P5" },\n', ""),
  M("privacy input table loses the effective date input", REQS, '  { id: "effective-date-version", evidenceId: "PRV-23", label: "Effective date and version of the notice", draftRef: "draft: changes" },\n', ""),
  M("privacy approver roles accept an intern", REQS, 'deepFreeze(["Director", "Data Protection Officer", "Legal counsel", "Chief Executive Officer"])', 'deepFreeze(["Director", "Data Protection Officer", "Legal counsel", "Chief Executive Officer", "Intern"])'),
  M("privacy approver roles empty", REQS, 'deepFreeze(["Director", "Data Protection Officer", "Legal counsel", "Chief Executive Officer"])', "deepFreeze([])", { killBy: "accepts" }),
  M("evidence scope of ABT and PRV ids is not company", REQS, 'if (/^(ABT|PRV)-\\d{2}$/.test(id)) return "company"', 'if (/^(ABT|PRV)-\\d{2}$/.test(id)) return "office:nairobi"', { killBy: "accepts" }),
  M("industry evidence scope maps every code to construction", REQS, "return `industry:${INDUSTRY_CODES[n[1] as keyof typeof INDUSTRY_CODES]}`", 'return "industry:construction"'),
  M("insight evidence scope maps every code to one article", REQS, "return `insight:${INSIGHT_CODES[i[1] as keyof typeof INSIGHT_CODES]}`", 'return "insight:how-to-choose-a-security-company-in-kenya"'),
  M("industry evidence ids have no scope", REQS, 'const n = /^IND-(CON|COM|RES|HOS)-\\d{2}$/.exec(id)', "const n = null as RegExpExecArray | null", { killBy: "accepts" }),
  M("insight evidence ids have no scope", REQS, 'const i = /^INS-(HCS|VPL|CGH|CCI)-\\d{2}$/.exec(id)', "const i = null as RegExpExecArray | null", { killBy: "accepts" }),
  // ---- class-rules: vocabularies and patterns
  M("topic words include adjectival claims (statutory)", RULES, "const TOPIC_STATUTORY = /\\b(?:psra|licen[cs]es?|licen[cs]ing|registration|compliance|certificates?)\\b/gi", "const TOPIC_STATUTORY = /\\b(?:psra|licen[cs]\\w*|registration|compliance|certificates?)\\b/gi"),
  M("topic words include adjectival claims (privacy)", RULES, "const TOPIC_PRIVACY = /\\b(?:psra|licen[cs]es?|licen[cs]ing|registration|registered|compliance|certificates?)\\b/gi", "const TOPIC_PRIVACY = /\\b(?:psra|licen[cs]\\w*|registration|registered|compliance|certificates?)\\b/gi"),
  M("topic words empty (statutory)", RULES, "const TOPIC_STATUTORY = /\\b(?:psra|licen[cs]es?|licen[cs]ing|registration|compliance|certificates?)\\b/gi", "const TOPIC_STATUTORY = /(?!)/gi", { killBy: "accepts" }),
  M("topic words empty (privacy)", RULES, "const TOPIC_PRIVACY = /\\b(?:psra|licen[cs]es?|licen[cs]ing|registration|registered|compliance|certificates?)\\b/gi", "const TOPIC_PRIVACY = /(?!)/gi", { killBy: "accepts" }),
  M("topic scan applies to every about section", RULES, 'record.classData.sectionSubjects[sectionId] === "statutory-information" ? "statutory" : null', '"statutory"'),
  M("topic scan not applied to insights", RULES, 'if (kind === "insight") return "statutory"', "if (kind === \"insight\") return null", { killBy: "accepts" }),
  M("topic scan not applied to privacy", RULES, 'if (kind === "privacy") return "privacy"', 'if (kind === "privacy") return null', { killBy: "accepts" }),
  M("topic scan applied to services", RULES, 'if (kind === "insight") return "statutory"', 'if (kind === "insight" || kind === "service") return "statutory"'),
  M("self reference pattern removed", RULES, "const SELF_REFERENCE = /\\b(?:jolu(?:\\s+security)?|we|our|ours|us|ourselves)\\b/i", "const SELF_REFERENCE = /(?!)/i"),
  M("self reference pattern drops 'we'", RULES, "(?:jolu(?:\\s+security)?|we|our|ours|us|ourselves)", "(?:jolu(?:\\s+security)?|our|ours|us|ourselves)"),
  M("self reference pattern drops 'our'", RULES, "(?:jolu(?:\\s+security)?|we|our|ours|us|ourselves)", "(?:jolu(?:\\s+security)?|we|ours|us|ourselves)"),
  M("statutory pattern removed", RULES, "const STATUTORY_PATTERN = /", "const STATUTORY_PATTERN = /(?!)/i\nconst UNUSED_STATUTORY = /"),
  M("statutory pattern drops licence wording", RULES, "|licen[cs]\\w*|permits?|", "|permits?|"),
  M("statutory pattern drops act and regulation wording", RULES, "const STATUTORY_PATTERN = /\\b(?:acts?|regulations?|statut\\w*|legislation|", "const STATUTORY_PATTERN = /\\b(?:statut\\w*|"),
  M("url pattern removed", RULES, "const URL_OR_PATH = /https?:\\/\\/|\\bwww\\.|(?:^|[\\s(])\\/(?:services|locations|industries|insights|about|privacy)(?:\\/|\\b)/i", "const URL_OR_PATH = /(?!)/i"),
  M("url pattern drops internal paths", RULES, "|\\bwww\\.|(?:^|[\\s(])\\/(?:services|locations|industries|insights|about|privacy)(?:\\/|\\b)/i", "|\\bwww\\./i"),
  M("url pattern drops schemes", RULES, "const URL_OR_PATH = /https?:\\/\\/|\\bwww\\.|", "const URL_OR_PATH = /\\bwww\\.|"),
  M("placeholder pattern removed", RULES, "export const PLACEHOLDER_MARKERS = /", "export const PLACEHOLDER_MARKERS = /(?!)/i\nconst UNUSED_MARKERS = /"),
  M("placeholder pattern drops ]]", RULES, "= /\\[\\[|\\]\\]|\\[\\s*verify\\b|", "= /\\[\\[|\\[\\s*verify\\b|"),
  M("placeholder pattern drops TODO", RULES, "\\bTODO\\b|", ""),
  M("placeholder pattern drops TBD", RULES, "\\bTBD\\b|", ""),
  M("placeholder pattern drops FIXME", RULES, "\\bFIXME\\b|", ""),
  M("placeholder pattern drops XXX", RULES, "\\bXXX+\\b|", ""),
  M("placeholder pattern drops lorem ipsum", RULES, "lorem ipsum|", ""),
  M("placeholder pattern drops {{", RULES, "\\{\\{|\\}\\}|", ""),
  M("placeholder pattern drops the bracketed insert forms", RULES, "|\\[(?:insert|to be (?:confirmed|supplied|added)|name|date|address|company)[^\\]]*\\]", ""),
  M("placeholder pattern drops the angle placeholder", RULES, "|<[^<>]{0,40}\\bplaceholder\\b[^<>]{0,40}>", ""),
  M("placeholder pattern drops pending wording", RULES, "|\\b(?:pending|awaiting) (?:confirmation|verification|legal|management)\\b", ""),
  M("placeholder pattern drops underscores", RULES, "|_{3,}/i", "/i"),
  M("placeholder pattern drops 'verify:'", RULES, "\\bverify\\s*:|", ""),
  M("fact pattern removed: legal entity", RULES, '{ category: "legal-entity", pattern: /', '{ category: "legal-entity", pattern: /(?!)/i, unused: /'),
  M("fact pattern removed: regulatory status", RULES, '{ category: "regulatory-status", pattern: /', '{ category: "regulatory-status", pattern: /(?!)/i, unused: /'),
  M("fact pattern removed: client relationship", RULES, '{ category: "client-relationship", pattern: /', '{ category: "client-relationship", pattern: /(?!)/i, unused: /'),
  M("fact pattern removed: headcount", RULES, '{ category: "headcount", pattern: /', '{ category: "headcount", pattern: /(?!)/i, unused: /'),
  M("fact pattern removed: staffed office", RULES, '{ category: "staffed-office", pattern: /', '{ category: "staffed-office", pattern: /(?!)/i, unused: /'),
  M("fact pattern removed: sector experience", RULES, '{ category: "sector-experience", pattern: /', '{ category: "sector-experience", pattern: /(?!)/i, unused: /'),
  // ---- class-rules: logic
  M("compliance review not mandatory", RULES, "if (policy.mandatoryCompliance && (!isObj(a) || !isObj(a.complianceReview)))", "if (false)"),
  M("compliance review may be the editor", RULES, "a.complianceReview.reviewedBy === a.editorialReview.reviewedBy", "false"),
  M("links not validated outside privacy", RULES, "  if (kind !== \"privacy\") {\n    linkProblems(cd.links, kind, publicPath, res)\n    textHygiene(ctx.sections, res)\n  }", "  if (kind !== \"privacy\") {\n    textHygiene(ctx.sections, res)\n  }"),
  M("text hygiene not applied", RULES, "  if (kind !== \"privacy\") {\n    linkProblems(cd.links, kind, publicPath, res)\n    textHygiene(ctx.sections, res)\n  }", "  if (kind !== \"privacy\") {\n    linkProblems(cd.links, kind, publicPath, res)\n  }"),
  M("link known set accepts any path", RULES, "if (!known.has(l) || kindOfPath(l) === null)", "if (false)"),
  M("link kind not checked", RULES, "if (!known.has(l) || kindOfPath(l) === null)", "if (!known.has(l))", { equivalent: true }),
  M("self link allowed", RULES, "else if (l === publicPath)", "else if (false)"),
  M("duplicate links allowed", RULES, "if (seen.has(l)) res.reasons.push", "if (false) res.reasons.push"),
  M("facts of company text not bound to the same category", RULES, "inSection.filter((f) => f.category === span.category)", "inSection"),
  M("facts of other sections cover this section", RULES, "const inSection = facts.filter((f) => isObj(f) && f.sectionId === s.id)", "const inSection = facts.filter((f) => isObj(f))"),
  M("fact windows ignore position (any fact in the paragraph covers every span)", RULES, "return spans.length >= 0 && windows.some", "return windows.some", { skip: true }),
  M("coverage ignores the span end", RULES, "return windows.some((w) => span.from >= w.from && span.to <= w.to)", "return windows.some((w) => span.from >= w.from)"),
  M("coverage ignores the span start", RULES, "return windows.some((w) => span.from >= w.from && span.to <= w.to)", "return windows.some((w) => span.to <= w.to)"),
  M("sentences keep leading spaces (a statement cannot cover a sentence)", RULES, "const lead = m[0].length - m[0].trimStart().length", "const lead = 0", { killBy: "accepts" }),
  M("statutory sentences not detected", RULES, "const m = STATUTORY_PATTERN.exec(s.text)\n    if (m) out.push", "const m = null as RegExpExecArray | null\n    if (m) out.push"),
  M("about statutory check applies to every about section", RULES, 'if (kind === "about" && subjects?.[s.id] !== "statutory-information") continue', "", { killBy: "accepts" }),
  M("statutory sections of about not exempt from first person", RULES, "if (statutory || kind === \"insight\") {", "if (false) {"),
  M("insights not exempt from first person", RULES, 'if (statutory || kind === "insight") {', "if (statutory) {"),
  M("about facts may be of any category", RULES, '"staffed-office"], "company")', '"staffed-office", "sector-experience"], "company")'),
  M("about facts ignore the allowed categories", RULES, "if (!rule || !allowed.includes(f.category)) {", "if (!rule) {"),
  M("fact scope not enforced", RULES, "if (!rule.scope(id, pageScope)) res.reasons.push", "if (false) res.reasons.push"),
  M("sector facts may cite any sector's evidence", RULES, "scope: (id, pageScope) => expectedScope(id) === pageScope || companyScoped(id)", "scope: (id) => /^IND-(CON|COM|RES|HOS)-\\d{2}$/.test(id) || companyScoped(id)"),
  M("fact evidence not required by the gate", RULES, "        res.needs.push(id)\n        const sc = expectedScope(id)", "        const sc = expectedScope(id)"),
  M("fact evidence scopes not granted", RULES, "if (sc && sc !== \"company\") res.scopes.push(sc)", "", { killBy: "accepts" }),
  M("legal entity fact needs no COM-01", RULES, '(ids.includes("COM-01") ? null :', "(true ? null :"),
  M("regulatory status fact needs no licence evidence", RULES, "(ids.some((i) => LICENCE_EVIDENCE.includes(i)) ? null :", "(true ? null :"),
  M("staffed office fact needs no office record", RULES, '(ids.some((i) => /^OFF-(NBO|NAK|RON)-01$/.test(i)) ? null :', "(true ? null :"),
  M("fact statement need not be in the section", RULES, "if (!sec || !isStringArray(sec.body) || !sec.body.some((p) => p.includes(f.statement))) res.reasons.push", "if (false) res.reasons.push"),
  M("statement need not be in the section", RULES, "if (!sec || !isStringArray(sec.body) || !sec.body.some((p) => p.includes(st.statement))) res.reasons.push", "if (false) res.reasons.push"),
  M("source authority not checked", RULES, "if (!STATUTORY_AUTHORITIES.includes(s.authority)) res.reasons.push", "if (false) res.reasons.push"),
  M("statutory authorities include anyone", RULES, 'export const STATUTORY_AUTHORITIES: readonly string[] = Object.freeze([\n  "Parliament of Kenya",', 'export const STATUTORY_AUTHORITIES: readonly string[] = Object.freeze([\n  "A Blog",\n  "An Anonymous Forum",\n  "Parliament of Kenya",'),
  M("source evidence reserved ids allowed", RULES, 'else if (kind === "insight" && Number(s.evidenceId.slice(-2)) < 10)', "else if (false)"),
  M("source evidence class not checked", RULES, "if (!evidenceCode.test(s.evidenceId)) res.reasons.push", "if (false) res.reasons.push"),
  M("source not compared with its attested values", RULES, "if (!isObj(att) || att.sourceId !== s.sourceId || att.citation !== s.citation || att.authority !== s.authority)", "if (false)"),
  M("source attested authority not compared", RULES, "|| att.authority !== s.authority)", ")"),
  M("source attested citation not compared", RULES, "|| att.citation !== s.citation", ""),
  M("source evidence not required by the gate", RULES, "    else res.needs.push(s.evidenceId)", "    else void 0"),
  M("privacy inputs may be unresolved", RULES, "if (hits.length !== 1) {", "if (false) {"),
  M("privacy input evidence id not checked", RULES, "if (inp.evidenceId !== spec.evidenceId) res.reasons.push", "if (false) res.reasons.push"),
  M("privacy input value not compared with the ledger", RULES, "if (!isObj(att) || att.value !== inp.value) res.reasons.push", "if (false) res.reasons.push"),
  M("privacy input value need not be in the text", RULES, "if (!joined.includes(inp.value)) res.reasons.push", "if (false) res.reasons.push"),
  M("privacy placeholder markers ignored in inputs", RULES, "if (!nonEmpty(inp.value) || textProblem(inp.value) || PLACEHOLDER_MARKERS.test(inp.value))", "if (!nonEmpty(inp.value) || textProblem(inp.value))"),
  M("privacy placeholder markers ignored in the text", RULES, "for (const t of rendered) if (PLACEHOLDER_MARKERS.test(t))", "for (const t of rendered) if (false)"),
  M("privacy placeholder markers ignored in the manifest", RULES, "const rendered = [...text, String(ctx.entry?.title ?? \"\"), String(ctx.entry?.description ?? \"\")]", "const rendered = [...text]"),
  M("privacy placeholder markers ignored in the manifest title", RULES, "const rendered = [...text, String(ctx.entry?.title ?? \"\"), String(ctx.entry?.description ?? \"\")]", "const rendered = [...text, String(ctx.entry?.description ?? \"\")]"),
  M("privacy placeholder markers ignored in the manifest description", RULES, "const rendered = [...text, String(ctx.entry?.title ?? \"\"), String(ctx.entry?.description ?? \"\")]", "const rendered = [...text, String(ctx.entry?.title ?? \"\")]"),
  M("privacy approver not compared with PRV-01", RULES, "if (!isObj(a) || a.approvedBy !== approver.approverName)", "if (false)"),
  M("privacy approver role vocabulary not checked", RULES, "if (!PRIVACY_APPROVER_ROLES.includes(String(approver.approverRole)))", "if (false)"),
  M("privacy recorded approver role not compared", RULES, "if (cd.approverRole !== approver.approverRole)", "if (false)"),
  M("privacy notice digest not compared", RULES, "if (rec.noticeDigest !== noticeTextDigest(ctx.sections))", "if (false)"),
  M("privacy approval reference not compared", RULES, "if (!isObj(a) || !nonEmpty(a.reference) || rec.reference !== a.reference)", "if (false)"),
  M("privacy approval reference only compared when present", RULES, "if (!isObj(a) || !nonEmpty(a.reference) || rec.reference !== a.reference)", "if (!isObj(a) || rec.reference !== a.reference)"),
  M("privacy version not compared", RULES, "if (!nonEmpty(rec.version) || rec.version !== cd.noticeVersion)", "if (false)"),
  M("privacy future effective date accepted", RULES, "else if (eff > ctx.asOfDay) res.reasons.push", "else if (false) res.reasons.push"),
  M("privacy effective date off by one day", RULES, "else if (eff > ctx.asOfDay)", "else if (eff > ctx.asOfDay + 1)"),
  M("privacy notice version input not tied to the version", RULES, "!evd.value.includes(String(cd.noticeVersion)) ||", ""),
  M("privacy notice date input not tied to the date", RULES, "|| !evd.value.includes(String(cd.effectiveOn)))", ")"),
  M("privacy digest ignores headings", RULES, 'parts.push(String(s.heading ?? ""), ...(Array.isArray(s.body) ? s.body.map(String) : []))', "parts.push(...(Array.isArray(s.body) ? s.body.map(String) : []))"),
  M("privacy digest ignores bodies", RULES, 'parts.push(String(s.heading ?? ""), ...(Array.isArray(s.body) ? s.body.map(String) : []))', 'parts.push(String(s.heading ?? ""))'),
  M("industry linked service evidence not required", RULES, '            res.needs.push(prim, "CMP-05")', "            void 0"),
  M("industry linked service legal confirmation not required", RULES, 'res.needs.push(prim, "CMP-05")', "res.needs.push(prim)"),
  M("industry linked service scope not granted", RULES, "            res.scopes.push(`service:${s}`)", "            void 0", { killBy: "accepts" }),
  M("industry linked service scope wrong", RULES, "res.scopes.push(`service:${s}`)", "res.scopes.push(`service:cctv-installation`)", { killBy: "accepts" }),
  M("industry duplicate linked services allowed", RULES, "if (new Set(linked).size !== linked.length) res.reasons.push", "if (false) res.reasons.push"),
  M("industry linked services type not checked", RULES, "if (!isStringArray(linked)) res.reasons.push", "if (false) res.reasons.push"),
  M("industry linked service existence not checked", RULES, "if (!prim || !Object.hasOwn(REQUIRED_EVIDENCE, p)) res.reasons.push", "if (false) res.reasons.push"),
  M("rongo may mention migori without coverage", RULES, "if (mentionsInText && !migoriInAreas) res.reasons.push", "if (false) res.reasons.push"),
  M("other pages may mention migori", RULES, 'if (!isRongo) return void res.reasons.push("only the Rongo page may mention Migori")', "if (!isRongo) return"),
  M("migori mention not detected", RULES, "const mentionsInText = text.some((t) => /migori/i.test(t))", "const mentionsInText = text.some((t) => /migori/.test(t))"),
  M("migori mention check skipped", RULES, "if (!mentionsInText && !migoriInAreas && !migoriInNap) return", "if (true) return"),
  M("migori in manifest title not scanned", RULES, "if (ctx.entry && typeof ctx.entry.title === \"string\") text.push(ctx.entry.title)", ""),
  M("migori in manifest description not scanned", RULES, "if (ctx.entry && typeof ctx.entry.description === \"string\") text.push(ctx.entry.description)", ""),
  M("migori in coverage areas not refused on other pages", RULES, "if (!mentionsInText && !migoriInAreas && !migoriInNap) return", "if (!mentionsInText && !migoriInNap) return"),
  M("migori in the NAP not refused on other pages", RULES, "const migoriInNap = nap.some((t) => /migori/i.test(t))", "const migoriInNap = false"),
  M("migori in the NAP not scanned (street address and locality)", RULES, "r.nap.streetAddress, r.nap.locality]) : []", "]) : []"),
  M("migori in the NAP display name not scanned", RULES, "stringsIn([r.nap.displayName, r.nap.branchDesignation,", "stringsIn([r.nap.branchDesignation,"),
  M("migori in class data not scanned", RULES, "  text.push(...stringsIn(r.classData))\n", ""),
  M("migori in a section heading not scanned", RULES, 'String(s.heading ?? ""), ...(Array.isArray(s.body) ? s.body.map(String) : []), ...stringsIn(s.claims))', "...(Array.isArray(s.body) ? s.body.map(String) : []), ...stringsIn(s.claims))"),
  M("migori in a section id not scanned", RULES, 'text.push(String(s.id ?? ""), String(s.heading', "text.push(String(s.heading"),
  M("migori in a section body not scanned", RULES, '...(Array.isArray(s.body) ? s.body.map(String) : []), ...stringsIn(s.claims))', "...stringsIn(s.claims))"),
  M("migori not checked for class pages", RULES, "  migoriProblems(ctx, res)\n  if (kind === \"location\" || kind === \"service\") return res", "  if (kind === \"location\" || kind === \"service\") { migoriProblems(ctx, res); return res }"),
  M("migori not checked for service pages", RULES, "  migoriProblems(ctx, res)\n  if (kind === \"location\" || kind === \"service\") return res", "  if (kind !== \"service\") migoriProblems(ctx, res)\n  if (kind === \"location\" || kind === \"service\") return res"),
  M("migori not checked for location pages", RULES, "  migoriProblems(ctx, res)\n  if (kind === \"location\" || kind === \"service\") return res", "  if (kind !== \"location\") migoriProblems(ctx, res)\n  if (kind === \"location\" || kind === \"service\") return res"),
  M("class data classification not checked", RULES, "if (!isObj(cd) || cd.classification !== policy.classification) {", "if (!isObj(cd)) {", { equivalent: true }),
  M("class data presence not checked", RULES, "if (!isObj(cd) || cd.classification !== policy.classification) {", "if (false) {"),
  M("about sections need no classification", RULES, 'if (isObj(s) && subjects[s.id] !== "company-profile"', 'if (isObj(s) && false && subjects[s.id] !== "company-profile"'),
  M("privacy rules not run", RULES, "      privacyProblems(ctx, res)\n", ""),
  M("insight sources not checked", RULES, "    } else if (kind === \"insight\") {\n      sourceProblems(cd.sources, cd.statements, ctx.sections, res, kind, ctx.attestedOf)", "    } else if (kind === \"insight\") {"),
  M("about sources not checked", RULES, '      sourceProblems(cd.sources, cd.statements, ctx.sections, res, kind, ctx.attestedOf)\n      companyFactText(ctx.sections, Array.isArray(cd.facts) ? cd.facts : [], subjects, kind, res)', '      companyFactText(ctx.sections, Array.isArray(cd.facts) ? cd.facts : [], subjects, kind, res)'),
  M("about company facts not checked", RULES, "      companyFactText(ctx.sections, Array.isArray(cd.facts) ? cd.facts : [], subjects, kind, res)\n", ""),
  M("industry company facts not checked", RULES, "      companyFactText(ctx.sections, Array.isArray(cd.facts) ? cd.facts : [], null, kind, res)\n", ""),
  M("insight statutory text not checked", RULES, "      statutoryText(ctx.sections, Array.isArray(cd.statements) ? cd.statements : [], null, kind, res)\n", ""),
  M("about statutory text not checked", RULES, "      statutoryText(ctx.sections, Array.isArray(cd.statements) ? cd.statements : [], subjects, kind, res)\n", ""),
  M("insight company facts not checked", RULES, "      companyFactText(ctx.sections, [], null, kind, res)\n", ""),
  { name: "privacy approver and approval record required nowhere", edits: [
    ['"/privacy": ["PRV-01", "PRV-02", ...PRIVACY_REQUIRED_INPUTS.map((i) => i.evidenceId)],', '"/privacy": [...PRIVACY_REQUIRED_INPUTS.map((i) => i.evidenceId)],', undefined, REQS],
    ['      res.needs.push("PRV-01", "PRV-02")', "", undefined, RULES]] },
].filter((m) => !m.skip)

/**
 * Mutants of a pure helper that the case table cannot observe through a page verdict. Each is killed by a direct check on the
 * mutated module (`check` returns true when it detects the mutant), and the unmutated module must pass the same check.
 */
export const UNIT = [
  { name: "topic replacement changes the length", file: RULES, edits: [['(m) => "x".repeat(m.length)', '(m) => "x"']], module: RULES,
    check: (m) => { const t = "A licence, the PSRA and registration of a certificate."; return m.neutraliseTopicTerms(t, "statutory").length !== t.length || m.neutraliseTopicTerms(t, "privacy").length !== t.length } },
  { name: "topic replacement keeps the topic words", file: RULES, edits: [['(m) => "x".repeat(m.length)', "(m) => m"]], module: RULES,
    check: (m) => /licen[cs]e/i.test(m.neutraliseTopicTerms("The licence is shown.", "statutory")) },
]

/**
 * Surviving mutants that are EQUIVALENT: the same inputs are refused by another independent check. Each carries a reason and a
 * tracer (the mutated code must execute during the run, so an unreachable mutant cannot hide here).
 */
export const EQUIVALENT = [
  { name: "migori in claim statements not scanned separately", file: RULES, trace: "Q16", edits: [["...stringsIn(s.claims))", `...(${TRACE("Q16")}, []))`]],
    reason: "a claim statement must appear verbatim inside a body paragraph of the same section (the generic gate refuses it otherwise), and every body paragraph is scanned, so the claim list adds no text the body scan does not already see." },
  { name: "rongo test does not require the location kind", file: RULES, trace: "Q17", edits: [['const isRongo = ctx.kind === "location" && ctx.slug === "rongo"', `const isRongo = (${TRACE("Q17")}, ctx.slug === "rongo")`]],
    reason: "the slug rongo is valid only for a location record (the gate matches the slug against the planned pages of the record's own kind, and no class or service has that slug), so the kind test adds no distinction." },
  { name: "migori NAP scan not limited to locations", file: RULES, trace: "Q18", edits: [['const nap = ctx.kind === "location" && isObj(r.nap)', `const nap = (${TRACE("Q18")}, true) && isObj(r.nap)`]],
    reason: "only location records carry a nap object (the types and the gate ignore it elsewhere), so scanning it for every kind finds the same set of strings." },
  { name: "link kind not checked", file: RULES, trace: "Q1", edits: [["if (!known.has(l) || kindOfPath(l) === null)", `if (!known.has(l) || (${TRACE("Q1")}, false))`]],
    reason: "known is the set of planned paths, and every planned path has a kind, so kindOfPath(l) is never null for a path that is in known." },
  { name: "class data classification not checked", file: RULES, trace: "Q2", edits: [["if (!isObj(cd) || cd.classification !== policy.classification) {", `if (!isObj(cd) || (${TRACE("Q2")}, false)) {`]],
    reason: "class data of another class lacks the fields this class then requires (facts, sections, linkedServices, sources, inputs), so each class's own checks refuse it; the classification string only gives a clearer first reason." },
  { name: "digest: class kind not part of the reviewed content", file: GATE, trace: "Q3", edits: [["{ kind: r.kind, classData: classDataText(r.classData) }", `{ kind: (${TRACE("Q3")}, undefined), classData: classDataText(r.classData) }`]],
    reason: "the digest already binds the public path, and a path determines its class (a path of one class is refused for any other kind), so the kind adds no distinction that the path does not." },
  { name: "unknown kind accepted by the gate check", file: GATE, trace: "Q5", edits: [['if (!isPageKind(r.kind)) reasons.push("kind is not a known page kind")', `if (!isPageKind(r.kind)) ${TRACE("Q5")}`]],
    reason: "classEvaluate refuses an unknown kind with the same reason and the gate runs it for every record, so the gate's own check is a second, independent refusal of the same input." },
  { name: "unknown kind accepted by the class rules", file: RULES, trace: "Q6", edits: [['if (!policy) return { ...res, reasons: ["kind is not a known page kind"] }', `if (!policy) { ${TRACE("Q6")}; return res }`]],
    reason: "the gate's own kind check refuses an unknown kind with the same reason, so the class rules' check is a second, independent refusal of the same input." },
  { name: "class path prefix not checked", file: GATE, trace: "Q7", edits: [['const prefix = isPageKind(r.kind) ? PAGE_CLASSES[r.kind].prefix : ""', `const prefix = (${TRACE("Q7")}, "/")`]],
    reason: "the path must equal the planned path of exactly one page of this kind (slug and plannedPath checks) and match the route-file mapping, so a path under another prefix is refused by those checks; the prefix test is a clearer first message." },
  { name: "route file pattern allows any folder", file: GATE, trace: "Q8", edits: [["const ROUTE_FILE = /^app\\/(?:(?:services|locations|industries|insights)\\/[a-z0-9]+(?:-[a-z0-9]+)*|about|privacy)\\/page\\.tsx$/", `const ROUTE_FILE = { test: (s: string) => (${TRACE("Q8")}, /^app\\/.*page\\.tsx$/.test(s)) }`]],
    reason: "the same condition also requires the route file to equal app/<publicPath>/page.tsx exactly, which is stricter than the pattern for every input, so the pattern adds no refusal." },
  { name: "topic scan not reset after an evaluation", file: GATE, trace: "Q9", edits: [["  } finally {\n    TOPIC_SCAN = null\n  }", `  } finally {\n    ${TRACE("Q9")}\n  }`]],
    reason: "evaluate sets the topic profile before it scans anything, so a profile left over from a previous call is always overwritten before use; the reset only removes a hazard for future callers of spansOf." },
  { name: "canonical evidence of /privacy drops PRV-01 and PRV-02 in the table only", file: REQS, trace: "Q10", edits: [['"/privacy": ["PRV-01", "PRV-02", ...PRIVACY_REQUIRED_INPUTS.map((i) => i.evidenceId)],', `"/privacy": [(${TRACE("Q10")}, "PRV-01"), ...PRIVACY_REQUIRED_INPUTS.map((i) => i.evidenceId)],`]],
    reason: "classEvaluate adds PRV-01 and PRV-02 to the needed evidence of every privacy record, so the gate requires them either way; the table entries are the documented canonical list (the joint removal from both places IS killed: see 'privacy approver and approval record required nowhere')." },
  { name: "privacy needs omit PRV-01 and PRV-02 in the class rules only", file: RULES, trace: "Q11", edits: [['      res.needs.push("PRV-01", "PRV-02")', `      ${TRACE("Q11")}`]],
    reason: "the canonical table of publication-requirements.ts already lists PRV-01 and PRV-02 for /privacy, so the gate requires them either way; the joint removal from both places is killed." },
  { name: "link known set drops the class routes", file: RULES, trace: "Q12", edits: [["const known = new Set([...classRoutePaths(), ...(Object.keys(REQUIRED_EVIDENCE) as string[])])", `const known = new Set([...(${TRACE("Q12")}, []), ...(Object.keys(REQUIRED_EVIDENCE) as string[])])`]],
    reason: "every class route is a key of REQUIRED_EVIDENCE, so the second set already contains the first." },
  { name: "statutory text only checked for verified statements", file: RULES, trace: "Q13", edits: [['x.sectionId === s.id && x.verification === "verified")', `x.sectionId === s.id && (${TRACE("Q13")}, true))`]],
    reason: "an unverified statement is refused by sourceProblems for every about and insight page, so letting it cover a sentence cannot publish anything." },
  { name: "insight company-fact check inside statutory text dropped", file: RULES, trace: "Q14", edits: [['if (kind === "insight") for (const span of factSpans(para))', `if (kind === "insight" && (${TRACE("Q14")}, false)) for (const span of factSpans(para))`]],
    reason: "companyFactText refuses every sentence of an insight that contains a first-person or company-name word; this check needs such a word within 80 characters of a fact span in the same paragraph, which is a subset of those sentences." },
  { name: "privacy empty version accepted", file: RULES, trace: "Q15", edits: [["if (!nonEmpty(rec.version) || rec.version !== cd.noticeVersion)", `if ((${TRACE("Q15")}, false) || rec.version !== cd.noticeVersion)`]],
    reason: "equality forces the attested version to equal cd.noticeVersion, and an empty cd.noticeVersion is refused separately by 'the notice has no version'." },
]
