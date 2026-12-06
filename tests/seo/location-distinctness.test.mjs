// Release 05, lane LOC: the three location pages must be distinct pages, not one page with a place name swapped (anti-doorway).
import test, { describe, it } from "node:test"
import assert from "node:assert/strict"

const { LOCATION_DRAFT_LIST } = await import("@/lib/seo/records/locations")
const D = await import("../helpers/location-distinct.mjs")
const bodyText = (d) => d.sections.flatMap((s) => s.body).join(" ")
const pairs = LOCATION_DRAFT_LIST.flatMap((a, i) => LOCATION_DRAFT_LIST.slice(i + 1).map((b) => [a, b]))

describe("anti-doorway: pairwise overlap of body text stays under the stated thresholds", () => {
  it("there are exactly three drafts and three pairs", () => {
    assert.deepEqual(LOCATION_DRAFT_LIST.map((d) => d.slug), ["nairobi", "nakuru", "rongo"])
    assert.equal(pairs.length, 3)
  })
  for (const [a, b] of pairs) {
    it(`${a.slug} vs ${b.slug}: shared 6-word shingles <= 1 percent and shared 5-word shingles <= 2 percent of the smaller page`, () => {
      const o6 = D.overlap(bodyText(a), bodyText(b), 6)
      const o5 = D.overlap(bodyText(a), bodyText(b), 5)
      assert.ok(o6.ratio <= D.THRESHOLDS.shingle6, `6-word overlap ${o6.ratio}`)
      assert.ok(o5.ratio <= D.THRESHOLDS.shingle5, `5-word overlap ${o5.ratio}`)
    })
    it(`${a.slug} vs ${b.slug}: no shared paragraph, no shared heading, no shared FAQ question`, () => {
      const pa = new Set(a.sections.flatMap((s) => s.body.map((p) => p.toLowerCase())))
      assert.deepEqual(b.sections.flatMap((s) => s.body).filter((p) => pa.has(p.toLowerCase())), [])
      const ha = new Set(a.sections.map((s) => s.heading.toLowerCase()))
      assert.deepEqual(b.sections.map((s) => s.heading).filter((h) => ha.has(h.toLowerCase())), [])
    })
  }
  it("each page has real depth: at least the stated minimum of body words", () => {
    for (const d of LOCATION_DRAFT_LIST) assert.ok(D.words(bodyText(d)).length >= D.THRESHOLDS.minWords, d.slug)
  })
  it("each page has its own buyer intent, metadata and answer-first opening section", () => {
    assert.equal(new Set(LOCATION_DRAFT_LIST.map((d) => d.intent)).size, 3)
    assert.equal(new Set(LOCATION_DRAFT_LIST.map((d) => d.metaTitle)).size, 3)
    assert.equal(new Set(LOCATION_DRAFT_LIST.map((d) => d.metaDescription)).size, 3)
    for (const d of LOCATION_DRAFT_LIST) {
      assert.equal(d.sections[0].id, "answer")
      assert.match(d.sections[0].body[0], new RegExp(d.slug === "rongo" ? "Rongo" : d.slug === "nairobi" ? "Nairobi" : "Nakuru"))
    }
  })
  it("each page is about its own place: it names that place often and never names another location page's place", () => {
    const names = { nairobi: "Nairobi", nakuru: "Nakuru", rongo: "Rongo" }
    for (const d of LOCATION_DRAFT_LIST) {
      const text = d.sections.flatMap((s) => [s.heading, ...s.body]).join(" ") + ` ${d.metaTitle} ${d.metaDescription}`
      assert.ok((text.match(new RegExp(names[d.slug], "g")) ?? []).length >= 5, `${d.slug} names its own place too rarely`)
      for (const [slug, n] of Object.entries(names)) if (slug !== d.slug) assert.ok(!text.includes(n), `${d.slug} mentions ${n}`)
    }
  })
  it("the measure can fail: a clone of the Nairobi text with the place name swapped is far over every threshold", () => {
    const nairobi = bodyText(LOCATION_DRAFT_LIST[0])
    const clone = nairobi.replaceAll("Nairobi", "Mombasa")
    const o6 = D.overlap(nairobi, clone, 6)
    assert.ok(o6.ratio > 0.9, `clone overlap ${o6.ratio}`)
    assert.ok(o6.ratio > D.THRESHOLDS.shingle6 * 50)
    assert.ok(D.overlap(nairobi, clone, 5).ratio > D.THRESHOLDS.shingle5 * 20)
  })
  it("a light rewrite of a clone (one word per sentence changed) still fails the measure", () => {
    const nairobi = bodyText(LOCATION_DRAFT_LIST[0])
    const light = nairobi.replaceAll("Nairobi", "Kisumu").replace(/\b(usually|often|sensible|useful)\b/g, "typical")
    assert.ok(D.overlap(nairobi, light, 6).ratio > D.THRESHOLDS.shingle6)
  })
})
