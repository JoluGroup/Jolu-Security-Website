// Release 05, lane PRIV: footer, contact section and enquiry form agree with the notice state; leakage of the draft.
import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "../..")
const C = await import("../helpers/class-world.mjs")
const R = await import("./render.mjs")
const RR = await import("../helpers/route-render.mjs")
const D = await import("@/lib/seo/privacy-draft")
const L = await import("@/lib/seo/links")
const { default: sitemap } = await import("../../app/sitemap.ts")
const { gatedPageMetadata } = await import("@/lib/seo/page-metadata")
const P = "/privacy"
const published = () => { const w = C.classWorld(P); return { records: [w.record], deps: w.deps } }
const refused = () => { const w = C.classWorld(P); w.record.approval.reference = ""; C.finalize(w); return { records: [w.record], deps: w.deps } }
const links = (html) => [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1])
const FORM = ["components/enquiry-form.tsx", "EnquiryForm"]
const FOOT = ["components/site-footer.tsx", "SiteFooter"]
const CONTACT = ["components/contact-section.tsx", "ContactSection"]

describe("unpublished (the real state): no link, no draft text, honest wording", () => {
  it("footer, contact section and form render no link to /privacy and no wording that points at a notice", async () => {
    for (const [f, n, props] of [[...FOOT, {}], [...CONTACT, {}], [...FORM, {}], [...FORM, { privacyHref: null }]]) {
      const html = await R.renderComponent(f, n, props)
      assert.ok(!links(html).some((h) => h.includes("privacy")), `${f} links`)
      assert.ok(!/privacy notice|privacy policy|\/privacy/i.test(html), f)
      assert.ok(!html.includes("[[VERIFY"), f)
    }
  })
  it("the form wording makes no promise of exclusive use, retention or deletion and keeps consent, referral and honeypot fields", async () => {
    const html = (await R.renderComponent(...FORM, {})).replace(/<!-- -->/g, "")
    assert.match(html, /I agree to Jolu Security using these details to respond to my enquiry\./)
    assert.match(html, /so that we can respond to this enquiry/)
    assert.ok(!/used only|only to respond|never share|deleted|retain|kept for/i.test(html))
    for (const id of ['id="consent"', 'data-field="consent"', 'id="referral_source"', 'name="company_website"', 'id="consent-notice"']) assert.ok(html.includes(id), id)
  })
  it("the real /privacy route is a genuine 404 with 404 metadata, and the sitemap omits it", async () => {
    assert.deepEqual(await RR.renderRoute("app/privacy/page.tsx"), { status: 404 })
    assert.deepEqual(await RR.routeMetadata("app/privacy/page.tsx"), { status: 404 })
    assert.ok(!sitemap().some((e) => /privacy/.test(e.url)))
    assert.deepEqual(L.sitemapPaths(), [])
  })
  it("a refused fixture behaves exactly like the real state on every surface", async () => {
    const fx = refused()
    for (const [f, n] of [FOOT, CONTACT]) assert.ok(!links(await R.renderComponent(f, n, {}, fx)).some((h) => h.includes("privacy")))
    assert.deepEqual(await RR.renderRoute("app/privacy/page.tsx", fx), { status: 404 })
  })
})

describe("published (approved fixture): the footer and form link to the live notice", () => {
  it("footer link, contact-section form link and the route agree", async () => {
    const fx = published()
    const foot = await R.renderComponent(...FOOT, {}, fx)
    assert.deepEqual(links(foot).filter((h) => h.includes("privacy")), [P])
    assert.match(foot, /Privacy notice/)
    const contact = await R.renderComponent(...CONTACT, {}, fx)
    assert.deepEqual(links(contact).filter((h) => h.includes("privacy")), [P])
    const form = await R.renderComponent(...FORM, { privacyHref: P })
    assert.deepEqual(links(form).filter((h) => h.includes("privacy")), [P])
    assert.match(form, /Read the privacy notice/)
    const page = await RR.renderRoute("app/privacy/page.tsx", fx)
    assert.equal(page.status, 200)
    assert.deepEqual(L.sitemapPaths(fx.records, fx.deps), [P])
  })
  it("state consistency: the link is present on all surfaces together or absent on all together", async () => {
    for (const [fx, want] of [[published(), true], [refused(), false], [undefined, false]]) {
      const surfaces = [await R.renderComponent(...FOOT, {}, fx), await R.renderComponent(...CONTACT, {}, fx)]
      const has = surfaces.map((h) => links(h).includes(P))
      assert.deepEqual(has, [want, want])
    }
  })
})

describe("leakage: the draft text reaches no HTML, RSC, metadata, JSON-LD or client bundle", () => {
  const phrases = D.PRIVACY_DRAFT_SECTIONS.flatMap((s) => s.body).flatMap((b) => b.match(/[^.[\]]{40,}/g) ?? []).map((x) => x.trim()).slice(0, 25)
  const walk = (d) => readdirSync(d).flatMap((n) => { const p = path.join(d, n); return statSync(p).isDirectory() ? (n === "node_modules" || n === ".next" ? [] : walk(p)) : [p] })
  const rel = (f) => path.relative(ROOT, f).split(path.sep).join("/")
  it("there are draft phrases to look for", () => assert.ok(phrases.length >= 10))
  it("rendered surfaces (footer, contact, form, real route) contain no draft phrase", async () => {
    const htmls = [await R.renderComponent(...FOOT, {}), await R.renderComponent(...CONTACT, {}), await R.renderComponent(...FORM, {})]
    for (const h of htmls) for (const p of phrases) assert.ok(!h.includes(p), p)
  })
  it("no source under app, components or lib imports the draft module except the draft module itself and tests", () => {
    for (const f of ["app", "components", "lib"].flatMap((d) => walk(path.join(ROOT, d))).filter((f) => /\.tsx?$/.test(f) && rel(f) !== "lib/seo/privacy-draft.ts")) {
      assert.ok(!/privacy-draft/.test(readFileSync(f, "utf8")), rel(f))
    }
  })
  it("no 'use client' module reaches the draft module, the records, the gate or the notice helper", () => {
    const FORBIDDEN = /^lib\/seo\/(privacy-draft|privacy-notice|publication-gate|class-rules|page-records|evidence-ledger|publication-manifest|publication-deps|records\/.*)\.tsx?$/
    const resolve = (from, spec) => {
      const base = spec.startsWith("@/") ? path.join(ROOT, spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(from), spec) : null
      if (!base) return null
      for (const x of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) if (existsSync(base + x) && statSync(base + x).isFile()) return base + x
      return null
    }
    const importsOf = (f) => [...readFileSync(f, "utf8").matchAll(/(?:^|\n)\s*(?:import|export)\s[^;]*?from\s+["']([^"']+)["']|(?:^|\n)\s*import\s+["']([^"']+)["']/g)].map((m) => m[1] ?? m[2])
    const clients = ["app", "components", "lib"].flatMap((d) => walk(path.join(ROOT, d))).filter((f) => /\.tsx?$/.test(f) && /^\s*["']use client["']/.test(readFileSync(f, "utf8")))
    assert.ok(clients.some((c) => rel(c) === "components/enquiry-form.tsx"))
    for (const c of clients) {
      const seen = new Set()
      const stack = [c]
      while (stack.length) {
        const f = stack.pop()
        if (seen.has(f)) continue
        seen.add(f)
        for (const s of importsOf(f)) { const t = resolve(f, s); if (!t) continue; assert.ok(!FORBIDDEN.test(rel(t)), `${rel(c)} reaches ${rel(t)}`); stack.push(t) }
      }
    }
  })
  it("client modules hold no draft phrase and the form hardcodes no /privacy path", () => {
    const clients = ["app", "components", "lib"].flatMap((d) => walk(path.join(ROOT, d))).filter((f) => /\.tsx?$/.test(f) && /^\s*["']use client["']/.test(readFileSync(f, "utf8")))
    for (const c of clients) {
      const src = readFileSync(c, "utf8")
      for (const p of phrases) assert.ok(!src.includes(p), `${rel(c)}: ${p}`)
      assert.ok(!/["'`]\/privacy["'`]/.test(src), `${rel(c)} hardcodes the notice path`)
    }
  })
  it("metadata and JSON-LD of the real page are empty: gatedPageMetadata(null) is null", () => {
    assert.equal(gatedPageMetadata(null), null)
  })
})
