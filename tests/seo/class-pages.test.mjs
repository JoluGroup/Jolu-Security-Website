// Release 05, lane A: behaviour, tamper, leakage, agreement, determinism and module-graph tests for the page classes
// (about, industry, insight, privacy) and for route-capable locations. Approved behaviour uses ISOLATED FIXTURES only
// (tests/helpers/class-world.mjs); the real ledger, manifest and records are never written and must stay empty.
import test, { describe, it } from "node:test"
import assert from "node:assert/strict"
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "../..")
const C = await import("../helpers/class-world.mjs")
const RR = await import("../helpers/route-render.mjs")
const G = await import("@/lib/seo/publication-gate")
const L = await import("@/lib/seo/links")
const PN = await import("@/lib/seo/privacy-notice")
const PL = await import("@/lib/seo/page-layers")
const { SUPPORTED_ROUTES } = await import("@/lib/seo/route-architecture")
const { buildPageJsonLd } = await import("@/lib/seo/page-json-ld")
const { gatedPageMetadata } = await import("@/lib/seo/page-metadata")
const { REQUIRED_EVIDENCE } = await import("@/lib/seo/publication-requirements")
const { defaultDeps } = await import("@/lib/seo/publication-deps")
const { ALL_PAGE_RECORDS } = await import("@/lib/seo/page-records")
const { default: sitemap } = await import("../../app/sitemap.ts")
const routeFile = (p) => `app${p}/page.tsx`
const MARK = "ZZLEAKMARKERZZ"

describe("behaviour: the extended gate on the shared case table", () => {
  const results = C.runClassCases(G)
  it("every accepts case publishes and every rejects case is refused for its stated reason", () => {
    assert.deepEqual(results.filter((r) => !r.ok).map((r) => r.name), [])
  })
  it("every class path has an approved fixture that publishes and at least 5 refusing cases", () => {
    for (const p of C.ALL_CLASS_PATHS) {
      assert.equal(C.publishes(C.classWorld(p)), true, p)
      assert.ok(results.filter((r) => r.name.startsWith("rejects:") && r.name.includes(p)).length >= 5, p)
    }
  })
  it("each single missing or invalid canonical evidence entry refuses (ledger and approval)", () => {
    for (const p of C.ALL_CLASS_PATHS) for (const id of REQUIRED_EVIDENCE[p]) {
      const w = C.classWorld(p)
      w.deps.ledger = w.deps.ledger.filter((e) => e.id !== id)
      assert.equal(C.publishes(w), false, `${p} without ${id}`)
    }
  })
})

describe("tamper protection: approvals are bound to a digest AND a manifest entry", () => {
  const tamper = [
    ["record text", (w) => { w.record.sections[0].body = [...w.record.sections[0].body, "Added after approval."] }],
    ["record class data", (w) => { w.record.classData = { ...w.record.classData, links: [] } }],
    ["ledger entry", (w) => { w.deps.ledger[w.deps.ledger.length - 1].attested = { tampered: true } }],
    ["ledger entry removed", (w) => { w.deps.ledger.pop() }],
    ["manifest title", (w) => { w.deps.manifest[0].title = "Another title" }],
    ["manifest binding content", (w) => { w.deps.manifest[0].bindings.content = "a".repeat(64) }],
    ["manifest binding approval", (w) => { w.deps.manifest[0].bindings.approval = "a".repeat(64) }],
    ["manifest binding evidence", (w) => { w.deps.manifest[0].bindings.evidence = "a".repeat(64) }],
    ["manifest bindings removed", (w) => { delete w.deps.manifest[0].bindings }],
    ["manifest removed", (w) => { w.deps.manifest = [] }],
    ["approval reference", (w) => { w.record.approval.reference = "OTHER" }],
    ["approval approver", (w) => { w.record.approval.approvedBy = "Someone Else" }],
    ["review digest", (w) => { w.record.approval.editorialReview.contentDigest = "f".repeat(64) }],
    ["compliance digest", (w) => { w.record.approval.complianceReview.contentDigest = "f".repeat(64) }],
    ["route file mapping", (w) => { w.deps.manifest[0].routeFile = "app/about/page.tsx.bak" }],
    ["as-of date moved before the floor", (w) => { w.deps.asOf = "2020-01-01" }],
  ]
  for (const p of C.ALL_CLASS_PATHS) for (const [name, edit] of tamper) {
    it(`${p}: ${name}`, () => {
      const w = C.classWorld(p)
      assert.equal(C.publishes(w), true)
      edit(w)
      assert.equal(C.publishes(w), false)
    })
  }
})

describe("the real registries: every route of every class is a genuine 404", () => {
  it("20 supported routes, all unpublished under the real empty ledger and manifest", async () => {
    assert.equal(SUPPORTED_ROUTES.length, 20)
    for (const p of SUPPORTED_ROUTES) {
      assert.ok(existsSync(path.join(ROOT, routeFile(p))), p)
      assert.deepEqual(await RR.renderRoute(routeFile(p)), { status: 404 }, p)
      assert.deepEqual(await RR.routeMetadata(routeFile(p)), { status: 404 }, p)
    }
  })
  it("never a /locations/migori route, and planned-only industries have no route", () => {
    assert.ok(!existsSync(path.join(ROOT, "app/locations/migori")))
    for (const s of ["educational", "retail"]) assert.ok(!existsSync(path.join(ROOT, "app/industries", s)))
  })
  it("no channel leaks: publication, links, navigation, sitemap, privacy state and layers are all empty or closed", () => {
    assert.deepEqual(G.publishedPagePaths(), [])
    assert.deepEqual(L.publishedPaths(), [])
    assert.deepEqual(L.sitemapPaths(), [])
    assert.deepEqual(G.getPublishedNavLinks(), [])
    const urls = sitemap().map((e) => e.url)
    for (const p of SUPPORTED_ROUTES) assert.ok(!urls.some((u) => u.endsWith(p)), p)
    for (const p of SUPPORTED_ROUTES) {
      assert.equal(L.isLinkable(p), false, p)
      const lay = PL.pageLayers(p)
      assert.equal(lay.routeImplemented, true)
      assert.equal(lay.publiclyAccessible, false)
      assert.equal(lay.searchIndexable, false)
      assert.equal(lay.publicationApproved, false)
    }
    assert.equal(PN.privacyNoticeState(), "unavailable")
    assert.equal(PN.isPrivacyNoticePublished(), false)
    assert.equal(PN.privacyNoticeHref(), null)
  })
  it("the real records carry no draft prose and the real ledger and manifest stay empty", async () => {
    for (const r of ALL_PAGE_RECORDS) assert.ok(r.sections.length === 0 || r.status !== "approved", r.publicPath)
    for (const r of ALL_PAGE_RECORDS.filter((x) => ["about", "industry", "insight", "privacy"].includes(x.kind))) {
      assert.equal(r.status, "unpublished", r.publicPath)
      assert.equal(r.approval, null, r.publicPath)
      assert.equal(G.evaluatePublication(r).published, false, r.publicPath)
      // about, industry and insight hold server-only DRAFTS (r05 lanes); only privacy is still an empty placeholder (its draft lives in lib/seo/privacy-draft.ts)
      if (r.kind === "privacy") {
        assert.equal(r.sections.length, 0, r.publicPath)
        assert.equal(r.classData, null, r.publicPath)
      }
    }
    const d = defaultDeps()
    assert.deepEqual(d.manifest, [])
    assert.deepEqual(d.ledger, [])
  })
  it("PRG-01 stays tied to the privacy notice: the release blocker list names it", () => {
    assert.ok(PN.releaseBlockers().some((b) => /PRG-01/.test(b)))
  })
})

describe("approved isolated fixtures: every channel agrees with the publication decision", () => {
  for (const p of C.ALL_CLASS_PATHS) {
    it(`${p}: render, metadata, links, sitemap, JSON-LD and layers agree`, async () => {
      const w = C.classWorld(p)
      const fx = { records: [w.record], deps: w.deps }
      const r = await RR.renderRoute(routeFile(p), fx)
      assert.equal(r.status, 200)
      assert.match(r.html, /<h1[^>]*>Test class page<\/h1>/)
      assert.equal(r.html.includes('id="cta-heading"'), p !== "/privacy", "the page call-to-action (with its phone) is absent only on the privacy notice")
      assert.ok(!r.html.includes('href="/services/manned-guarding"'), "a link to an unpublished page is dropped")
      const md = await RR.routeMetadata(routeFile(p), fx)
      assert.equal(md.status, 200)
      assert.equal(md.metadata.title?.absolute ?? md.metadata.title, "Test class page")
      assert.deepEqual(G.publishedPagePaths(fx.records, fx.deps), [p])
      assert.deepEqual(L.sitemapPaths(fx.records, fx.deps), [p])
      assert.equal(L.isLinkable(p, fx.records, fx.deps), true)
      const lay = PL.pageLayers(p, fx.records, fx.deps)
      assert.deepEqual([lay.routeImplemented, lay.draftContentPresent, lay.evidenceVerified, lay.publicationApproved, lay.publiclyAccessible, lay.searchIndexable], [true, true, true, true, true, true])
      const page = G.getPublishedPage(w.record.kind, w.record.slug, fx.records, fx.deps)
      const ld = buildPageJsonLd(page)
      if (p === "/privacy") assert.equal(ld, null)
      else assert.match(String(ld?.["@type"]), /WebPage|AboutPage/)
      assert.ok(!JSON.stringify(ld).includes(MARK))
    })
    it(`${p}: indexable false publishes as noindex and stays out of the sitemap`, async () => {
      const w = C.classWorld(p, { indexable: false })
      const fx = { records: [w.record], deps: w.deps }
      assert.deepEqual(G.publishedPagePaths(fx.records, fx.deps), [p])
      assert.deepEqual(L.sitemapPaths(fx.records, fx.deps), [])
      const md = await RR.routeMetadata(routeFile(p), fx)
      assert.equal(md.status, 200)
      assert.equal(md.metadata.robots?.index, false)
      const lay = PL.pageLayers(p, fx.records, fx.deps)
      assert.equal(lay.publiclyAccessible, true)
      assert.equal(lay.searchIndexable, false)
    })
    it(`${p}: determinism: the same inputs always give the same decision`, () => {
      const a = C.classWorld(p)
      const b = C.classWorld(p)
      assert.equal(JSON.stringify(G.evaluatePublication(a.record, a.deps)), JSON.stringify(G.evaluatePublication(b.record, b.deps)))
      assert.equal(JSON.stringify(a.deps.manifest), JSON.stringify(b.deps.manifest))
    })
  }
})

describe("leakage: an unapproved page of any class leaks through no channel", () => {
  const unapproved = [
    ["status unpublished", (w) => { w.record.status = "unpublished" }],
    ["evidence missing", (w) => { w.deps.ledger = [] }],
    ["not in the manifest", (w) => { w.deps.manifest = [] }],
    ["approval missing", (w) => { w.record.approval = null }],
  ]
  for (const p of C.ALL_CLASS_PATHS) for (const [name, edit] of unapproved) {
    it(`${p} (${name})`, async () => {
      const w = C.classWorld(p)
      w.record.sections[0].body = [...w.record.sections[0].body, `${MARK} draft sentence that must never be public anywhere.`]
      edit(w)
      const fx = { records: [w.record], deps: w.deps }
      assert.deepEqual(await RR.renderRoute(routeFile(p), fx), { status: 404 })
      assert.deepEqual(await RR.routeMetadata(routeFile(p), fx), { status: 404 })
      assert.deepEqual(G.publishedPagePaths(fx.records, fx.deps), [])
      assert.deepEqual(L.sitemapPaths(fx.records, fx.deps), [])
      assert.deepEqual(G.getPublishedNavLinks(fx.records, fx.deps), [])
      assert.equal(L.isLinkable(p, fx.records, fx.deps), false)
      assert.equal(G.getPublishedPage(w.record.kind, w.record.slug, fx.records, fx.deps), null)
      assert.equal(buildPageJsonLd(null), null)
      assert.equal(JSON.stringify([G.getPublishedPages(fx.records, fx.deps), G.getPublishedNavLinks(fx.records, fx.deps)]).includes(MARK), false)
      const lay = PL.pageLayers(p, fx.records, fx.deps)
      assert.equal(lay.draftContentPresent, true)
      assert.equal(lay.publiclyAccessible, false)
      assert.equal(lay.searchIndexable, false)
    })
  }
})

describe("link predicate", () => {
  it("only the homepage, anchors, live pages and published paths are linkable", () => {
    const pub = ["/about"]
    for (const [h, ok] of [["/", true], ["/#contact", true], ["/about", true], ["/privacy", false], ["//evil.test", false], ["https://x.test/about", false], ["javascript:alert(1)", false], ["/about ", false], ["", false], [null, false], [42, false], ["\\about", false]]) assert.equal(L.isLinkablePath(h, pub), ok, String(h))
    assert.deepEqual(L.linkableOnly([{ href: "/about" }, { href: "/privacy" }], undefined, undefined), [])
  })
})

describe("privacy notice state helpers", () => {
  it("published only for an approved, fully resolved fixture; PRG-01 stays blocked on the real state", () => {
    const w = C.classWorld("/privacy")
    assert.equal(PN.privacyNoticeState([w.record], w.deps), "published")
    assert.equal(PN.isPrivacyNoticePublished([w.record], w.deps), true)
    assert.equal(PN.privacyNoticeHref([w.record], w.deps), "/privacy")
    const open = C.classWorld("/privacy", { values: { "privacy-contact": "[[VERIFY contact]]" } })
    assert.equal(PN.isPrivacyNoticePublished([open.record], open.deps), false)
    assert.equal(PN.privacyNoticeHref([open.record], open.deps), null)
    assert.ok(PN.releaseBlockers(undefined, [open.record], open.deps).some((b) => /PRG-01/.test(b)))
  })
})

describe("determinism: the gate modules read no clock, randomness or environment", () => {
  const FILES = ["publication-gate", "class-rules", "page-classes", "links", "privacy-notice", "page-layers", "stable-json", "publication-manifest", "publication-requirements"].map((n) => `lib/seo/${n}.ts`)
  it("no Date, Math.random, process.env, performance.now or crypto randomness", () => {
    for (const f of FILES) {
      const src = readFileSync(path.join(ROOT, f), "utf8").replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")
      assert.ok(!/\bnew Date\(\)|\bDate\.now\b|Math\.random|process\.env|performance\.now|randomUUID|getRandomValues/.test(src), f)
    }
  })
})

describe("client bundles: no client module can reach draft content, the ledger, the manifest or the gate", () => {
  const FORBIDDEN = /^(lib\/seo\/(records\/.*|page-records|evidence-ledger|publication-manifest|publication-gate|class-rules|publication-deps|links|privacy-notice|page-layers))\.tsx?$/
  const walk = (d) => readdirSync(d).flatMap((n) => { const p = path.join(d, n); return statSync(p).isDirectory() ? (n === "node_modules" || n === ".next" ? [] : walk(p)) : [p] })
  const rel = (f) => path.relative(ROOT, f).split(path.sep).join("/")
  const resolve = (from, spec) => {
    const base = spec.startsWith("@/") ? path.join(ROOT, spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(from), spec) : null
    if (!base) return null
    for (const x of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) if (existsSync(base + x) && statSync(base + x).isFile()) return base + x
    return null
  }
  const importsOf = (f) => [...readFileSync(f, "utf8").matchAll(/(?:^|\n)\s*(?:import|export)\s[^;]*?from\s+["']([^"']+)["']|(?:^|\n)\s*import\s+["']([^"']+)["']/g)].map((m) => m[1] ?? m[2])
  /** Returns the first forbidden module reachable from `start`, or null. */
  function reaches(start, read = importsOf, res = resolve) {
    const seen = new Set()
    const stack = [[start, [rel(start)]]]
    while (stack.length) {
      const [f, trail] = stack.pop()
      if (seen.has(f)) continue
      seen.add(f)
      for (const s of read(f)) {
        const t = res(f, s)
        if (!t) continue
        if (FORBIDDEN.test(rel(t))) return [...trail, rel(t)]
        stack.push([t, [...trail, rel(t)]])
      }
    }
    return null
  }
  it("no 'use client' module reaches a forbidden module", () => {
    const clients = ["app", "components", "lib"].flatMap((d) => walk(path.join(ROOT, d))).filter((f) => /\.tsx?$/.test(f) && /^\s*["']use client["']/.test(readFileSync(f, "utf8")))
    assert.ok(clients.length >= 5)
    for (const c of clients) assert.equal(reaches(c), null, rel(c))
  })
  it("positive control: a synthetic client module that imports the records is detected, directly and transitively", () => {
    const graph = { "/c.tsx": ['@/lib/seo/records/about'], "/d.tsx": ["./e"], "/e": ["@/lib/seo/page-records"] }
    const read = (f) => graph[f] ?? []
    const res = (_f, s) => (s.startsWith("@/") ? path.join(ROOT, `${s.slice(2)}.ts`) : `/${s.slice(2)}`)
    assert.ok(reaches("/c.tsx", read, res))
    assert.ok(reaches("/d.tsx", read, res))
    assert.equal(reaches("/z.tsx", read, res), null)
  })
})

describe("frozen coverage: the new gate modules, records and route files are protected", () => {
  it("each is listed in the frozen manifest", () => {
    const manifest = JSON.parse(readFileSync(path.join(ROOT, "tests/seo/frozen-files.manifest.json"), "utf8"))
    const files = new Set(Object.keys(manifest.files ?? manifest))
    const need = ["page-classes", "class-rules", "stable-json", "links", "privacy-notice", "page-layers", "route-architecture"].map((n) => `lib/seo/${n}.ts`)
    for (const n of readdirSync(path.join(ROOT, "lib/seo/records"))) need.push(`lib/seo/records/${n}`)
    for (const p of SUPPORTED_ROUTES) need.push(routeFile(p).replace(/\\/g, "/"))
    need.push("components/pages/class-page.tsx", "app/sitemap.ts")
    for (const f of need) assert.ok(files.has(f), `${f} is not frozen`)
  })
})
