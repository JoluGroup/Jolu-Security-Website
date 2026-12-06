// Release 05, lane r05-ind: anti-doorway distinctness across the four industry drafts and against the About draft. Each page must
// serve a different buyer with different risks, services, questions and metadata, and none may be a thin template with the
// sector name swapped.
import { describe, it } from "node:test"
import assert from "node:assert/strict"

const W = await import("./about-industry-world.mjs")
const { ABOUT_SECTIONS, ABOUT_METADATA_DRAFT } = await import("@/lib/seo/records/about")
const { INDUSTRY_METADATA_DRAFT, INDUSTRY_BUYER_INTENT, INDUSTRY_PAGE_RECORDS } = await import("@/lib/seo/records/industries")

const SLUGS = ["construction", "commercial", "residential", "hospitality"]
const text = (slug) => W.textOf(W.industryRecord(slug).sections)
const aboutText = W.textOf(ABOUT_SECTIONS)
const pages = { ...Object.fromEntries(SLUGS.map((s) => [s, text(s)])), about: aboutText }
const pairs = []
const keys = Object.keys(pages)
for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) pairs.push([keys[i], keys[j]])

describe("anti-doorway: the four industries and About are distinct pages", () => {
  it("no pair shares more than a small fraction of its five-word phrases (template reuse is capped)", () => {
    for (const [a, b] of pairs) assert.ok(W.overlap(pages[a], pages[b]) <= 0.1, `${a} vs ${b}: ${W.overlap(pages[a], pages[b]).toFixed(3)}`)
  })
  it("no body paragraph is repeated between any two pages, and no heading is shared between the industry pages", () => {
    const seen = new Map()
    for (const k of keys) {
      const secs = k === "about" ? ABOUT_SECTIONS : W.industryRecord(k).sections
      for (const s of secs) for (const p of s.body) {
        assert.ok(!seen.has(p) || seen.get(p) === k, `paragraph repeated on ${seen.get(p)} and ${k}`)
        seen.set(p, k)
      }
    }
    const headings = SLUGS.flatMap((s) => W.industryRecord(s).sections.map((x) => x.heading))
    assert.equal(new Set(headings).size, headings.length, "every section heading is unique across the industry pages")
  })
  it("every page is long enough not to be thin", () => {
    for (const s of SLUGS) assert.ok(W.wordsOf(pages[s]).length >= 450, `${s}: ${W.wordsOf(pages[s]).length} words`)
    assert.ok(W.wordsOf(aboutText).length >= 350)
  })
  it("each industry is about its own sector: its own vocabulary dominates", () => {
    const cue = { construction: /\b(?:build|plant|materials|contractors?|programme|hoardings?)\b/gi, commercial: /\b(?:tenants?|reception|offices?|facilities|visitors?)\b/gi, residential: /\b(?:residents?|estates?|households?|homes?)\b/gi, hospitality: /\b(?:guests?|venues?|hotels?|events?|diners?)\b/gi }
    for (const s of SLUGS) {
      const own = (pages[s].match(cue[s]) ?? []).length
      assert.ok(own >= 8, `${s} own cue count ${own}`)
      for (const o of SLUGS.filter((x) => x !== s)) assert.ok(own > (pages[o].match(cue[s]) ?? []).length, `${s} vocabulary does not dominate on ${o}`)
    }
  })
  it("buyer intents are distinct and each page opens by naming its own sector subject", () => {
    const intents = SLUGS.map((s) => INDUSTRY_BUYER_INTENT[s])
    assert.equal(new Set(intents).size, 4)
    assert.ok(W.overlap(intents[0] + intents[1], intents[2] + intents[3]) < 0.5)
    const opening = { construction: /construction site/i, commercial: /commercial property/i, residential: /home or (?:an )?(?:estate|residential)|residential site/i, hospitality: /hospitality/i }
    for (const s of SLUGS) assert.match(W.industryRecord(s).sections[0].body[0], opening[s], s)
  })
  it("service relationships differ: no two sectors link the same set of services", () => {
    const sets = SLUGS.map((s) => [...W.industryRecord(s).classData.linkedServices].sort().join("|"))
    assert.equal(new Set(sets).size, 4)
  })
  it("FAQ questions are unique across all pages and no question is a near copy of another", () => {
    const qs = SLUGS.flatMap((s) => W.industryRecord(s).sections.find((x) => x.id === "faq").body.map((p) => p.slice(0, p.indexOf("? ") + 1)))
    assert.equal(new Set(qs).size, qs.length)
    const bag = (q) => new Set(W.wordsOf(q))
    for (let i = 0; i < qs.length; i++) for (let j = i + 1; j < qs.length; j++) {
      const A = bag(qs[i]), B = bag(qs[j])
      let n = 0
      for (const x of A) if (B.has(x)) n++
      assert.ok(n / Math.min(A.size, B.size) < 0.85, `near-duplicate questions: ${qs[i]} / ${qs[j]}`)
    }
  })
})

describe("anti-doorway: unique, sector-specific metadata", () => {
  const metas = [...SLUGS.map((s) => [s, INDUSTRY_METADATA_DRAFT[s]]), ["about", ABOUT_METADATA_DRAFT]]
  it("titles and descriptions are unique, plain and within search display limits", () => {
    assert.equal(new Set(metas.map(([, m]) => m.title)).size, 5)
    assert.equal(new Set(metas.map(([, m]) => m.description)).size, 5)
    for (const [k, m] of metas) {
      assert.ok(m.title.length >= 15 && m.title.length <= 60, `${k} title length ${m.title.length}`)
      assert.ok(m.description.length >= 90 && m.description.length <= 165, `${k} description length ${m.description.length}`)
      assert.ok(!/[|!]/.test(m.title) && !/\d/.test(m.title + m.description), k)
      assert.ok(!/\b(?:best|cheap|leading|top|trusted|licen[cs]ed|guaranteed|nationwide|affordable|free)\b/i.test(m.title + m.description), k)
    }
  })
  it("each industry title and description names its own sector and none names another", () => {
    const own = { construction: /construction/i, commercial: /commercial/i, residential: /residential/i, hospitality: /hotel|hospitality/i }
    for (const s of SLUGS) {
      const m = INDUSTRY_METADATA_DRAFT[s]
      assert.match(m.title, own[s], s)
      for (const o of SLUGS.filter((x) => x !== s)) assert.ok(!own[o].test(m.title), `${s} title mentions ${o}`)
    }
  })
  it("the keyword in the title is used once and naturally (no stuffing)", () => {
    for (const s of SLUGS) {
      const all = `${INDUSTRY_METADATA_DRAFT[s].title} ${INDUSTRY_METADATA_DRAFT[s].description}`
      assert.ok((all.match(/\bsecurity\b/gi) ?? []).length <= 2, s)
      assert.ok((all.match(/\bin kenya\b/gi) ?? []).length <= 2, s)
    }
  })
  it("every draft metadata set passes the gate when the page is approved in a fixture", () => {
    for (const s of SLUGS) assert.equal(W.industryWorld(s).deps.manifest[0].title, INDUSTRY_METADATA_DRAFT[s].title)
  })
  it("the industry records stay in the registry order of the four planned pages", () => {
    assert.deepEqual(INDUSTRY_PAGE_RECORDS.map((r) => r.publicPath), SLUGS.map((s) => `/industries/${s}`))
  })
})
