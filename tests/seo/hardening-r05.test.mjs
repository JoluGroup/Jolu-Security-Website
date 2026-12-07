// Release 05 hardening (independent review follow-up, lane HARD).
//  (E) the known-slug check of the gate is a REDUNDANT defence: with it removed, /locations/migori, /industries/educational and
//      /industries/retail are still refused by independent checks. The mutant is EQUIVALENT (documented in
//      tests/helpers/gate-mutants.mjs as "known-slug check removed"), NOT killed; this file shows which checks carry the refusal.
//  (A) Migori exclusivity is enforced for every page class and on every rendered or declared surface (cases live in
//      tests/helpers/class-world.mjs and run in tests/seo/class-pages.test.mjs and tests/seo/class-gate-mutation.test.mjs; here a
//      direct end-to-end check of the metadata and JSON-LD surfaces).
//  (D) the hardening queue document exists and carries one entry per open finding.
import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"

const ROOT = path.resolve(import.meta.dirname, "../..")
const G = await import("@/lib/seo/publication-gate")
const W = await import("../helpers/gate-world.mjs")
const C = await import("../helpers/class-world.mjs")

const CHAIN = ["lib/seo/page-classes.ts", "lib/seo/publication-requirements.ts", "lib/seo/class-rules.ts", "lib/seo/publication-gate.ts"]
const KNOWN_SLUG_CHECK = 'else if (!knownSlugs(r.kind).includes(slug)) reasons.push("slug is not a planned page")'
let counter = 0
async function gateWithoutKnownSlugCheck(dir) {
  const files = new Map(CHAIN.map((f) => [f, readFileSync(path.join(ROOT, f), "utf8")]))
  const gate = files.get(CHAIN[3])
  assert.equal(gate.split(KNOWN_SLUG_CHECK).length - 1, 1, "the known-slug check must exist exactly once")
  files.set(CHAIN[3], gate.replace(KNOWN_SLUG_CHECK, () => "else if (false) void 0"))
  const id = counter++
  const urls = new Map()
  for (const f of CHAIN) {
    let src = files.get(f)
    for (const [g, url] of urls) src = src.replaceAll(`"@/lib/seo/${path.basename(g, ".ts")}"`, `"${url}"`)
    const out = path.join(dir, `h${id}-${path.basename(f)}`)
    writeFileSync(out, src)
    urls.set(f, pathToFileURL(out).href)
  }
  return import(urls.get(CHAIN[3]))
}

const retarget = (w, publicPath, slugKey) => {
  const slug = publicPath.split("/").pop()
  w.record.slug = slug
  if (slugKey) w.record[slugKey] = slug
  w.record.publicPath = publicPath
  w.record.plannedPath = `${publicPath}/`
  w.record.approval.path = publicPath
  w.deps.manifest[0].publicPath = publicPath
  w.deps.manifest[0].routeFile = `app${publicPath}/page.tsx`
  return w
}
const worlds = {
  "/locations/migori": (mod) => { W.setDigestFn(mod.contentDigest); return W.redigest(retarget(W.world(W.NAIROBI), "/locations/migori", "locationId")) },
  "/industries/educational": (mod) => C.finalize(retarget(C.classWorld(C.PATHS.construction, {}, mod), "/industries/educational"), mod),
  "/industries/retail": (mod) => C.finalize(retarget(C.classWorld(C.PATHS.construction, {}, mod), "/industries/retail"), mod),
}

test("with the known-slug check removed, migori, educational and retail are still refused by independent checks (M3 is an equivalent mutant, not a kill)", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "hard-m3-"))
  try {
    const mutated = await gateWithoutKnownSlugCheck(dir)
    for (const [p, build] of Object.entries(worlds)) {
      // the unmutated gate refuses it, and names the known-slug check
      const real = G.evaluatePublication(build(G).record, build(G).deps)
      assert.equal(real.published, false, p)
      assert.ok(real.reasons.includes("slug is not a planned page"), `${p}: ${real.reasons.join("; ")}`)
      // the mutated gate no longer says so, yet still refuses, with at least two other independent reasons
      const w = build(mutated)
      const m = mutated.evaluatePublication(w.record, w.deps)
      assert.equal(m.published, false, `${p} PUBLISHED with the known-slug check removed`)
      assert.ok(!m.reasons.includes("slug is not a planned page"), `${p}: mutant did not remove the check`)
      assert.ok(m.reasons.some((r) => /plannedPath does not match publicPath or the keyword registry/.test(r)), `${p}: ${m.reasons.join("; ")}`)
      assert.ok(m.reasons.some((r) => /page has no canonical evidence requirements/.test(r)), `${p}: ${m.reasons.join("; ")}`)
    }
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

test("regression: /locations/migori, /industries/educational and /industries/retail are refused, have no route, no record and no known slug", () => {
  for (const [p, build] of Object.entries(worlds)) {
    const w = build(G)
    const d = G.evaluatePublication(w.record, w.deps)
    assert.equal(d.published, false, p)
    assert.ok(d.reasons.length >= 3, `${p}: ${d.reasons.join("; ")}`)
    assert.ok(!existsSync(path.join(ROOT, "app", p, "page.tsx")), `${p} has a route file`)
    assert.equal(G.getPublishedPage(p.startsWith("/locations") ? "location" : "industry", p.split("/").pop(), [w.record], w.deps), null, p)
  }
  assert.ok(!G.knownSlugs("location").includes("migori"))
  assert.ok(!G.knownSlugs("industry").includes("educational") && !G.knownSlugs("industry").includes("retail"))
})

test("Migori on a non-Rongo location reaches neither the gate's metadata nor its JSON-LD: the page is not published at all", async () => {
  const { gatedPageMetadata } = await import("@/lib/seo/page-metadata")
  W.setDigestFn(G.contentDigest)
  const control = W.redigest(W.world(W.NAIROBI))
  assert.notEqual(G.publishRecord(control.record, control.deps), null, "control: the same fixture without Migori publishes")
  assert.notEqual(gatedPageMetadata(G.publishRecord(control.record, control.deps)), null)
  const NAP_CASES = [{ displayName: "Migori Test Office" }, { streetAddress: "1 Migori Road" }, { locality: "Migori" }]
  for (const nap of NAP_CASES) {
    W.setDigestFn(G.contentDigest)
    const w = W.redigest(W.world(W.NAIROBI, { nap }))
    const page = G.publishRecord(w.record, w.deps)
    assert.equal(page, null, JSON.stringify(nap))
    assert.equal(gatedPageMetadata(page), null)
  }
  // the manifest title and description become metadata and the H1: they are refused the same way
  for (const over of [{ title: "Security in Migori County" }, { description: "We also cover Migori County." }]) {
    W.setDigestFn(G.contentDigest)
    const w = W.world(W.NAKURU)
    w.deps.manifest[0] = { ...w.deps.manifest[0], ...over }
    W.redigest(w)
    assert.equal(G.publishRecord(w.record, w.deps), null, JSON.stringify(over))
  }
})

test("the hardening queue records F2 to F7 with the required fields, F2 and F3 closed by this lane", () => {
  const doc = readFileSync(path.join(ROOT, "docs/seo/hardening-queue-r05.md"), "utf8")
  for (const f of ["F2", "F3", "F4", "F5", "F6", "F7"]) assert.match(doc, new RegExp(`^## ${f}\\b`, "m"), f)
  for (const field of ["Severity", "Affected component", "Practical impact", "Existing compensating controls", "Recommended remediation", "Remediation milestone", "Blocks publication", "Blocks production launch", "Status"]) {
    assert.ok((doc.match(new RegExp(`\\*\\*${field}`, "g")) ?? []).length >= 6, field)
  }
  assert.match(doc, /^## F2[^\n]*\n[\s\S]*?\*\*Status\*\*: CLOSED/m)
  assert.match(doc, /^## F3[^\n]*\n[\s\S]*?\*\*Status\*\*: CLOSED/m)
  assert.match(doc, /^## F1\b[^\n]*CLOSED/m)
})

test("the ingestion guide documents the outside-the-repository allowlist for --out", () => {
  const doc = readFileSync(path.join(ROOT, "docs/management/evidence-ingestion.md"), "utf8")
  assert.match(doc, /outside the repository/i)
  assert.match(doc, /allowlist/i)
  assert.match(doc, /exit 2/i)
})
