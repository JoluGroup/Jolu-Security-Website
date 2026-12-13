// Release 05, insights lane: provenance of every statement of law, regulation or licensing in the four guides. Each statement is
// bound to a source address, the section read, a retrieval date and a verification status. The sources could not be read verbatim
// when the drafts were written, so every statement is UNVERIFIED and the gate (class rule: an unverified source or statement keeps
// the page draft) refuses every guide until a human verifies the statements. Fixtures only: nothing touches the real ledger.
import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "../..")
const C = await import("../helpers/class-world.mjs")
const I = await import("@/lib/seo/records/insights")
const P = await import("@/lib/seo/insight-provenance")
const { STATUTORY_AUTHORITIES } = await import("@/lib/seo/class-rules")
const { INSIGHT_CODES } = await import("@/lib/seo/page-classes")

const RECORDS = I.INSIGHT_PAGE_RECORDS
const clone = (x) => JSON.parse(JSON.stringify(x))
const codeOf = (slug) => Object.entries(INSIGHT_CODES).find(([, v]) => v === slug)[0]
function world(record, edit, { verified = true } = {}) {
  const md = I.INSIGHT_METADATA_DRAFTS[record.slug]
  const sources = record.classData.sources.map((s) => ({ ...s, verification: verified ? "verified" : "unverified" }))
  const statements = record.classData.statements.map((s) => ({ ...s, verification: verified ? "verified" : "unverified" }))
  const w = C.classWorld(record.publicPath, { sections: clone(record.sections), title: md.title, description: md.description, classData: { sources, statements, links: [...record.classData.links] }, extraEvidence: sources.map((s) => s.evidenceId) })
  for (const s of sources) w.deps.ledger.find((e) => e.id === s.evidenceId).attested = { sourceId: s.sourceId, citation: s.citation, authority: s.authority }
  for (const id of w.record.sections.flatMap((s) => s.evidenceIds)) if (!w.deps.ledger.some((e) => e.id === id)) w.deps.ledger.push(C.entry(id, {}))
  if (edit) edit(w)
  return C.finalize(w)
}
const reasons = (w) => C.evalWorld(w).reasons

describe("each regulatory statement carries provenance", () => {
  for (const r of RECORDS) {
    it(`${r.slug}: every statement has exactly one complete provenance entry and none is orphaned`, () => {
      assert.ok(r.classData.statements.length >= 1, "every guide states at least the regulator relationship it relies on")
      assert.deepEqual(P.provenanceProblems(r.classData, P.INSIGHT_PROVENANCE[r.slug]), [])
      for (const p of P.INSIGHT_PROVENANCE[r.slug]) {
        assert.match(p.sourceUrl, /^https:\/\/(?:www\.psra\.go\.ke|new\.kenyalaw\.org|kenyalaw\.org)\//)
        assert.ok(p.provision.length > 10)
        assert.equal(p.retrievedOn, "2026-12-01")
        assert.ok(["VERIFIED-FROM-SOURCE", "UNVERIFIED"].includes(p.status))
        assert.ok(p.note.length > 20)
      }
    })
    it(`${r.slug}: sources use an allowed authority, a source evidence id (10 and up) of this guide, and unique ids`, () => {
      const code = codeOf(r.slug)
      const ids = new Set()
      for (const s of r.classData.sources) {
        assert.ok(STATUTORY_AUTHORITIES.includes(s.authority), s.authority)
        assert.match(s.evidenceId, new RegExp(`^INS-${code}-(\\d{2})$`))
        assert.ok(Number(s.evidenceId.slice(-2)) >= 10, s.evidenceId)
        assert.ok(!ids.has(s.sourceId) && !ids.has(s.evidenceId))
        ids.add(s.sourceId)
        ids.add(s.evidenceId)
      }
    })
    it(`${r.slug}: every statement sentence appears verbatim, as a whole sentence, in its section`, () => {
      for (const st of r.classData.statements) {
        const sec = r.sections.find((s) => s.id === st.sectionId)
        assert.ok(sec, st.statementId)
        assert.ok(sec.evidenceIds.some((id) => r.classData.sources.some((s) => s.evidenceId === id)), "the section cites its source evidence")
        assert.ok(sec.body.some((p) => p.includes(st.statement)), st.statementId)
        assert.match(st.statement, /[.]$/)
        assert.equal((st.statement.match(/[.?!]/g) ?? []).length, 1, "one sentence")
      }
    })
  }
  it("the current drafts are all UNVERIFIED because no source text could be read verbatim", () => {
    for (const r of RECORDS) {
      assert.ok(P.unverifiedStatements(r.slug).length === r.classData.statements.length, r.slug)
      assert.ok(r.classData.statements.every((s) => s.verification === "unverified"))
      assert.ok(r.classData.sources.every((s) => s.verification === "unverified"))
      assert.ok(P.INSIGHT_PROVENANCE[r.slug].every((p) => p.readAs !== "verbatim-source-text" && p.status === "UNVERIFIED"))
    }
  })
  it("a provenance gap is detected: missing entry, orphan, bad URL, no date, no provision, wrong evidence id", () => {
    const r = RECORDS[1]
    const prov = clone(P.INSIGHT_PROVENANCE[r.slug])
    const cases = [
      ["missing entry", (p) => p.slice(1), /has 0 provenance/],
      ["orphan", (p) => [...p, { ...p[0], statementId: "NOPE" }], /has no statement/],
      ["http url", (p) => { p[0].sourceUrl = "http://www.psra.go.ke/faq/"; return p }, /not an https URL/],
      ["no date", (p) => { p[0].retrievedOn = ""; return p }, /no retrieval date/],
      ["no provision", (p) => { p[0].provision = " "; return p }, /no section or title/],
      ["wrong evidence", (p) => { p[0].evidenceId = "INS-VPL-77"; return p }, /evidence id differs/],
      ["unknown status", (p) => { p[0].status = "MAYBE"; return p }, /unknown verification status/],
    ]
    for (const [name, f, re] of cases) assert.ok(P.provenanceProblems(r.classData, f(clone(prov))).some((x) => re.test(x)), name)
  })
  it("verified cannot be claimed without reading the source text, and a flag cannot be flipped without the provenance", () => {
    const r = RECORDS[0]
    const prov = clone(P.INSIGHT_PROVENANCE[r.slug])
    prov[0].status = "VERIFIED-FROM-SOURCE"
    assert.ok(P.provenanceProblems(r.classData, prov).some((x) => /verbatim source text was not read/.test(x)))
    const flagged = clone(r.classData)
    flagged.statements[0].verification = "verified"
    assert.ok(P.provenanceProblems(flagged, P.INSIGHT_PROVENANCE[r.slug]).some((x) => /disagree/.test(x)))
    const srcFlip = clone(r.classData)
    srcFlip.sources[0].verification = "verified"
    assert.ok(P.provenanceProblems(srcFlip, P.INSIGHT_PROVENANCE[r.slug]).some((x) => /source verification/.test(x)))
  })
})

describe("a guide cannot publish until a human verifies its statements", () => {
  for (const r of RECORDS) {
    it(`${r.slug}: even with every ledger entry present and attested, the unverified statements keep it draft`, () => {
      const w = world(r, null, { verified: false })
      const why = reasons(w)
      assert.equal(C.publishes(w), false)
      assert.ok(why.some((x) => /unverified/.test(x)), JSON.stringify(why))
      assert.ok(why.every((x) => /unverified|no verified statement bound/.test(x)), `only the verification is missing: ${JSON.stringify(why)}`)
    })
    it(`${r.slug}: once the statements and sources are verified (fixture), the guide publishes`, () => {
      assert.equal(C.publishes(world(r)), true)
    })
    it(`${r.slug}: any single unverified statement, or unverified source, refuses`, () => {
      for (const i of r.classData.statements.keys()) assert.equal(C.publishes(world(r, (w) => { w.record.classData.statements[i].verification = "unverified" })), false, `statement ${i}`)
      for (const i of r.classData.sources.keys()) assert.equal(C.publishes(world(r, (w) => { w.record.classData.sources[i].verification = "unverified" })), false, `source ${i}`)
    })
    it(`${r.slug}: dropping a statement leaves a sentence of law unbound and refuses; so does a missing source or source evidence`, () => {
      const LAW = /\b(?:psra|private security regulat\w*|licen[cs]\w*|registration|registered|accredit\w*|complian\w*|legal\w*|laws?|statut\w*|act|regulations?|mandatory|permits?)\b/i
      for (const [i, st] of r.classData.statements.entries()) {
        const w = world(r, (x) => { x.record.classData.statements.splice(i, 1) })
        if (LAW.test(st.statement)) assert.ok(reasons(w).some((x) => /no verified statement bound/.test(x)), `statement ${i}`)
        // whichever way the statement is worded, dropping it without its provenance is caught by the consistency check
        assert.ok(P.provenanceProblems(w.record.classData, P.INSIGHT_PROVENANCE[r.slug]).some((x) => /has no statement/.test(x)), `provenance orphan ${i}`)
      }
      const noSrc = world(r, (x) => { x.record.classData.sources = [] })
      assert.equal(C.publishes(noSrc), false)
      const noEv = world(r, (x) => { x.deps.ledger = x.deps.ledger.filter((e) => e.id !== r.classData.sources[0].evidenceId) })
      assert.equal(C.publishes(noEv), false)
    })
    it(`${r.slug}: editing a statement sentence or its attested source values refuses`, () => {
      const st0 = r.classData.statements[0]
      const edited = world(r, (x) => { const sec = x.record.sections.find((s) => s.id === st0.sectionId); sec.body = sec.body.map((p) => p.replace(st0.statement, st0.statement.replace(/\.$/, " in all cases."))) })
      assert.equal(C.publishes(edited), false)
      const mism = world(r, (x) => { x.deps.ledger.find((e) => e.id === r.classData.sources[0].evidenceId).attested = { sourceId: "OTHER", citation: "x", authority: "Kenya Law" } })
      assert.equal(C.publishes(mism), false)
    })
    it(`${r.slug}: an extra sentence of law outside any statement is refused`, () => {
      const w = world(r, (x) => { x.record.sections[1].body = [...x.record.sections[1].body, "The Act requires every security company to display its licence at its office entrance at all times."] })
      assert.ok(reasons(w).some((x) => /no verified statement bound/.test(x)))
    })
  }
  it("every sentence that mentions law, regulation, licensing or the regulator is a bound statement (independent scan)", () => {
    const WORDS = /\b(?:psra|private security regulat\w*|licen[cs]\w*|registration|registered|accredit\w*|complian\w*|legal\w*|laws?|lawful\w*|statut\w*|act|acts|regulations?|mandatory|penalt\w*|fines?|offences?|permits?)\b/i
    for (const r of RECORDS) {
      const statements = new Set(r.classData.statements.map((s) => s.statement))
      for (const s of r.sections) for (const p of s.body) for (const sentence of p.match(/[^.?!]+[.?!]*/g)) {
        const t = sentence.trim()
        if (WORDS.test(t)) assert.ok(statements.has(t), `${r.slug}/${s.id}: unbound sentence: ${t}`)
      }
    }
  })
  it("no statement speaks about the company: the regulatory statements are about the regulator and the Act only", () => {
    for (const r of RECORDS) for (const st of r.classData.statements) assert.ok(!/\b(?:jolu|we|our|us)\b/i.test(st.statement), st.statementId)
  })
})

describe("provenance is documented", () => {
  const doc = readFileSync(path.join(ROOT, "docs/seo/insights-sources-r05.md"), "utf8")
  it("the sources document lists every statement id, its source address, the retrieval date and its status", () => {
    for (const r of RECORDS) for (const p of P.INSIGHT_PROVENANCE[r.slug]) {
      assert.ok(doc.includes(p.statementId), p.statementId)
      assert.ok(doc.includes(p.sourceUrl), p.sourceUrl)
    }
    assert.ok(doc.includes("2026-12-01"))
    assert.ok(/UNVERIFIED/.test(doc))
  })
  it("the lane document names the keyword rows, the evidence ids and the open decisions", () => {
    const lane = readFileSync(path.join(ROOT, "docs/seo/insights-r05.md"), "utf8")
    for (const id of ["KW-293", "KW-294", "KW-295", "KW-296", "KW-299", "KW-311"]) assert.ok(lane.includes(id), id)
    for (const r of RECORDS) for (const s of r.classData.sources) assert.ok(lane.includes(s.evidenceId), s.evidenceId)
  })
})
