// Release 05, lane r05-ind (workstream D): the /about draft. Real records stay UNPUBLISHED and the route answers 404; approved
// behaviour is proven only in isolated fixtures (tests/seo/about-industry-world.mjs on tests/helpers/class-world.mjs).
import { describe, it } from "node:test"
import assert from "node:assert/strict"

const W = await import("./about-industry-world.mjs")
const C = await import("../helpers/class-world.mjs")
const RR = await import("../helpers/route-render.mjs")
const G = await import("@/lib/seo/publication-gate")
const L = await import("@/lib/seo/links")
const { ABOUT_PAGE_RECORDS, ABOUT_SECTIONS, ABOUT_CLASS_DATA, ABOUT_METADATA_DRAFT, ABOUT_PENDING_COMPANY_CLAIMS } = await import("@/lib/seo/records/about")
const { SERVICES } = await import("@/lib/services")
const { REQUIRED_EVIDENCE } = await import("@/lib/seo/publication-requirements")
const { buildPageJsonLd } = await import("@/lib/seo/page-json-ld")

const TEXT = W.textOf(ABOUT_SECTIONS)
const reasonsOf = (w) => C.evalWorld(w).reasons
const body = (id) => ABOUT_SECTIONS.find((s) => s.id === id).body

describe("about draft: real world stays closed", () => {
  it("the record is an unpublished draft with no approval and the gate refuses it under the real empty ledger and manifest", () => {
    const [r] = ABOUT_PAGE_RECORDS
    assert.equal(r.publicPath, "/about")
    assert.equal(r.status, "unpublished")
    assert.equal(r.approval, null)
    assert.equal(G.evaluatePublication(r).published, false)
    assert.deepEqual(G.publishedPagePaths(), [])
    assert.equal(L.isLinkable("/about"), false)
  })
  it("the real route answers a genuine 404 for the page and its metadata", async () => {
    assert.deepEqual(await RR.renderRoute("app/about/page.tsx"), { status: 404 })
    assert.deepEqual(await RR.routeMetadata("app/about/page.tsx"), { status: 404 })
  })
  it("the draft stays unpublishable on its own: the unverified sources and statements keep it draft even with everything else approved", () => {
    const w = W.aboutWorld({ verify: false })
    const rs = reasonsOf(w)
    assert.ok(rs.some((x) => /is unverified/.test(x)), JSON.stringify(rs))
    assert.equal(C.publishes(w), false)
  })
})

describe("about draft: six sections, each classified", () => {
  it("has exactly the six required sections in order", () => {
    assert.deepEqual(ABOUT_SECTIONS.map((s) => s.id), ["overview", "group", "services", "footprint", "regulatory", "contact"])
  })
  it("classifies every section, and only the regulatory section is statutory information", () => {
    const sub = ABOUT_CLASS_DATA.sectionSubjects
    assert.deepEqual(Object.keys(sub).sort(), ABOUT_SECTIONS.map((s) => s.id).sort())
    for (const [id, v] of Object.entries(sub)) assert.equal(v, id === "regulatory" ? "statutory-information" : "company-profile", id)
  })
  it("answers first: the opening paragraph says what JOLU SECURITY is and offers", () => {
    assert.match(body("overview")[0], /^JOLU SECURITY is a security services business that offers /)
  })
})

describe("about draft: nothing about the company is invented", () => {
  it("states no legal entity, group, licence status or number, client, headcount, years, office or coverage claim", () => {
    const TEXT = W.textOf(ABOUT_SECTIONS.filter((s) => s.id !== "regulatory"))
    for (const re of [/\bjolu group\b/i, /\b(?:ltd|limited|plc|incorporated|registered)\b/i, /\blicen[cs]ed\b/i, /\b(?:psra|authority)[- ](?:approved|registered|licen[cs]ed)\b/i, /\bour (?:clients|customers|offices?|branches|guards|team)\b/i, /\b\d/, /\byears?\b/i, /\bnationwide|countrywide|across kenya\b/i, /\btrusted\b/i, /\bexperienc/i, /https?:|www\./i]) {
      assert.ok(!re.test(TEXT), String(re))
    }
  })
  it("carries no company fact: facts is empty and every pending company claim is awaiting management", () => {
    assert.deepEqual([...ABOUT_CLASS_DATA.facts], [])
    assert.ok(ABOUT_PENDING_COMPANY_CLAIMS.length >= 6)
    for (const c of ABOUT_PENDING_COMPANY_CLAIMS) {
      assert.equal(c.state, "awaiting-management", c.id)
      assert.ok(c.evidenceNeeded.length > 0, c.id)
    }
    for (const topic of [/group/i, /legal entity/i, /footprint/i, /licen[cs]e/i, /client/i, /headcount/i, /years/i]) assert.ok(ABOUT_PENDING_COMPANY_CLAIMS.some((c) => topic.test(c.topic)), String(topic))
  })
  it("group affiliation and footprint sections are buyer guidance, not claims about the company", () => {
    for (const id of ["group", "footprint"]) for (const p of body(id)) assert.ok(!/\bjolu\b/i.test(p), `${id}: ${p}`)
  })
  it("every pending claim that names evidence names ids the evidence model knows", () => {
    for (const c of ABOUT_PENDING_COMPANY_CLAIMS) for (const id of c.evidenceNeeded) assert.match(id, /^(?:ABT|COM|CMP|OFF)-(?:[A-Z]{3}-)?\d{2}$/, c.id)
  })
})

describe("about draft: services are described only at the level of the approved service descriptions", () => {
  it("names all seven services, and no more", () => {
    const names = SERVICES.map((s) => s.name)
    const para = body("services")
    for (const n of names) assert.ok(para.some((p) => p.startsWith(`${n} `)), n)
    assert.equal(para.filter((p) => names.some((n) => p.startsWith(`${n} `))).length, 7)
  })
  it("adds no capability beyond lib/services.ts (no hours, numbers, speed or licensing words in the service paragraphs)", () => {
    const names = SERVICES.map((x) => x.name)
    for (const p of body("services").filter((q) => names.some((n) => q.startsWith(`${n} `)))) assert.ok(!/\b(?:24|hours|within|minutes|licen[cs]|certif|trained|qualified|nationwide)\b/i.test(p), p)
  })
  it("links to the seven service pages (and offices) only through class data, so they render only when published", () => {
    for (const s of SERVICES) assert.ok(ABOUT_CLASS_DATA.links.includes(`/services/${s.id === "k9-unit" ? "k9-unit-services" : s.id}`), s.id)
    const w = W.aboutWorld()
    const r = C.evalWorld(w)
    assert.equal(r.published, true, JSON.stringify(r.reasons))
  })
})

describe("about draft: statutory information is separate from claims about JOLU SECURITY", () => {
  const st = ABOUT_CLASS_DATA.statements
  it("every statutory sentence is an UNVERIFIED draft statement bound to an unverified source", () => {
    assert.ok(st.length >= 3)
    for (const s of st) assert.equal(s.verification, "unverified", s.statementId)
    for (const s of ABOUT_CLASS_DATA.sources) assert.equal(s.verification, "unverified", s.sourceId)
    for (const s of st) assert.ok(body("regulatory").some((p) => p.includes(s.statement)), s.statementId)
  })
  it("the regulatory section never speaks about the company or in the first person", () => {
    for (const p of body("regulatory")) assert.ok(!/\b(?:jolu|we|our|ours|us)\b/i.test(p), p)
  })
  it("no statutory wording appears outside the regulatory section", () => {
    for (const s of ABOUT_SECTIONS.filter((x) => x.id !== "regulatory")) for (const p of s.body) assert.ok(!/\b(?:psra|licen[cs]\w*|private security regulat\w*|act\b|registration|complian\w*|legal\w*|law)\b/i.test(p), `${s.id}: ${p}`)
  })
  it("only authoritative sources are named, and no licence status or number is stated", () => {
    for (const s of ABOUT_CLASS_DATA.sources) assert.ok(["Kenya Law", "Private Security Regulatory Authority"].includes(s.authority))
    assert.ok(!/\b(?:licen[cs]e (?:number|no)|holds? a licen|is licen)/i.test(W.textOf(ABOUT_SECTIONS)))
  })
  it("when promoted in a fixture the statutory section publishes; the same sentence moved into a company section is refused", () => {
    assert.equal(C.publishes(W.aboutWorld()), true)
    const sections = W.clone(ABOUT_SECTIONS)
    sections.find((s) => s.id === "overview").body.push(ABOUT_CLASS_DATA.statements[2].statement)
    const w = W.aboutWorld({ sections })
    assert.ok(reasonsOf(w).some((x) => /states law or regulation inside company text/.test(x)), JSON.stringify(reasonsOf(w)))
    assert.equal(C.publishes(w), false)
  })
  it("a claim about JOLU SECURITY inside the statutory section is refused", () => {
    const sections = W.clone(ABOUT_SECTIONS)
    sections.find((s) => s.id === "regulatory").body[2] = "JOLU SECURITY is licensed by the Private Security Regulatory Authority and keeps its licence current at all times."
    const w = W.aboutWorld({ sections })
    assert.equal(C.publishes(w), false)
    assert.ok(reasonsOf(w).length > 0)
  })
  it("a licence status claim in a company section is refused without a bound fact", () => {
    const sections = W.clone(ABOUT_SECTIONS)
    sections.find((s) => s.id === "overview").body.push("JOLU SECURITY is a PSRA licensed security company with a current licence number on file.")
    const w = W.aboutWorld({ sections })
    assert.equal(C.publishes(w), false)
    assert.ok(reasonsOf(w).some((x) => /regulatory-status|company fact|claim-sensitive/.test(x)), JSON.stringify(reasonsOf(w)))
  })
  for (const [name, text] of [
    ["a group affiliation claim", "JOLU SECURITY is a subsidiary of JOLU Group Limited, a registered company in Kenya."],
    ["a client relationship", "Our clients include hotels, estates and schools across Kenya."],
    ["a headcount", "The company employs 400 guards."],
    ["a staffed office", "Our Nairobi office is staffed every day."],
    ["years of experience", "JOLU SECURITY has years of experience protecting premises."],
  ]) {
    it(`${name} is refused without bound evidence`, () => {
      const sections = W.clone(ABOUT_SECTIONS)
      sections.find((s) => s.id === "overview").body.push(text)
      assert.equal(C.publishes(W.aboutWorld({ sections })), false)
    })
  }
})

describe("about draft: compliance approval and metadata", () => {
  it("publication requires a compliance review, and one that differs from the editorial reviewer", () => {
    const w = W.aboutWorld()
    w.record.approval.complianceReview = null
    assert.equal(C.publishes(C.finalize(w)), false)
    const w2 = W.aboutWorld()
    w2.record.approval.complianceReview.reviewedBy = w2.record.approval.editorialReview.reviewedBy
    assert.equal(C.publishes(C.finalize(w2)), false)
  })
  it("requires the About evidence ABT-01 and ABT-02", () => {
    assert.ok(REQUIRED_EVIDENCE["/about"].includes("ABT-01") && REQUIRED_EVIDENCE["/about"].includes("ABT-02"))
    for (const id of ["ABT-01", "ABT-02"]) {
      const w = W.aboutWorld()
      w.deps.ledger = w.deps.ledger.filter((e) => e.id !== id)
      assert.equal(C.publishes(C.rebind(w)), false, id)
    }
  })
  it("the draft metadata is unique, plain and passes the gate; structured data is the minimum AboutPage with no claims", () => {
    assert.ok(ABOUT_METADATA_DRAFT.title.length <= 60 && ABOUT_METADATA_DRAFT.description.length >= 70 && ABOUT_METADATA_DRAFT.description.length <= 160)
    const w = W.aboutWorld()
    assert.equal(C.publishes(w), true)
    const page = G.getPublishedPage("about", "about", [w.record], w.deps)
    const ld = buildPageJsonLd(page)
    assert.equal(ld["@type"], "AboutPage")
    assert.equal(ld.name, ABOUT_METADATA_DRAFT.title)
    assert.equal(JSON.stringify(ld).includes("FAQPage"), false)
    assert.equal(buildPageJsonLd(null), null)
  })
})
