// Release 05, insights lane: the four educational guides (how to choose, how to verify a PSRA licence, guard cost drivers, CCTV cost
// drivers) are written as UNPUBLISHED drafts. These tests prove: the drafts are not publishable and the real routes stay 404; the
// drafts are substantive (a minimum length and section count), distinct, answer-first and free of any money amount or pricing claim;
// every original keyword row mapped to the guides is preserved; and, in ISOLATED FIXTURES ONLY (never the real ledger, manifest or
// records), a guide whose statements are verified would publish with Article + FAQPage markup that agrees with the visible page.
import test, { describe, it } from "node:test"
import assert from "node:assert/strict"

const C = await import("../helpers/class-world.mjs")
const RR = await import("../helpers/route-render.mjs")
const G = await import("@/lib/seo/publication-gate")
const L = await import("@/lib/seo/links")
const I = await import("@/lib/seo/records/insights")
const { buildPageJsonLd } = await import("@/lib/seo/page-json-ld")
const { buildInsightJsonLd, faqPairs } = await import("@/lib/seo/insight-json-ld")
const { INSIGHT_SLUGS } = await import("@/lib/seo/page-classes")
const { ALL_PAGE_RECORDS } = await import("@/lib/seo/page-records")
const { defaultDeps } = await import("@/lib/seo/publication-deps")
const { WORKBOOK_KEYWORDS } = await import("@/lib/seo/keyword-map")
const { keywordStages } = await import("@/lib/seo/traceability")

const RECORDS = I.INSIGHT_PAGE_RECORDS
const COST = ["how-much-does-it-cost-to-hire-a-security-guard-in-kenya", "how-much-does-cctv-installation-cost-in-kenya"]
const pathOf = (r) => r.publicPath
const routeFile = (p) => `app${p}/page.tsx`
const clone = (x) => JSON.parse(JSON.stringify(x))
const textOf = (r) => [...r.sections.flatMap((s) => [s.heading, ...s.body]), I.INSIGHT_METADATA_DRAFTS[r.slug].title, I.INSIGHT_METADATA_DRAFTS[r.slug].description]
const wordCount = (r) => r.sections.flatMap((s) => [s.heading, ...s.body]).join(" ").split(/\s+/).filter(Boolean).length

/**
 * An approved FIXTURE of a real draft: the draft's own sections, links and metadata, with its sources and statements marked verified
 * and attested in a fixture ledger. This is exactly what a human verification would produce, so it shows what the gate would
 * accept. `edit(world)` lets a case change the world; the reviewers' digests and manifest bindings are recomputed afterwards.
 */
function verifiedWorld(record, edit) {
  const md = I.INSIGHT_METADATA_DRAFTS[record.slug]
  const sources = record.classData.sources.map((s) => ({ ...s, verification: "verified" }))
  const statements = record.classData.statements.map((s) => ({ ...s, verification: "verified" }))
  const w = C.classWorld(pathOf(record), { sections: clone(record.sections), title: md.title, description: md.description, classData: { sources, statements, links: [...record.classData.links] }, extraEvidence: sources.map((s) => s.evidenceId) })
  for (const s of sources) w.deps.ledger.find((e) => e.id === s.evidenceId).attested = { sourceId: s.sourceId, citation: s.citation, authority: s.authority }
  // the shared fixture only knows the page's own -01 id for sections; give every cited id an entry
  for (const id of w.record.sections.flatMap((s) => s.evidenceIds)) if (!w.deps.ledger.some((e) => e.id === id)) w.deps.ledger.push(C.entry(id, {}))
  if (edit) edit(w)
  return C.finalize(w)
}
const reasonsOf = (w) => C.evalWorld(w).reasons

describe("the four guides are unpublished drafts and the real routes stay 404", () => {
  it("there is exactly one record per planned insight slug", () => {
    assert.deepEqual(RECORDS.map((r) => r.slug).sort(), [...INSIGHT_SLUGS].sort())
    assert.deepEqual(ALL_PAGE_RECORDS.filter((r) => r.kind === "insight").map((r) => r.slug).sort(), [...INSIGHT_SLUGS].sort())
  })
  for (const r of RECORDS) {
    it(`${r.slug}: unpublished, no approval, refused by the real gate`, () => {
      assert.equal(r.status, "unpublished")
      assert.equal(r.approval, null)
      assert.equal(r.kind, "insight")
      assert.ok(r.sections.length > 0, "draft content is present")
      const d = G.evaluatePublication(r, defaultDeps())
      assert.equal(d.published, false)
      assert.equal(G.getPublishedPage("insight", r.slug), null)
    })
  }
  it("the real ledger and manifest stay empty and no insight is published", () => {
    const d = defaultDeps()
    assert.deepEqual(d.manifest, [])
    assert.deepEqual(d.ledger, [])
    assert.deepEqual(G.publishedPagePaths().filter((p) => p.startsWith("/insights/")), [])
    assert.deepEqual(L.sitemapPaths().filter((p) => p.startsWith("/insights/")), [])
  })
  for (const r of RECORDS) {
    it(`${r.slug}: the real route answers a genuine 404 and its metadata is not available`, async () => {
      const rr = await RR.renderRoute(routeFile(pathOf(r)))
      assert.equal(rr.status, 404)
      const md = await RR.routeMetadata(routeFile(pathOf(r)))
      assert.equal(md.status, 404)
    })
    it(`${r.slug}: no structured data, metadata or link leaks from the unpublished draft`, () => {
      assert.equal(buildPageJsonLd(r), null)
      assert.equal(buildPageJsonLd(clone(r)), null)
      assert.equal(L.isLinkable(pathOf(r)), false)
    })
  }
})

describe("each guide is substantive, answer-first and distinct", () => {
  for (const r of RECORDS) {
    it(`${r.slug}: meets the minimum length, section and FAQ floors`, () => {
      assert.ok(wordCount(r) >= I.INSIGHT_MIN_WORDS, `${wordCount(r)} words`)
      assert.ok(r.sections.length >= I.INSIGHT_MIN_SECTIONS, `${r.sections.length} sections`)
      assert.ok(faqPairs(r.sections).length >= I.INSIGHT_MIN_FAQ, "FAQ count")
      for (const s of r.sections) for (const p of s.body) assert.ok(p.split(/\s+/).length >= 12, `${s.id}: paragraph under 12 words`)
    })
    it(`${r.slug}: the first section is the short answer and carries no FAQ`, () => {
      assert.equal(r.sections[0].id, "answer")
      assert.equal(r.sections[0].heading, "The short answer")
      assert.ok(r.sections[0].body.length >= 1 && r.sections[0].body[0].split(/\s+/).length >= 20)
      assert.ok(r.sections.slice(0, r.sections.length - faqPairs(r.sections).length).every((s) => !/^faq-/.test(s.id)), "FAQ sections come last")
    })
    it(`${r.slug}: it ends with the site-assessment enquiry pathway and states nothing about the company`, () => {
      const s = r.sections.find((x) => x.id === "assessment")
      assert.ok(s, "an assessment section")
      assert.match(s.body.join(" "), /site assessment/i)
      assert.match(s.body.join(" "), /enquiry/i)
      for (const t of textOf(r)) assert.ok(!/\b(jolu|we|our|ours|us|ourselves)\b/i.test(t), `self reference in: ${t.slice(0, 60)}`)
    })
    it(`${r.slug}: no URL, internal path, placeholder or rendered link text in the prose`, () => {
      for (const t of textOf(r)) {
        assert.ok(!/https?:\/\/|www\.|(?:^|[\s(])\/(?:services|locations|industries|insights|about|privacy)/i.test(t), t.slice(0, 60))
        assert.ok(!/\[\[|\]\]|\bTODO\b|\bTBD\b|lorem ipsum|\bverify\s*:/i.test(t), t.slice(0, 60))
      }
    })
    it(`${r.slug}: no keyword stuffing (the primary phrase is not repeated in the prose)`, () => {
      const kw = I.insightKeywords(r.slug)[0].keyword
      const body = r.sections.flatMap((s) => s.body).join(" ").toLowerCase()
      assert.ok(body.split(kw).length - 1 <= 1, `"${kw}" repeated`)
      const words = body.split(/\W+/).filter((w) => w.length > 4)
      const freq = new Map()
      for (const w of words) freq.set(w, (freq.get(w) ?? 0) + 1)
      for (const [w, n] of freq) assert.ok(n / words.length < 0.06, `"${w}" is ${n} of ${words.length} words`)
    })
  }
  it("metadata drafts are unique, within search display limits and meaningful", () => {
    const m = RECORDS.map((r) => I.INSIGHT_METADATA_DRAFTS[r.slug])
    assert.equal(new Set(m.map((x) => x.title)).size, 4)
    assert.equal(new Set(m.map((x) => x.description)).size, 4)
    for (const x of m) {
      assert.ok(x.title.length >= 25 && x.title.length <= 65, x.title)
      assert.ok(x.description.length >= 90 && x.description.length <= 200, x.description)
      assert.ok(!/\d/.test(x.title + x.description))
    }
  })
  it("the four guides have distinct buyer intent: no paragraph, section heading or question is shared and 4-word overlap is low", () => {
    const shingles = (r) => {
      const w = r.sections.flatMap((s) => s.body).join(" ").toLowerCase().split(/\W+/).filter(Boolean)
      return new Set(w.slice(0, w.length - 3).map((_, i) => w.slice(i, i + 4).join(" ")))
    }
    const paras = new Set()
    const heads = new Map()
    for (const r of RECORDS) {
      for (const s of r.sections) {
        for (const p of s.body) { assert.ok(!paras.has(p), `shared paragraph: ${p.slice(0, 50)}`); paras.add(p) }
        if (s.id.startsWith("faq-")) { assert.ok(!heads.has(s.heading), `shared question: ${s.heading}`); heads.set(s.heading, r.slug) }
      }
    }
    for (let i = 0; i < RECORDS.length; i++) for (let j = i + 1; j < RECORDS.length; j++) {
      const a = shingles(RECORDS[i]), b = shingles(RECORDS[j])
      const shared = [...a].filter((x) => b.has(x)).length
      assert.ok(shared / Math.min(a.size, b.size) < 0.12, `${RECORDS[i].slug} vs ${RECORDS[j].slug}: ${shared}`)
    }
  })
})

describe("no money amount, range or pricing claim in any guide (04B pricing policy)", () => {
  const BAD = /\b(?:kes|kshs?|shillings?|usd|dollars?|euros?|bob)\b|[$£€]|\b(?:discount\w*|guarantee\w*|cheap\w*|lowest|rate cards?|price (?:lists?|ranges?|bands?)|as low as|starting (?:at|from)|packages? from|free of charge|affordable|competitive|best price|value for money)\b/i
  for (const r of RECORDS) {
    it(`${r.slug}: no numeral, currency, range, rate, discount, guarantee or cheapest wording in any draft text or metadata`, () => {
      for (const t of textOf(r)) assert.ok(!BAD.test(t), `forbidden pricing wording in: ${t.slice(0, 80)}`)
    })
    it(`${r.slug}: no figure next to a price word, and no digit at all in a cost guide`, () => {
      for (const t of textOf(r)) {
        assert.ok(!/(?:cost|price|rate|fee|charge|quotation|budget)\w*[^.?!]{0,40}\d|\d[^.?!]{0,24}(?:cost|price|rate|fee|charge|quotation|budget)/i.test(t), t.slice(0, 80))
        if (COST.includes(r.slug)) assert.ok(!/\d/.test(t), `digit in cost guide: ${t.slice(0, 80)}`)
      }
    })
  }
  it("the two cost guides explain cost drivers, quotation structure and what to compare", () => {
    for (const slug of COST) {
      const r = RECORDS.find((x) => x.slug === slug)
      const all = r.sections.flatMap((s) => s.body).join(" ").toLowerCase()
      for (const must of ["cost driver", "quotation", "compare", "ask", "site assessment"]) assert.ok(all.includes(must), `${slug} lacks "${must}"`)
      assert.ok(r.sections.some((s) => /quotation is usually structured/i.test(s.heading)), `${slug}: a section on how quotations are structured`)
    }
  })
  it("the verified fixture of each guide passes the gate pricing rules; injecting any pricing claim is refused for pricing wording", () => {
    const CLAIMS = [
      "A guard costs KES 25,000 each month for a standard post in the estate.",
      "Our rates start from 500 per hour for each guard on a post.",
      "A fixed price is guaranteed for the whole contract period in writing.",
      "This is the cheapest guard arrangement available anywhere in Kenya today.",
      "Every installation includes a discount of ten percent on the first order.",
      "Prices range from low to high depending on the supplier chosen by you.",
    ]
    for (const r of RECORDS) {
      assert.equal(C.publishes(verifiedWorld(r)), true, `${r.slug} clean fixture`)
      for (const c of CLAIMS) {
        const w = verifiedWorld(r, (x) => { x.record.sections[1].body = [...x.record.sections[1].body, c] })
        const why = reasonsOf(w)
        assert.ok(why.some((x) => /claim-sensitive wording/.test(x)), `${r.slug}: "${c}" was not refused (${JSON.stringify(why)})`)
      }
    }
  })
})

describe("every keyword row mapped to the guides is preserved", () => {
  const ids = (slug) => [...I.INSIGHT_KEYWORD_PLAN[slug].primary, ...I.INSIGHT_KEYWORD_PLAN[slug].absorbed]
  it("each workbook row planned at a guide's path is a primary row of that guide", () => {
    for (const r of RECORDS) {
      const planned = WORKBOOK_KEYWORDS.filter((k) => k.plannedPath === `${pathOf(r)}/`).map((k) => k.id).sort()
      assert.deepEqual([...I.INSIGHT_KEYWORD_PLAN[r.slug].primary].sort(), planned, r.slug)
      assert.ok(planned.length >= 1)
    }
  })
  it("absorbed rows exist in the registry, keep their own planned path (nothing dropped) and are consolidated into exactly one guide", () => {
    const seen = new Set()
    for (const r of RECORDS) for (const id of ids(r.slug)) {
      assert.ok(!seen.has(id), `${id} is claimed by two guides`)
      seen.add(id)
      const k = WORKBOOK_KEYWORDS.find((x) => x.id === id)
      assert.ok(k, id)
      assert.equal(k.disposition, "editorial")
      assert.equal(k.intent, "Informational")
    }
    assert.deepEqual([...seen].sort(), ["KW-293", "KW-294", "KW-295", "KW-296", "KW-299", "KW-311"])
    assert.equal(WORKBOOK_KEYWORDS.length, 311, "the registry still holds every row")
  })
  it("insightKeywords resolves registry text (the plan stores ids, never keyword text)", () => {
    for (const r of RECORDS) {
      const ks = I.insightKeywords(r.slug)
      assert.equal(ks.length, ids(r.slug).length)
      assert.ok(ks.every((k) => typeof k.keyword === "string" && k.keyword.length > 0))
    }
    assert.ok(!/KW-\d/.test(JSON.stringify(RECORDS)), "no keyword id or keyword block inside page content")
  })
  it("pricing-intent rows are addressed by cost-driver content and licensing rows by sourced statements", () => {
    const stages = new Map(keywordStages().map((s) => [s.id, s]))
    for (const id of ["KW-293", "KW-299"]) {
      assert.equal(stages.get(id).educationalPricing, true, id)
      assert.equal(stages.get(id).published, false, id)
    }
    for (const id of ["KW-293", "KW-294", "KW-295", "KW-296", "KW-299", "KW-311"]) assert.equal(stages.get(id).published, false, id)
  })
  it("the intent each absorbed row asks for is answered inside its guide", () => {
    const text = (slug) => RECORDS.find((r) => r.slug === slug).sections.map((s) => `${s.heading} ${s.body.join(" ")}`).join(" ").toLowerCase()
    assert.ok(/questions to ask/.test(text("how-to-choose-a-security-company-in-kenya")))
    assert.ok(/psra licence and registration mean/.test(text("how-to-verify-a-security-company-psra-licence")))
  })
})

describe("an approved fixture of each guide publishes consistently across every channel", () => {
  for (const r of RECORDS) {
    it(`${r.slug}: render, metadata, Article/FAQPage markup, sitemap and layers agree`, async () => {
      const w = verifiedWorld(r)
      assert.deepEqual(reasonsOf(w), [])
      const fx = { records: [w.record], deps: w.deps }
      const html = await RR.renderRoute(routeFile(pathOf(r)), fx)
      assert.equal(html.status, 200)
      const md = I.INSIGHT_METADATA_DRAFTS[r.slug]
      const dec = (s) => s.replace(/&#x27;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"')
      const page = dec(html.html)
      assert.ok(page.includes(`>${md.title}</h1>`), "h1 is the manifest title")
      for (const s of r.sections) assert.ok(page.includes(s.heading), `rendered heading ${s.id}`)
      const meta = await RR.routeMetadata(routeFile(pathOf(r)), fx)
      assert.equal(meta.status, 200)
      assert.equal(meta.metadata.description, md.description)
      const published = G.getPublishedPage("insight", r.slug, fx.records, fx.deps)
      const ld = buildPageJsonLd(published)
      assert.ok(Array.isArray(ld["@graph"]))
      const [article, faq] = ld["@graph"]
      assert.equal(article["@type"], "Article")
      assert.equal(faq["@type"], "FAQPage")
      assert.equal(article.headline, md.title)
      assert.equal(article.description, md.description)
      assert.equal(article.url, faq.url)
      assert.equal(article.mainEntityOfPage["@id"], faq["@id"])
      // consistency: every FAQ question and answer in the markup is visible text on the page, and every visible FAQ section is in the markup
      const pairs = faqPairs(r.sections)
      assert.equal(faq.mainEntity.length, pairs.length)
      faq.mainEntity.forEach((q, i) => {
        assert.equal(q.name, pairs[i].question)
        assert.equal(q.acceptedAnswer.text, pairs[i].answer)
        assert.ok(page.includes(q.name), "question visible")
        for (const para of r.sections.find((s) => s.heading === q.name).body) assert.ok(page.includes(para), "answer visible")
      })
      const json = JSON.stringify(ld)
      assert.ok(!/KES|\d{3},\d{3}/.test(json))
      assert.ok(!/"(?:offers|priceRange|aggregateRating|review|author|datePublished|dateModified)"/.test(json))
      assert.deepEqual(L.sitemapPaths(fx.records, fx.deps), [pathOf(r)])
    })
  }
  it("the markup builder returns nothing for a guide without FAQ sections and never for unpublished records", () => {
    assert.equal(buildInsightJsonLd({ url: "https://x.test/a", sections: [{ id: "answer", heading: "h", body: ["b"] }], title: "t", description: "d", websiteId: "w", organizationId: "o" }), null)
    assert.equal(buildPageJsonLd(RECORDS[0]), null)
  })
  it("links render only for published targets: an unpublished linked guide or service is dropped", async () => {
    const r = RECORDS.find((x) => x.slug === "how-to-choose-a-security-company-in-kenya")
    const w = verifiedWorld(r)
    const fx = { records: [w.record], deps: w.deps }
    const html = (await RR.renderRoute(routeFile(pathOf(r)), fx)).html
    for (const href of r.classData.links) assert.ok(!html.includes(`href="${href}"`), `${href} dropped while unpublished`)
  })
  it("the class gate refuses a guide that links to itself, to an unknown page or twice to the same page", () => {
    const r = RECORDS[0]
    for (const links of [[pathOf(r)], ["/insights/not-a-page"], ["/services/manned-guarding", "/services/manned-guarding"]]) {
      const w = verifiedWorld(r, (x) => { x.record.classData.links = links })
      assert.equal(C.publishes(w), false, JSON.stringify(links))
    }
  })
})

test("the page-class JSON-LD change leaves other classes untouched (an insight without FAQ sections keeps the minimal WebPage)", () => {
  const w = C.classWorld("/insights/how-to-choose-a-security-company-in-kenya")
  const fx = { records: [w.record], deps: w.deps }
  const ld = buildPageJsonLd(G.getPublishedPage("insight", "how-to-choose-a-security-company-in-kenya", fx.records, fx.deps))
  assert.equal(ld["@type"], "WebPage")
})
