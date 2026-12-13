// Release 05, lane PRIV: the typed privacy draft/record, its refusal conditions and its publication agreement.
// Approved behaviour uses ISOLATED FIXTURES only (tests/helpers/class-world.mjs); the real ledger, manifest and records stay empty.
import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "../..")
const C = await import("../helpers/class-world.mjs")
const D = await import("@/lib/seo/privacy-draft")
const G = await import("@/lib/seo/publication-gate")
const L = await import("@/lib/seo/links")
const PN = await import("@/lib/seo/privacy-notice")
const RG = await import("@/lib/seo/release-gates")
const RR = await import("../helpers/route-render.mjs")
const { PRIVACY_REQUIRED_INPUTS, REQUIRED_EVIDENCE } = await import("@/lib/seo/publication-requirements")
const { PLACEHOLDER_MARKERS } = await import("@/lib/seo/class-rules")
const { buildPageJsonLd } = await import("@/lib/seo/page-json-ld")
const { PRIVACY_PAGE_RECORDS } = await import("@/lib/seo/records/privacy")
const { defaultDeps } = await import("@/lib/seo/publication-deps")
const docDraft = readFileSync(path.join(ROOT, "docs/privacy/privacy-notice-draft.md"), "utf8")
const P = "/privacy"
const fxOf = (w) => ({ records: [w.record], deps: w.deps })

describe("the typed draft", () => {
  it("covers every required input exactly once, all UNRESOLVED, each with its evidence id and marker", () => {
    assert.deepEqual(D.PRIVACY_DRAFT_INPUTS.map((i) => i.inputId), PRIVACY_REQUIRED_INPUTS.map((i) => i.id))
    for (const [i, spec] of PRIVACY_REQUIRED_INPUTS.entries()) {
      const inp = D.PRIVACY_DRAFT_INPUTS[i]
      assert.equal(inp.status, "UNRESOLVED")
      assert.equal(inp.evidenceId, spec.evidenceId)
      assert.match(inp.marker, /^\[\[VERIFY: /)
      assert.ok(inp.owner.length > 0)
    }
    assert.ok(PRIVACY_REQUIRED_INPUTS.some((i) => i.id === "cookies-analytics-state" && i.evidenceId === "PRV-24"), "cookies/analytics/consent state is a required input")
    assert.deepEqual(D.PRIVACY_DRAFT_APPROVALS.map((a) => [a.evidenceId, a.status]), [["PRV-01", "UNRESOLVED"], ["PRV-02", "UNRESOLVED"]])
  })
  it("every required input names the draft topic it came from and the named inputs from the task are all present", () => {
    const ids = PRIVACY_REQUIRED_INPUTS.map((i) => i.id)
    for (const need of ["controller-identity", "privacy-contact", "odpc-registration", "mailbox-access-and-retention", "mailbox-provider", "processor-regions", "processor-terms", "legal-basis", "marketing-practice", "data-subject-rights", "cookies-analytics-state"]) assert.ok(ids.includes(need), need)
  })
  it("the draft text is the existing draft's content: every [[VERIFY marker in the module appears verbatim in the docs file", () => {
    const text = D.PRIVACY_DRAFT_SECTIONS.flatMap((s) => s.body).join("\n")
    const markers = text.match(/\[\[VERIFY[^\]]*\]\]/g) ?? []
    assert.ok(markers.length >= 10)
    for (const m of markers) assert.ok(docDraft.includes(m), m)
    for (const phrase of ["for 10 minutes", "up to 30 seconds", "sets no cookies of its own", "consent banner that does not exist yet", "We do not store enquiries in a website database"]) {
      assert.ok(text.includes(phrase) && docDraft.includes(phrase), phrase)
    }
  })
  it("carries no invented company fact: no legal entity, licence, client, headcount or office wording outside the VERIFY markers", () => {
    const text = D.PRIVACY_DRAFT_SECTIONS.flatMap((s) => [s.heading, ...s.body]).join("\n").replace(/\[\[VERIFY[^\]]*\]\]/g, "")
    assert.ok(!/\b(?:ltd|plc|licen[cs]ed|psra[- ]licen|kra pin|guards? on duty|\d+ years)\b/i.test(text))
    assert.ok(!/KES|Ksh|\bdiscount\b|\bcheapest\b/i.test(text))
  })
  it("the draft digest is a 64-hex value computed by the gate's own function and changes with any one-character edit", () => {
    const d = D.privacyDraftDigest()
    assert.match(d, /^[0-9a-f]{64}$/)
    assert.equal(d, G.noticeTextDigest(D.PRIVACY_DRAFT_SECTIONS))
    const edited = D.PRIVACY_DRAFT_SECTIONS.map((s, i) => (i === 0 ? { ...s, heading: `${s.heading}.` } : s))
    assert.notEqual(G.noticeTextDigest(edited), d)
  })
})

describe("the draft is never publishable while anything is open", () => {
  it("blockers list unresolved inputs, approvals, markers and the gate's own refusal", () => {
    const b = D.privacyDraftBlockers()
    assert.equal(D.isPrivacyDraftPublishable(), false)
    for (const spec of PRIVACY_REQUIRED_INPUTS) assert.ok(b.some((x) => x.includes(spec.id)), spec.id)
    assert.ok(b.some((x) => /PRV-01/.test(x)) && b.some((x) => /PRV-02/.test(x)))
    assert.ok(b.some((x) => /unresolved-input marker/.test(x)))
    assert.ok(b.some((x) => /placeholder marker/.test(x)), "the gate itself refuses on the markers")
  })
  it("the gate refuses the draft candidate even with a fully valid ledger and manifest, because of the markers and missing approval", () => {
    const w = C.classWorld(P)
    const cand = D.privacyDraftCandidate()
    const r = G.evaluatePublication(cand, w.deps)
    assert.equal(r.published, false)
    assert.ok(r.reasons.some((x) => /placeholder marker/.test(x)))
  })
  it("the real record is an unpublished placeholder with no prose and the real registries are empty", () => {
    assert.equal(PRIVACY_PAGE_RECORDS.length, 1)
    const r = PRIVACY_PAGE_RECORDS[0]
    assert.deepEqual([r.status, r.sections.length, r.approval, r.classData], ["unpublished", 0, null, null])
    assert.deepEqual(defaultDeps().ledger, [])
    assert.deepEqual(defaultDeps().manifest, [])
    assert.equal(PN.isPrivacyNoticePublished(), false)
  })
})

describe("approved fixture: every channel agrees", () => {
  it("publishes with sitemap, link target and no JSON-LD in agreement; unpublished state agrees too", async () => {
    const w = C.classWorld(P)
    const fx = fxOf(w)
    assert.equal(C.publishes(w), true)
    assert.deepEqual(G.publishedPagePaths(fx.records, fx.deps), [P])
    assert.deepEqual(L.sitemapPaths(fx.records, fx.deps), [P])
    assert.equal(PN.privacyNoticeHref(fx.records, fx.deps), P)
    assert.equal(PN.isPrivacyNoticePublished(fx.records, fx.deps), true)
    assert.equal(buildPageJsonLd(G.getPublishedPage("privacy", "privacy", fx.records, fx.deps)), null)
    const r = await RR.renderRoute("app/privacy/page.tsx", fx)
    assert.equal(r.status, 200)
    assert.ok(!r.html.includes("application/ld+json"))
    const closed = C.classWorld(P)
    closed.record.status = "unpublished"
    assert.deepEqual(L.sitemapPaths([closed.record], closed.deps), [])
    assert.equal(PN.privacyNoticeHref([closed.record], closed.deps), null)
  })
  it("the approved text digest binds PRV-02 to the exact text: every paragraph and the heading, edited by one character, refuses", () => {
    const base = C.classWorld(P)
    const n = base.record.sections[0].body.length
    const edits = [["heading", (s) => { s.heading = `${s.heading}.` }], ["trailing space", (s) => { s.body[n - 1] += " " }]]
    for (let i = 0; i < n; i++) edits.push([`paragraph ${i} one character`, (s) => { s.body[i] = s.body[i].replace(/\.$/, ";") }], [`paragraph ${i} case`, (s) => { s.body[i] = s.body[i].replace(/^(.)/, (c) => c.toUpperCase() === c ? c.toLowerCase() : c.toUpperCase()) }])
    for (const [name, edit] of edits) {
      const w = C.classWorld(P)
      edit(w.record.sections[0])
      C.finalize(w)
      const r = C.evalWorld(w)
      assert.equal(r.published, false, name)
      assert.ok(r.reasons.some((x) => /approved notice text differs/.test(x)), `${name}: ${r.reasons.join("; ")}`)
    }
  })
  it("each of the 14 inputs refuses when its evidence entry is missing, and when its value is absent from the text", () => {
    for (const i of PRIVACY_REQUIRED_INPUTS) {
      const w = C.classWorld(P)
      w.deps.ledger = w.deps.ledger.filter((e) => e.id !== i.evidenceId)
      C.finalize(w)
      assert.equal(C.publishes(w), false, i.id)
      const x = C.classWorld(P)
      x.record.classData.inputs = x.record.classData.inputs.filter((y) => y.inputId !== i.id)
      C.finalize(x)
      assert.equal(C.publishes(x), false, i.id)
    }
  })
  const REFUSALS = [
    ["a [[VERIFY marker remains in the text", (w) => { w.record.sections[0].body.push("The retention period is [[VERIFY: months]] and is described further in this notice for visitors.") }, /placeholder marker/],
    ["no named authorised approver (PRV-01)", (w) => { C.setEntry(w, "PRV-01", { attested: null }) }, /no named authorised approver/],
    ["approver role not authorised", (w) => { C.setEntry(w, "PRV-01", { attested: { approverName: "Test Owner, CEO", approverRole: "Intern" } }); w.record.classData.approverRole = "Intern" }, /not an authorised role/],
    ["approver not the one named in PRV-01", (w) => { w.record.approval.approvedBy = "Another Person" }, /not by the authorised approver/],
    ["PRV-02 digest does not match", (w) => { C.setEntry(w, "PRV-02", { attested: { reference: "TEST-PRV-APR-1", noticeDigest: "b".repeat(64), version: "1.0" } }) }, /approved notice text differs/],
    ["PRV-02 digest missing", (w) => { C.setEntry(w, "PRV-02", { attested: { reference: "TEST-PRV-APR-1", version: "1.0" } }) }, /approved notice text differs/],
    ["no approval reference", (w) => { w.record.approval.reference = "" }, /reference/],
    ["unverifiable reference (differs from PRV-02)", (w) => { w.record.approval.reference = "INVENTED-1" }, /reference is not the one recorded/],
    ["approval record absent from the ledger (PRV-02)", (w) => { w.deps.ledger = w.deps.ledger.filter((e) => e.id !== "PRV-02") }, /PRV-02/],
    ["status not approved", (w) => { w.record.status = "unpublished" }, /./],
    ["effective date in the future", (w) => { w.record.classData.effectiveOn = "2026-12-31" }, /not yet effective/],
    ["effective date invalid", (w) => { w.record.classData.effectiveOn = "soon" }, /effective date/],
    ["version missing", (w) => { w.record.classData.noticeVersion = "" }, /version/],
    ["not in the manifest", (w) => { w.deps.manifest = [] }, /manifest/],
    ["compliance review missing", (w) => { w.record.approval.complianceReview = null }, /compliance review/],
  ]
  for (const [name, edit, why] of REFUSALS) {
    it(`refuses: ${name}; the helpers report unavailable and no link is offered`, () => {
      const w = C.classWorld(P)
      edit(w)
      C.finalize(w)
      const r = C.evalWorld(w)
      assert.equal(r.published, false)
      assert.ok(r.reasons.some((x) => why.test(x)), r.reasons.join("; "))
      assert.equal(PN.privacyNoticeState([w.record], w.deps), "unavailable")
      assert.equal(PN.privacyNoticeHref([w.record], w.deps), null)
      assert.deepEqual(L.sitemapPaths([w.record], w.deps), [])
    })
  }
  for (const m of ["[[VERIFY: x]]", "TODO", "TBD", "{{x}}", "[insert company name]", "lorem ipsum", "XXX", "pending confirmation", "____"]) {
    it(`an input value holding the marker ${JSON.stringify(m)} refuses`, () => {
      const w = C.classWorld(P, { values: { "legal-basis": `responding to an enquiry ${m}` } })
      assert.equal(C.publishes(w), false)
      assert.equal(PN.privacyNoticeHref([w.record], w.deps), null)
    })
  }
  it("a placeholder in the manifest title or description refuses", () => {
    for (const k of ["title", "description"]) {
      const w = C.classWorld(P)
      w.deps.manifest[0] = { ...w.deps.manifest[0], [k]: "Notice [[VERIFY: wording]] for visitors" }
      C.rebind(w)
      assert.equal(C.publishes(w), false, k)
    }
  })
  it("every canonical evidence id of /privacy (PRV-01, PRV-02, PRV-11..24) is required: removing any one refuses", () => {
    assert.equal(REQUIRED_EVIDENCE[P].length, 16)
    for (const id of REQUIRED_EVIDENCE[P]) {
      const w = C.classWorld(P)
      w.deps.ledger = w.deps.ledger.filter((e) => e.id !== id)
      C.finalize(w)
      assert.equal(C.publishes(w), false, id)
    }
  })
  it("PLACEHOLDER_MARKERS catches every marker the draft uses", () => {
    for (const m of D.PRIVACY_DRAFT_INPUTS.map((i) => i.marker)) assert.ok(PLACEHOLDER_MARKERS.test(m), m)
  })
})

describe("production gate PRG-01 stays tied to the notice state", () => {
  const verified = RG.PRODUCTION_RELEASE_GATE.map((x) => ({ ...x, status: "VERIFIED", verifiedBy: "Test Verifier", verifiedOn: "2026-11-18", reference: "TEST-REF" }))
  it("real state: PRG-01 blocks even when every item is hand-marked VERIFIED", () => {
    assert.ok(PN.releaseBlockers(verified).some((b) => /^PRG-01/.test(b)))
    assert.ok(PN.releaseBlockers().some((b) => /^PRG-01/.test(b)))
  })
  it("approved fixture: PRG-01 no longer blocks (when verified); refused fixture: it blocks again", () => {
    const w = C.classWorld(P)
    assert.ok(!PN.releaseBlockers(verified, [w.record], w.deps).some((b) => /^PRG-01/.test(b)))
    w.record.approval.reference = ""
    assert.ok(PN.releaseBlockers(verified, [w.record], w.deps).some((b) => /^PRG-01/.test(b)))
    const pending = RG.PRODUCTION_RELEASE_GATE
    assert.ok(PN.releaseBlockers(pending, [C.classWorld(P).record], C.classWorld(P).deps).some((b) => /^PRG-01/.test(b)), "a pending PRG-01 still blocks")
  })
})
