// Release 05, lane r05-ind (workstream E): the four industry drafts. Real records stay UNPUBLISHED and the routes answer 404;
// approved behaviour is proven only in isolated fixtures. Educational and Retail remain PLANNED ONLY.
import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "../..")
const W = await import("./about-industry-world.mjs")
const C = await import("../helpers/class-world.mjs")
const RR = await import("../helpers/route-render.mjs")
const G = await import("@/lib/seo/publication-gate")
const L = await import("@/lib/seo/links")
const PL = await import("@/lib/seo/page-layers")
const { INDUSTRY_PAGE_RECORDS, INDUSTRY_METADATA_DRAFT, INDUSTRY_BUYER_INTENT, INDUSTRY_EVIDENCE_REQUIREMENTS } = await import("@/lib/seo/records/industries")
const { PLANNED_PAGES } = await import("@/lib/seo/planned-pages")
const { WORKBOOK_KEYWORDS: KEYWORDS } = await import("@/lib/seo/workbook-keywords")
const { PLANNED_ONLY_PATHS, INDUSTRY_SLUGS, classRoutePaths } = await import("@/lib/seo/page-classes")
const { REQUIRED_EVIDENCE, primaryEvidence } = await import("@/lib/seo/publication-requirements")
const { SERVICES } = await import("@/lib/services")
const { buildPageJsonLd } = await import("@/lib/seo/page-json-ld")

const SLUGS = ["construction", "commercial", "residential", "hospitality"]
const routeFile = (slug) => `app/industries/${slug}/page.tsx`
const reasonsOf = (w) => C.evalWorld(w).reasons
const sec = (slug, id) => W.industryRecord(slug).sections.find((s) => s.id === id)
const faqPairs = (slug) => sec(slug, "faq").body.map((p) => { const i = p.indexOf("? "); return [p.slice(0, i + 1), p.slice(i + 2)] })

describe("industry drafts: real world stays closed", () => {
  it("four records exist, in the registry order, each an unpublished draft without approval", () => {
    assert.deepEqual(INDUSTRY_PAGE_RECORDS.map((r) => r.slug), SLUGS)
    for (const r of INDUSTRY_PAGE_RECORDS) {
      assert.equal(r.status, "unpublished", r.slug)
      assert.equal(r.approval, null, r.slug)
      assert.ok(r.sections.length >= 6, r.slug)
      assert.equal(G.evaluatePublication(r).published, false, r.slug)
      assert.equal(L.isLinkable(r.publicPath), false, r.slug)
      const lay = PL.pageLayers(r.publicPath)
      assert.deepEqual([lay.routeImplemented, lay.draftContentPresent, lay.publicationApproved, lay.publiclyAccessible, lay.searchIndexable], [true, true, false, false, false], r.slug)
    }
    assert.deepEqual(G.publishedPagePaths(), [])
  })
  it("every real route answers a genuine 404 for the page and its metadata", async () => {
    for (const s of SLUGS) {
      assert.deepEqual(await RR.renderRoute(routeFile(s)), { status: 404 }, s)
      assert.deepEqual(await RR.routeMetadata(routeFile(s)), { status: 404 }, s)
    }
  })
})

describe("planned-only: Educational (KW-281..283) and Retail (KW-284..286)", () => {
  it("keep their keyword rows as planned pages and stay in the planned-page registry", () => {
    for (const [slug, ids] of [["educational", ["KW-281", "KW-282", "KW-283"]], ["retail", ["KW-284", "KW-285", "KW-286"]]]) {
      const rows = KEYWORDS.filter((k) => ids.includes(k.id))
      assert.equal(rows.length, 3, slug)
      for (const k of rows) assert.equal(k.plannedPath, `/industries/${slug}/`, k.id)
      assert.ok(PLANNED_PAGES.some((p) => p.path === `/industries/${slug}/`), slug)
    }
  })
  it("have no route, no record, no class slug and no evidence entry, and are listed as planned-only", () => {
    assert.deepEqual([...PLANNED_ONLY_PATHS], ["/industries/educational", "/industries/retail"])
    for (const s of ["educational", "retail"]) {
      assert.ok(!existsSync(path.join(ROOT, "app/industries", s)), s)
      assert.ok(!INDUSTRY_PAGE_RECORDS.some((r) => r.slug === s), s)
      assert.ok(!INDUSTRY_SLUGS.includes(s), s)
      assert.ok(!classRoutePaths().includes(`/industries/${s}`), s)
      assert.ok(!(`/industries/${s}` in REQUIRED_EVIDENCE), s)
    }
    assert.ok(!existsSync(path.join(ROOT, "app/industries/page.tsx")), "no industries index route")
  })
  it("a forged record for either planned-only path is refused even with a complete approved fixture", () => {
    for (const s of ["educational", "retail"]) {
      const w = W.industryWorld("construction")
      w.record.publicPath = `/industries/${s}`
      w.record.slug = s
      w.record.plannedPath = `/industries/${s}/`
      w.deps.manifest[0].publicPath = `/industries/${s}`
      const rs = G.evaluatePublication(w.record, w.deps)
      assert.equal(rs.published, false, s)
    }
  })
  it("the documentation records the planned-only decision", () => {
    const doc = readFileSync(path.join(ROOT, "docs/seo/about-industries-r05.md"), "utf8")
    for (const t of ["KW-281", "KW-283", "KW-284", "KW-286", "/industries/educational/", "/industries/retail/", "PLANNED ONLY"]) assert.ok(doc.includes(t), t)
  })
})

describe("industry drafts: structure, answer-first and anti-claim content", () => {
  for (const s of SLUGS) {
    it(`${s}: answer-first section order and one FAQ paragraph per question`, () => {
      const r = W.industryRecord(s)
      assert.deepEqual(r.sections.map((x) => x.id), ["answer", "risks", "services", "assessment", "ask", "faq", "request"])
      const pairs = faqPairs(s)
      assert.ok(pairs.length >= 4)
      for (const [q, a] of pairs) {
        assert.equal((q.match(/\?/g) ?? []).length, 1, q)
        assert.ok(q.length > 15 && a.split(/\s+/).length >= 12, q)
      }
      assert.ok(r.sections[0].body[0].split(/\s+/).length >= 15)
    })
    it(`${s}: no statistic, number, URL, price, sector experience, client history or licence statement`, () => {
      const t = W.textOf(W.industryRecord(s).sections).replace(/\bK9\b/g, "dog")
      for (const re of [/\d/, /https?:|www\./i, /\b(?:kes|ksh|shillings?)\b/i, /\bour (?:clients?|customers?|team has|experience|track record)\b/i, /\b(?:years?|decades?) of\b/i, /\bcase stud/i, /\btestimonial/i, /\blicen[cs]\w*/i, /\bpsra\b/i, /\bregistered\b/i, /\bcompliant\b/i, /\bwe have (?:protected|secured|served)\b/i, /\btrusted by\b/i, /\bnationwide|countrywide\b/i, /\b(?:24\/7|round the clock)\b/i, /\bguarantee/i]) assert.ok(!re.test(t), `${s} ${re}`)
    })
    it(`${s}: only the company appears in the request section; the rest is sector guidance`, () => {
      for (const sec of W.industryRecord(s).sections.filter((x) => x.id !== "request")) for (const p of sec.body) assert.ok(!/\bjolu\b/i.test(p), `${sec.id}: ${p}`)
    })
    it(`${s}: the draft publishes in an approved isolated fixture and not before its linked services have evidence`, () => {
      const ok = W.industryWorld(s)
      assert.equal(C.publishes(ok), true, JSON.stringify(reasonsOf(ok)))
      const bad = W.industryWorld(s, { services: false })
      assert.equal(C.publishes(bad), false)
      assert.ok(reasonsOf(bad).some((x) => /SVC-\w+-01|CMP-05/.test(x)), JSON.stringify(reasonsOf(bad)))
    })
    it(`${s}: each single linked service evidence entry is required`, () => {
      for (const id of W.serviceEvidence(W.industryRecord(s).classData.linkedServices)) {
        const w = W.industryWorld(s)
        w.deps.ledger = w.deps.ledger.filter((e) => e.id !== id)
        assert.equal(C.publishes(C.rebind(w)), false, id)
      }
    })
    it(`${s}: compliance review is mandatory and must differ from the editorial reviewer; IND evidence is required`, () => {
      const w = W.industryWorld(s)
      w.record.approval.complianceReview = null
      assert.equal(C.publishes(C.finalize(w)), false)
      const w2 = W.industryWorld(s)
      w2.record.approval.complianceReview.reviewedBy = w2.record.approval.editorialReview.reviewedBy
      assert.equal(C.publishes(C.finalize(w2)), false)
      const code = { construction: "CON", commercial: "COM", residential: "RES", hospitality: "HOS" }[s]
      assert.deepEqual(REQUIRED_EVIDENCE[`/industries/${s}`].filter((i) => i.startsWith("IND-")), [`IND-${code}-01`, `IND-${code}-02`])
      for (const id of [`IND-${code}-01`, `IND-${code}-02`]) {
        const w3 = W.industryWorld(s)
        w3.deps.ledger = w3.deps.ledger.filter((e) => e.id !== id)
        assert.equal(C.publishes(C.rebind(w3)), false, id)
      }
    })
    for (const [name, text] of [
      ["sector experience", "JOLU SECURITY has years of experience protecting sites of this kind."],
      ["client history", "Our clients in this sector include well known developers and operators."],
      ["a completed projects claim", "We have successfully completed many projects of this type across Kenya."],
      ["a licence status", "JOLU SECURITY is a PSRA licensed provider for this sector."],
      ["a price", "Guarding for this sector starts from KES 30,000 per guard each month."],
      ["a response time", "Our guards respond within 10 minutes at any hour."],
    ]) {
      it(`${s}: ${name} is refused without bound evidence`, () => {
        const sections = W.clone(W.industryRecord(s).sections)
        sections.find((x) => x.id === "request").body.push(text)
        assert.equal(C.publishes(W.industryWorld(s, { sections })), false)
      })
    }
    it(`${s}: another sector's evidence cannot back a sector-experience fact`, () => {
      const other = { construction: "IND-COM-01", commercial: "IND-RES-01", residential: "IND-HOS-01", hospitality: "IND-CON-01" }[s]
      const stmt = "Our team has protected sites of this kind and reviews each plan with the manager first"
      const sections = W.clone(W.industryRecord(s).sections)
      sections.find((x) => x.id === "request").body.push(`${stmt}.`)
      const w = W.industryWorld(s, { sections, classData: { facts: [{ factId: "F1", category: "sector-experience", sectionId: "request", statement: stmt, evidenceIds: [other] }] } })
      assert.equal(C.publishes(w), false)
    })
  }
})

describe("industry drafts: service relationships", () => {
  const SERVICE_SLUGS = SERVICES.map((x) => (x.id === "k9-unit" ? "k9-unit-services" : x.id))
  it("each page links only to services of the seven, with the evidence the gate maps to them", () => {
    for (const s of SLUGS) {
      const cd = W.industryRecord(s).classData
      assert.ok(cd.linkedServices.length >= 3 && cd.linkedServices.length <= 5, s)
      for (const sv of cd.linkedServices) {
        assert.ok(SERVICE_SLUGS.includes(sv), sv)
        assert.ok(primaryEvidence(`/services/${sv}`), sv)
        assert.ok(cd.links.includes(`/services/${sv}`), sv)
      }
      assert.deepEqual(cd.links, cd.linkedServices.map((x) => `/services/${x}`), s)
      assert.deepEqual([...cd.facts], [], s)
    }
  })
  it("every linked service is discussed on the page, and every discussed service is linked", () => {
    const cues = { "manned-guarding": /manned guarding/i, "cctv-installation": /cctv installation/i, "electric-fencing": /electric fencing/i, "events-security": /events security/i, "k9-unit-services": /k9 unit services/i, "alarm-response": /alarm response/i, "vip-close-protection": /vip close protection/i }
    for (const s of SLUGS) {
      const t = W.textOf(W.industryRecord(s).sections.filter((x) => x.id === "services"))
      const linked = W.industryRecord(s).classData.linkedServices
      for (const [slug, re] of Object.entries(cues)) assert.equal(re.test(t), linked.includes(slug), `${s} ${slug}`)
    }
  })
  it("links render only for published targets: with the services unpublished the fixture page renders none", async () => {
    for (const s of SLUGS) {
      const w = W.industryWorld(s)
      const r = await RR.renderRoute(routeFile(s), { records: [w.record], deps: w.deps })
      assert.equal(r.status, 200)
      assert.ok(!/href="\/services\//.test(r.html), s)
      assert.ok(!r.html.includes("/industries/educational") && !r.html.includes("/industries/retail"))
    }
  })
  it("the evidence requirements table names, per sector, the IND entries, the sector-experience gate and each linked service", () => {
    for (const s of SLUGS) {
      const reqs = INDUSTRY_EVIDENCE_REQUIREMENTS[s]
      const code = { construction: "CON", commercial: "COM", residential: "RES", hospitality: "HOS" }[s]
      for (const id of [`IND-${code}-01`, `IND-${code}-02`, `IND-${code}-SX`]) assert.ok(reqs.some((r) => r.id === id), `${s} ${id}`)
      for (const sv of W.industryRecord(s).classData.linkedServices) assert.ok(reqs.some((r) => r.id === `IND-${code}-SVC-${sv}`), `${s} ${sv}`)
    }
  })
})

describe("industry drafts: FAQ and structured data agree", () => {
  for (const s of SLUGS) {
    it(`${s}: FAQPage markup is derived from the visible FAQ and from nothing else`, async () => {
      const w = W.industryWorld(s)
      const fx = { records: [w.record], deps: w.deps }
      const page = G.getPublishedPage("industry", s, fx.records, fx.deps)
      const ld = buildPageJsonLd(page)
      assert.deepEqual(ld["@type"], ["WebPage", "FAQPage"])
      assert.equal(ld.name, INDUSTRY_METADATA_DRAFT[s].title)
      const pairs = faqPairs(s)
      assert.deepEqual(ld.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), pairs)
      const r = await RR.renderRoute(routeFile(s), fx)
      const html = r.html.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ")
      for (const [q, a] of pairs) {
        assert.ok(html.includes(q.replace(/\s+/g, " ")), `question visible: ${q}`)
        assert.ok(html.includes(a.replace(/\s+/g, " ")), `answer visible: ${q}`)
      }
      for (const q of ld.mainEntity) assert.equal(q["@type"], "Question")
      assert.ok(!JSON.stringify(ld).match(/rating|review|price|offer|aggregate|license|licence|telephone|address/i))
    })
  }
  it("a FAQ paragraph that does not split into Question? Answer. emits no FAQ markup, and unpublished pages emit none at all", () => {
    const sections = W.clone(W.industryRecord("construction").sections)
    sections.find((x) => x.id === "faq").body[0] = "This paragraph has no question mark but still reads as a plain sentence about site security."
    const w = W.industryWorld("construction", { sections })
    const page = G.getPublishedPage("industry", "construction", [w.record], w.deps)
    assert.equal(buildPageJsonLd(page)["@type"], "WebPage")
    const w2 = W.industryWorld("construction", { services: false })
    assert.equal(G.getPublishedPage("industry", "construction", [w2.record], w2.deps), null)
    assert.equal(buildPageJsonLd(null), null)
  })
})
