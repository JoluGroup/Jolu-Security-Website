// Release 05 lane TRC: keyword coverage, canonical destinations, source-recovery honesty and metadata uniqueness.
// Reads the repository registries only; the real ledger, manifest and records are never written.
import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "../..")
const T = await import("@/lib/seo/traceability")
const { WORKBOOK_KEYWORDS } = await import("@/lib/seo/keyword-map")
const { SUPPORTED_ROUTES, reconciledPath, buildRouteTable } = await import("@/lib/seo/route-architecture")
const { PLANNED_ONLY_PATHS, classRoutePaths, INDUSTRY_SLUGS, INSIGHT_SLUGS } = await import("@/lib/seo/page-classes")
const { LIVE_PAGES } = await import("@/lib/seo/pages")
const { PLANNED_PAGES } = await import("@/lib/seo/planned-pages")
const { ALL_PAGE_RECORDS } = await import("@/lib/seo/page-records")
const { resolvePlanned } = await import("@/lib/seo/page-resolve")
const { canonicalUrl } = await import("@/lib/seo/metadata")
const { sitemapPaths } = await import("@/lib/seo/links")
const { PUBLICATION_MANIFEST } = await import("@/lib/seo/publication-manifest")
const { default: sitemap } = await import("../../app/sitemap.ts")
const doc = readFileSync(path.join(ROOT, "docs/seo/release05-traceability.md"), "utf8")

const UNASSIGNED = ["KW-086", "KW-087"]

describe("311 keyword rows and one canonical destination each", () => {
  const dests = T.keywordDestinations()
  const reg = T.destinationRegistry()

  it("all 311 rows are present with unique ids", () => {
    assert.equal(WORKBOOK_KEYWORDS.length, 311)
    assert.equal(new Set(WORKBOOK_KEYWORDS.map((k) => k.id)).size, 311)
    assert.equal(dests.length, 311)
    assert.deepEqual(dests.map((d) => d.id), WORKBOOK_KEYWORDS.map((k) => k.id))
  })

  it("every row has exactly one destination; only the two deliberate near-me rows are unassigned", () => {
    for (const d of dests) assert.ok(d.path === null || typeof d.path === "string")
    assert.deepEqual(dests.filter((d) => d.path === null).map((d) => d.id), UNASSIGNED)
    for (const d of dests.filter((x) => x.path !== null)) {
      assert.match(d.path, /^\/[a-z0-9\-\/]*$/)
      assert.ok(d.path === "/" || !d.path.endsWith("/"), `${d.id} has a trailing slash`)
      assert.equal(d.path, reconciledPath(WORKBOOK_KEYWORDS.find((k) => k.id === d.id)))
    }
  })

  it("every destination path exists in the planned/route registry", () => {
    const known = new Set([
      ...LIVE_PAGES.map((p) => p.path),
      ...PLANNED_PAGES.map((p) => p.path.replace(/(.)\/$/, "$1")),
      ...SUPPORTED_ROUTES,
      ...classRoutePaths(),
      ...PLANNED_ONLY_PATHS,
      ...buildRouteTable().map((r) => r.path),
    ])
    for (const d of dests.filter((x) => x.path !== null)) assert.ok(known.has(d.path), `${d.id} -> ${d.path} is not in the registry`)
    for (const d of dests.filter((x) => x.path !== null)) assert.ok(reg.has(d.path), `${d.id} -> ${d.path} lacks a status`)
  })

  it("the Release 05 routes are in the destination registry with an honest status", () => {
    const r5 = [T.RELEASE05_ROUTES.about, T.RELEASE05_ROUTES.privacy, ...T.RELEASE05_ROUTES.industries, ...T.RELEASE05_ROUTES.insights, ...T.RELEASE05_ROUTES.locations]
    assert.equal(r5.length, 13)
    assert.deepEqual(T.RELEASE05_ROUTES.industries, INDUSTRY_SLUGS.map((s) => `/industries/${s}`))
    assert.deepEqual(T.RELEASE05_ROUTES.insights, INSIGHT_SLUGS.map((s) => `/insights/${s}`))
    for (const p of r5) assert.equal(reg.get(p), "IMPLEMENTED BUT UNPUBLISHED", p)
  })

  it("Educational (KW-281..283) and Retail (KW-284..286) stay mapped to their PLANNED ONLY destinations", () => {
    const by = Object.fromEntries(dests.map((d) => [d.id, d]))
    for (const id of ["KW-281", "KW-282", "KW-283"]) assert.deepEqual([by[id].path, by[id].status], ["/industries/educational", "PLANNED ONLY"])
    for (const id of ["KW-284", "KW-285", "KW-286"]) assert.deepEqual([by[id].path, by[id].status], ["/industries/retail", "PLANNED ONLY"])
    assert.deepEqual([...PLANNED_ONLY_PATHS], ["/industries/educational", "/industries/retail"])
    for (const p of PLANNED_ONLY_PATHS) assert.equal(SUPPORTED_ROUTES.includes(p), false, `${p} must have no route`)
  })

  it("only the homepage is PUBLISHED today", () => {
    const pub = dests.filter((d) => d.status === "PUBLISHED")
    assert.ok(pub.length > 0 && pub.every((d) => d.path === "/"))
  })

  it("the document states the computed destination split and statuses", () => {
    const n = (c) => dests.filter((d) => d.destinationClass === c).length
    const row = (label, v) => assert.ok(doc.includes(`| ${label} | ${v} |`), `${label} = ${v}`)
    row("Homepage", n("home"))
    row("Services", n("service"))
    row("Locations", n("location"))
    row("Industries", n("industry"))
    row("Insights", n("insight"))
    row("Deliberately unassigned", n("unassigned"))
    assert.equal(n("home") + n("service") + n("location") + n("industry") + n("insight") + n("unassigned"), 311)
  })
})

describe("roadmap correction and status vocabulary", () => {
  it("cost guides are APPLICABLE as educational cost-driver content with no numerical price", () => {
    const r = T.ROADMAP_DISPOSITIONS.find((x) => x.id === "RM-COST-GUIDES")
    assert.equal(r.previous, "NOT APPLICABLE")
    assert.equal(r.current, "APPLICABLE")
    assert.deepEqual([...r.paths], ["/insights/how-much-does-it-cost-to-hire-a-security-guard-in-kenya", "/insights/how-much-does-cctv-installation-cost-in-kenya"])
    assert.match(r.constraint, /No numerical price/)
    assert.equal(r.status, "IMPLEMENTED BUT UNPUBLISHED")
    assert.ok(doc.includes("| cost guides with verified ranges | NOT APPLICABLE | **APPLICABLE** as educational cost-driver content |"))
    assert.doesNotMatch(r.scope + r.constraint, /KES|KSh|\d{3,}/)
  })

  it("status vocabulary is the agreed set and the docs promise no ranking, AI recommendation or rich result", () => {
    assert.deepEqual(Object.keys(T.STATUS_VOCABULARY), ["PUBLISHED", "IMPLEMENTED BUT UNPUBLISHED", "EVIDENCE-GATED", "PLANNED ONLY", "EDITORIAL PLANNED", "POST-LAUNCH", "EXTERNAL ACTION", "SOURCE RECOVERY DEFERRED"])
    const text = doc + JSON.stringify(T.STATUS_VOCABULARY) + JSON.stringify(T.ROADMAP_DISPOSITIONS)
    assert.doesNotMatch(text, /will rank|top of google|rank(s|ing)? (first|#1|number one)|rich results? (will|are guaranteed)|guaranteed (rank|result|recommend|visib)/i)
  })
})

describe("source recovery register", () => {
  const want = { "SR-01": "189 rows", "SR-02": "500 rows", "SR-03": "271 groups", "SR-04": "160 slots", "SR-05": "2 workbooks", "SR-06": "reports" }
  it("has the six rows, all SOURCE RECOVERY DEFERRED (not N/A, not dropped)", () => {
    assert.equal(T.SOURCE_RECOVERY_REGISTER.length, 6)
    for (const r of T.SOURCE_RECOVERY_REGISTER) {
      assert.equal(r.status, "SOURCE RECOVERY DEFERRED")
      assert.equal(r.size, want[r.id])
      assert.match(r.handling, /Not dropped/)
      assert.doesNotMatch(JSON.stringify(r), /NOT APPLICABLE/)
      assert.ok(doc.includes(`| ${r.id} | ${r.artifact} | ${r.size} | SOURCE RECOVERY DEFERRED |`), r.id)
    }
  })
  it("states that full reconciliation is not claimed and the 858 figure is historical and unverified", () => {
    assert.equal(T.FULL_RECONCILIATION_CLAIMED, false)
    assert.match(T.HISTORICAL_TEST_FIGURE_NOTE, /858.*historical and unverified/)
    assert.match(doc, /Full reconciliation of the original 500-row matrix is \*\*NOT claimed\*\*/)
    assert.match(doc, /858 tests reported by an earlier account \(Account 2\) is historical and unverified/)
  })
  it("no private file paths appear in the repository docs, code or this test's subjects", () => {
    const files = ["docs/seo/release05-traceability.md", "docs/seo/release04b-traceability-update.md", "lib/seo/traceability.ts"]
    for (const f of files) assert.doesNotMatch(readFileSync(path.join(ROOT, f), "utf8"), /\/home\/claude|reports\/r0\d/, f)
  })
})

describe("sitemap and metadata uniqueness", () => {
  it("the sitemap contains only approved pages: no gated page today", () => {
    assert.deepEqual(PUBLICATION_MANIFEST, [])
    assert.deepEqual(sitemapPaths(), [])
    const urls = sitemap().map((e) => e.url)
    assert.deepEqual(urls, LIVE_PAGES.filter((p) => p.indexable).map((p) => canonicalUrl(p.path)))
    for (const r of ALL_PAGE_RECORDS) assert.equal(urls.includes(canonicalUrl(r.publicPath)), false, r.publicPath)
  })

  it("titles and descriptions are unique and canonicals are apex and unique across every record of every class", () => {
    assert.equal(ALL_PAGE_RECORDS.length, 20)
    const titles = []
    const descs = []
    const canon = []
    for (const r of ALL_PAGE_RECORDS) {
      const p = resolvePlanned(r)
      titles.push(p.proposedTitle ?? p.name)
      if (p.proposedDescription) descs.push(p.proposedDescription)
      canon.push(canonicalUrl(r.publicPath))
    }
    for (const l of LIVE_PAGES) {
      titles.push(l.title.kind === "segment" ? `${l.title.text} | JOLU SECURITY` : l.title.text)
      if (l.description) descs.push(l.description)
      canon.push(canonicalUrl(l.path))
    }
    const dup = (a) => a.filter((x, i) => a.indexOf(x) !== i)
    assert.deepEqual(dup(titles.map((t) => String(t).toLowerCase())), [], "duplicate titles")
    assert.deepEqual(dup(descs.map((t) => String(t).toLowerCase())), [], "duplicate descriptions")
    assert.deepEqual(dup(canon), [], "duplicate canonicals")
    for (const c of canon) {
      assert.ok(c === "https://jolusecurity.com" || c.startsWith("https://jolusecurity.com/"), c)
      assert.doesNotMatch(c, /\/$|www\.|\?|#/)
    }
  })
})
