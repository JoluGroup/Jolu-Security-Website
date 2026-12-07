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
  // Release 05 lane RECON: the six rows no longer say SOURCE RECOVERY DEFERRED. The workbooks were recovered and checksum-verified, so
  // every row now carries an honest RECOVERED / RECONSTRUCTED / UNAVAILABLE status. The historical size labels are unchanged.
  const want = { "SR-01": "189 rows", "SR-02": "500 rows", "SR-03": "271 groups", "SR-04": "160 slots", "SR-05": "2 workbooks", "SR-06": "reports" }
  const status = { "SR-01": "RECONSTRUCTED", "SR-02": "RECONSTRUCTED", "SR-03": "RECONSTRUCTED", "SR-04": "RECOVERED", "SR-05": "RECOVERED", "SR-06": "UNAVAILABLE" }
  it("has the six rows with honest recovery statuses (not N/A, not dropped, not forced)", () => {
    assert.equal(T.SOURCE_RECOVERY_REGISTER.length, 6)
    assert.deepEqual(Object.keys(T.RECOVERY_STATUS_VOCABULARY), ["RECOVERED", "RECONSTRUCTED", "UNAVAILABLE"])
    for (const r of T.SOURCE_RECOVERY_REGISTER) {
      assert.equal(r.status, status[r.id], r.id)
      assert.ok(r.basis in T.FIGURE_BASIS_VOCABULARY, r.id)
      assert.equal(r.size, want[r.id])
      assert.match(r.handling, /Not dropped/)
      assert.match(r.handling, /never committed/)
      assert.doesNotMatch(JSON.stringify(r), /NOT APPLICABLE/)
      assert.ok(doc.includes(`| ${r.id} | ${r.artifact} | ${r.size} | ${r.status} |`), r.id)
    }
    assert.ok(Object.keys(T.STATUS_VOCABULARY).includes("SOURCE RECOVERY DEFERRED"), "kept in the vocabulary for history")
  })
  it("direct workbook figures are separated from derived engineering figures", () => {
    const D = T.DIRECT_WORKBOOK_FIGURES
    assert.equal(D.keywordRows, WORKBOOK_KEYWORDS.length)
    assert.equal(D.promptSlots, D.prompts * D.platforms * D.phases)
    assert.equal(Object.values(D.additionalRequirementRowsBySheet).reduce((a, b) => a + b, 0), D.additionalRequirementRows)
    assert.equal(D.additionalRequirementRowsBySheet["PAGE MAP & META"], D.pageMapRows)
    assert.equal(D.additionalRequirementRowsBySheet["TECHNICAL AUDIT"], D.technicalAuditRows)
    assert.equal(D.additionalRequirementRowsBySheet["KPI SCORECARD"], D.kpiRows)
    assert.equal(D.interimChatGptRuns, 20)
    assert.equal(D.clusterSheetCandidateSum, 309, "the 309 versus 311 cluster-sheet discrepancy stays documented")
    assert.notEqual(D.clusterSheetCandidateSum, D.keywordRows)
    const X = T.DERIVED_ENGINEERING_FIGURES
    assert.equal(X.matrixRows.value, D.keywordRows + D.additionalRequirementRows + X.syntheticPromptGroupRows)
    assert.equal(X.requirementRowsWithGroups.value, D.additionalRequirementRows + X.syntheticPromptGroupRows)
    assert.equal(X.syntheticPromptGroupRows, D.platforms * D.phases, "8 = phase x platform, an engineering convention")
    assert.equal(D.keywordRows + D.additionalRequirementRows + D.prompts, 512, "grouping the slots by prompt gives 512, so 500 is convention-dependent")
    for (const k of ["matrixRows", "requirementRowsWithGroups"]) assert.equal(X[k].basis, "DERIVED, ARITHMETIC ONLY")
    for (const v of ["Reproduced by the stated rule", "Arithmetic only"]) assert.ok(doc.includes(v), v)
    assert.match(doc, /## Direct workbook figures versus derived engineering figures/)
  })
  it("the 271 intent groups are reproduced from the registry by the stated lexical rule, not forced", () => {
    const groups = new Map()
    for (const k of WORKBOOK_KEYWORDS) {
      const key = [...new Set(k.keyword.toLowerCase().match(/[a-z0-9]+/g).filter((w) => w !== "in"))].sort().join(" ")
      groups.set(key, (groups.get(key) ?? 0) + 1)
    }
    const sizes = [...groups.values()]
    assert.equal(groups.size, T.DERIVED_ENGINEERING_FIGURES.intentGroups.value)
    assert.equal(sizes.filter((n) => n === 1).length, 231)
    assert.equal(sizes.filter((n) => n === 2).length, 40)
    assert.equal(sizes.some((n) => n > 2), false)
    assert.equal(WORKBOOK_KEYWORDS.length - sizes.filter((n) => n === 2).length, groups.size)
  })
  it("tracks the 20 ChatGPT runs (T22) as a post-launch item outside the 160 slots", () => {
    const t = T.TRACKED_POST_LAUNCH_ITEMS.find((x) => x.id === "TI-01")
    assert.equal(t.count, 20)
    assert.equal(t.milestone, "POST-LAUNCH OPTIMIZATION")
    assert.equal(t.status, "TRACKED, NOT RUN")
    assert.match(t.source, /T22/)
    assert.ok(doc.includes("TI-01"))
  })
  it("states that full reconciliation is not claimed and the 858 figure is historical and unverified", () => {
    assert.equal(T.FULL_RECONCILIATION_CLAIMED, false)
    assert.match(T.HISTORICAL_TEST_FIGURE_NOTE, /858.*historical and unverified/)
    assert.match(doc, /Full reconciliation of the original 500-row matrix is \*\*NOT claimed\*\*/)
    assert.match(doc, /858 tests reported by an earlier account \(Account 2\) is historical and unverified/)
  })
  it("no private file paths appear in the repository docs, code or this test's subjects", () => {
    const files = ["docs/seo/release05-traceability.md", "docs/seo/requirements-register-r05.md", "docs/seo/release04b-traceability-update.md", "lib/seo/traceability.ts"]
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

describe("requirements register (r05): every workbook requirement row has an explicit milestone", () => {
  const reg = readFileSync(path.join(ROOT, "docs/seo/requirements-register-r05.md"), "utf8")
  const table = reg.slice(reg.indexOf("## Register (181 rows)"), reg.indexOf("## Prompt slots and tracked items"))
  const rows = table.split("\n").filter((l) => /^\| [A-Z]+(-\d+)? ?\|?/.test(l) && !l.startsWith("| Id ") && !l.startsWith("| ---")).map((l) => l.split(" | ").map((c) => c.replace(/^\| /, "").replace(/ \|$/, "")))
  const ids = rows.map((r) => r[0])
  it("lists exactly the 181 workbook data rows once each, with a vocabulary milestone", () => {
    assert.equal(rows.length, T.DIRECT_WORKBOOK_FIGURES.additionalRequirementRows)
    assert.equal(new Set(ids).size, 181)
    for (const r of rows) assert.ok(r[4] in T.MILESTONE_VOCABULARY, `${r[0]}: ${r[4]}`)
    const perSheet = {}
    for (const r of rows) { const sh = r[1].split("!")[0]; perSheet[sh] = (perSheet[sh] ?? 0) + 1 }
    assert.deepEqual(perSheet, T.DIRECT_WORKBOOK_FIGURES.additionalRequirementRowsBySheet)
    for (const id of ["T22", "A09", "KPI-07", "C12", "T01", "T28", "A15", "C15", "ED-20", "SRC-08", "DASH-19"]) assert.ok(ids.includes(id), id)
    for (let i = 1; i <= 28; i++) assert.ok(ids.includes("T" + String(i).padStart(2, "0")), "T" + i)
  })
  it("milestone counts in the document equal the table", () => {
    const by = {}
    for (const r of rows) by[r[4]] = (by[r[4]] ?? 0) + 1
    for (const m of Object.keys(T.MILESTONE_VOCABULARY)) assert.ok(reg.includes(`| ${m} | ${by[m] ?? 0} |`), m)
    assert.ok(reg.includes("| Total | 181 |"))
  })
  it("the named mandatory, post-launch and expansion items are assigned as instructed", () => {
    const ms = Object.fromEntries(rows.map((r) => [r[0], r[4]]))
    for (const id of ["TECH-03", "RM-09", "RM-16", "T20"]) assert.equal(ms[id], "MANDATORY PRE-LAUNCH ACCEPTANCE", id)
    for (const id of ["T22", "LOC-04", "LOC-09", "LOC-14", "SRC-05", "KPI-01", "KPI-02", "KPI-06", "RM-17", "T24"]) assert.equal(ms[id], "POST-LAUNCH OPTIMIZATION", id)
    for (const id of ["KPI-07", "C12", "CLU-11", "CLU-12", "PM-14", "PM-15"]) assert.equal(ms[id], "PLANNED ARCHITECTURE/INTEGRATION EXPANSION", id)
    assert.deepEqual(T.MANDATORY_PRE_LAUNCH_ITEMS.map((x) => x.topic), ["Core Web Vitals", "Form conversion testing", "Genuine production build", "Deployed publication-gate verification", "Enquiry delivery verification"])
    assert.ok(T.MANDATORY_PRE_LAUNCH_ITEMS.every((x) => reg.includes(x.topic)))
  })
  it("states the mandatory pre-launch gaps and still does not claim full reconciliation", () => {
    assert.match(reg, /## Mandatory pre-launch gaps/)
    for (const x of T.MANDATORY_PRE_LAUNCH_ITEMS) if (x.control === "NONE") assert.ok(reg.includes(`| ${x.topic} |`) && /GAP/.test(reg), x.topic)
    assert.equal(T.FULL_RECONCILIATION_CLAIMED, false)
    assert.doesNotMatch(reg, /will rank|guaranteed (rank|result|recommend|visib)/i)
  })
  it("keeps the near-me rows unassigned and Educational and Retail planned only", () => {
    const keys = T.keywordDestinations()
    for (const id of UNASSIGNED) assert.equal(keys.find((k) => k.id === id)?.path ?? null, null, id)
    for (const p of ["/industries/educational", "/industries/retail"]) assert.ok(PLANNED_ONLY_PATHS.includes(p), p)
    assert.ok(reg.includes("remain deliberately unassigned") && reg.includes("PLANNED ONLY") && reg.includes("309") && reg.includes("311"))
  })
})
