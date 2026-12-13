// Release 05, lane LOC: Nairobi, Nakuru and Rongo location pages. Approved behaviour uses ISOLATED FIXTURES only
// (tests/helpers/location-world.mjs, synthetic evidence). The real ledger, manifest and records are never written.
import test, { describe, it } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "../..")
const L = await import("../helpers/location-world.mjs")
const RR = await import("../helpers/route-render.mjs")
const G = await import("@/lib/seo/publication-gate")
const LK = await import("@/lib/seo/links")
const PL = await import("@/lib/seo/page-layers")
const { LOCATION_DRAFTS, LOCATION_DRAFT_LIST } = await import("@/lib/seo/records/locations")
const { LOCATION_LINK_PATHS, locationLinks } = await import("@/lib/seo/records/location-links")
const { LOCATION_PAGE_RECORDS } = await import("@/lib/seo/page-records")
const { REQUIRED_EVIDENCE, LOCATION_IDENTITY } = await import("@/lib/seo/publication-requirements")
const { SUPPORTED_ROUTES } = await import("@/lib/seo/route-architecture")
const { buildPageJsonLd } = await import("@/lib/seo/page-json-ld")
const { gatedPageMetadata } = await import("@/lib/seo/page-metadata")
const { defaultDeps } = await import("@/lib/seo/publication-deps")
const { default: sitemap } = await import("../../app/sitemap.ts")

const routeFile = (slug) => `app/locations/${slug}/page.tsx`
const evalW = (w) => G.evaluatePublication(w.record, w.deps)
const publishes = (w) => evalW(w).published === true
const fixtureOf = (...ws) => ({ records: ws.map((w) => w.record), deps: { ...ws[0].deps, ledger: [...new Map(ws.flatMap((w) => w.deps.ledger).map((e) => [e.id, e])).values()], manifest: ws.flatMap((w) => w.deps.manifest) } })
const fullText = (d) => d.sections.flatMap((s) => [s.heading, ...s.body]).join(" ")

describe("the real registries stay closed", () => {
  it("real location records are unpublished placeholders: no sections, no approval, no NAP, no coverage", () => {
    assert.equal(LOCATION_PAGE_RECORDS.length, 3)
    for (const r of LOCATION_PAGE_RECORDS) {
      assert.equal(r.status, "unpublished", r.slug)
      assert.equal(r.sections.length, 0, r.slug)
      assert.equal(r.approval, null, r.slug)
      assert.equal(r.nap, null, r.slug)
      assert.deepEqual(r.verifiedCoverage.areas, [], r.slug)
      assert.equal(G.evaluatePublication(r).published, false, r.slug)
    }
    assert.deepEqual(defaultDeps().manifest, [])
    assert.deepEqual(defaultDeps().ledger, [])
  })
  for (const slug of L.SLUGS) {
    it(`/locations/${slug} is a genuine 404 (render and metadata) and shows none of its draft text`, async () => {
      assert.deepEqual(await RR.renderRoute(routeFile(slug)), { status: 404 })
      assert.deepEqual(await RR.routeMetadata(routeFile(slug)), { status: 404 })
      assert.equal(PL.pageLayers(`/locations/${slug}`).publiclyAccessible, false)
      assert.equal(PL.pageLayers(`/locations/${slug}`).draftContentPresent, false, "the draft lives in a server-only module, not in the record")
    })
  }
  it("no channel leaks a location: publication, links, sitemap, navigation, JSON-LD", () => {
    assert.deepEqual(G.publishedPagePaths(), [])
    assert.deepEqual(LK.sitemapPaths(), [])
    assert.deepEqual(G.getPublishedNavLinks(), [])
    const urls = sitemap().map((e) => e.url)
    for (const s of L.SLUGS) {
      assert.ok(!urls.some((u) => u.includes(`/locations/${s}`)), s)
      assert.equal(LK.isLinkable(`/locations/${s}`), false, s)
      assert.equal(buildPageJsonLd(LOCATION_PAGE_RECORDS.find((r) => r.slug === s)), null, s)
      assert.equal(buildPageJsonLd({ ...L.RECORDS[s], sections: LOCATION_DRAFTS[s].sections }), null, "an unpublished record carrying draft sections")
    }
  })
  it("drafts are server-only: no client module, route or record imports them, and no public module embeds their prose", () => {
    const files = []
    const walk = (dir) => { for (const n of readdirSync(path.join(ROOT, dir))) { const rel = `${dir}/${n}`; if (n === "node_modules" || n === ".next") continue; statSync(path.join(ROOT, rel)).isDirectory() ? walk(rel) : /\.(tsx?|mjs)$/.test(n) && files.push(rel) } }
    for (const d of ["app", "components", "lib"]) walk(d)
    const importers = files.filter((f) => /records\/locations["']/.test(readFileSync(path.join(ROOT, f), "utf8")))
    assert.deepEqual(importers, [], "only tests import the draft module")
    for (const f of files) {
      const src = readFileSync(path.join(ROOT, f), "utf8")
      if (/^["']use client["']/m.test(src)) assert.ok(!/records\/location/.test(src), `${f} is a client module`)
    }
    const marker = LOCATION_DRAFTS.nairobi.sections[0].body[0].slice(0, 60)
    for (const f of files.filter((x) => x !== "lib/seo/records/locations.ts")) assert.ok(!readFileSync(path.join(ROOT, f), "utf8").includes(marker), f)
  })
  it("there is no Migori route, record, planned location or link anywhere", () => {
    assert.ok(!existsSync(path.join(ROOT, "app/locations/migori")))
    assert.ok(!SUPPORTED_ROUTES.some((p) => /migori/i.test(p)))
    assert.ok(!LOCATION_PAGE_RECORDS.some((r) => /migori/i.test(r.publicPath) || /migori/i.test(r.slug)))
    for (const [slug, paths] of Object.entries(LOCATION_LINK_PATHS)) assert.ok(!paths.some((p) => /migori/i.test(p)), slug)
    assert.deepEqual(G.knownSlugs("location"), ["nairobi", "nakuru", "rongo"])
    assert.equal(G.getPublishedPage("location", "migori"), null)
    const w = L.locWorld("rongo")
    assert.equal(G.getPublishedPage("location", "migori", [w.record], w.deps), null)
    const asMigori = L.clone(w); asMigori.record.slug = "migori"; asMigori.record.locationId = "migori"; asMigori.record.publicPath = "/locations/migori"
    assert.equal(G.evaluatePublication(asMigori.record, asMigori.deps).published, false)
  })
})

describe("an approved fixture publishes", () => {
  for (const slug of L.SLUGS) {
    it(`${slug}: the draft content, with all evidence present, publishes and renders`, async () => {
      const w = L.locWorld(slug)
      const r = evalW(w)
      assert.equal(r.published, true, JSON.stringify(r.reasons))
      const res = await RR.renderRoute(routeFile(slug), { records: [w.record], deps: w.deps })
      assert.equal(res.status, 200)
      assert.match(res.html, /<h1[^>]*>Test Office<\/h1>/, "the H1 is the verified display name from the NAP, never invented here")
      for (const s of LOCATION_DRAFTS[slug].sections) {
        assert.ok(res.html.includes(`>${s.heading}<`) || res.html.includes(s.heading.replace(/'/g, "&#x27;")), `heading ${s.id}`)
      }
      assert.ok(res.html.includes('id="cta-heading"'), "site-assessment enquiry call to action")
      assert.ok(res.html.includes('href="/#contact"'), "enquiry form pathway")
      assert.ok(!/FAQPage|ld\+json/.test(res.html), "no FAQ or structured-data script is rendered")
    })
    it(`${slug}: the first section answers first and every section cites the office evidence`, () => {
      const d = LOCATION_DRAFTS[slug]
      assert.equal(d.sections[0].id, "answer")
      for (const s of d.sections) assert.ok(s.evidenceIds.includes(`OFF-${{ nairobi: "NBO", nakuru: "NAK", rongo: "RON" }[slug]}-01`), `${slug}/${s.id}`)
    })
  }
})

describe("each missing or invalid piece of evidence refuses", () => {
  for (const slug of L.SLUGS) {
    const d = LOCATION_DRAFTS[slug]
    it(`${slug}: the typed requirements are the canonical ones (no invented ids, scope matches the office)`, () => {
      const canonical = REQUIRED_EVIDENCE[`/locations/${slug}`]
      for (const e of d.evidence.filter((x) => x.required)) assert.ok(canonical.includes(e.id), e.id)
      for (const id of Object.values(LOCATION_IDENTITY[slug]).filter((v) => /^OFF-/.test(v))) assert.ok(d.evidence.some((e) => e.id === id), id)
      for (const e of d.evidence) assert.ok(e.supplies.length > 20 && e.gates.length > 10)
      assert.deepEqual(d.evidence.map((e) => e.kind).filter((k) => !["designation-showroom"].includes(k)).sort(), ["coverage-areas", "office-address", "office-name", "office-phone", "primary-phone", "services-from-office"])
    })
    for (const e of d.evidence.filter((x) => x.required)) {
      it(`${slug}: without ledger entry ${e.id} (${e.kind}) the page is refused`, () => {
        const w = L.locWorld(slug)
        w.deps.ledger = w.deps.ledger.filter((x) => x.id !== e.id)
        assert.equal(publishes(w), false)
        assert.equal(G.getPublishedPage("location", slug, [w.record], w.deps), null)
      })
      it(`${slug}: ${e.id} that is not VERIFIED, is revoked or has the wrong scope refuses`, () => {
        for (const over of [{ status: "PROVISIONAL" }, { revokedOn: "2026-11-18" }, { scope: "office:nairobi" === `office:${slug}` ? "office:nakuru" : "office:nairobi" }, { expiresOn: "2026-11-01" }]) {
          const w = L.locWorld(slug, { entryOver: { [e.id]: over } })
          assert.equal(publishes(w), false, JSON.stringify(over))
        }
      })
    }
    it(`${slug}: a page without a verified NAP, with a mismatching NAP or without an approval is refused`, () => {
      const a = L.locWorld(slug); a.record.nap = null
      assert.equal(publishes(L.redigest(a)), false)
      const b = L.locWorld(slug); b.record.nap.streetAddress = "9 Other Street"
      assert.equal(publishes(L.redigest(b)), false)
      const c = L.locWorld(slug); c.record.approval = null
      assert.equal(publishes(c), false)
      const e = L.locWorld(slug); e.record.status = "unpublished"
      assert.equal(publishes(e), false)
      const f = L.locWorld(slug); f.deps.manifest = []
      assert.equal(publishes(f), false)
    })
  }
  it("approval that omits a needed evidence id is refused", () => {
    const w = L.locWorld("nairobi")
    w.record.approval.evidenceIds = w.record.approval.evidenceIds.filter((i) => i !== "OFF-NBO-06")
    assert.equal(publishes(L.redigest(w)), false)
  })
  it("areas served without the office's areas evidence (OFF-xxx-10) are refused", () => {
    const w = L.locWorld("nakuru", { coverage: { serviceIds: [], areas: ["Testville Central"], evidenceIds: [] } })
    assert.equal(publishes(w), false)
  })
  it("Nakuru: the showroom designation needs OFF-NAK-11; the draft prose never uses the word", () => {
    assert.ok(!/showroom/i.test(fullText(LOCATION_DRAFTS.nakuru)))
    const ok = L.locWorld("nakuru", { nap: { branchDesignation: "Regional Office & Showroom" } })
    assert.equal(publishes(ok), true, JSON.stringify(evalW(ok).reasons))
    const no = L.locWorld("nakuru", { nap: { branchDesignation: "Regional Office & Showroom" } })
    no.deps.ledger = no.deps.ledger.filter((x) => x.id !== "OFF-NAK-11")
    assert.equal(publishes(no), false)
    const other = L.locWorld("nairobi", { nap: { branchDesignation: "Regional Office & Showroom" } })
    assert.equal(publishes(other), false, "the showroom designation is allowed for Nakuru only")
  })
  it("Rongo: Migori County is a coverage input, usable only when OFF-RON-10 attests the area", () => {
    assert.equal(publishes(L.locWorld("rongo")), true)
    assert.equal(publishes(L.locWorld("rongo", { areas: ["Testville Central"] })), false, "prose names Migori County but the verified areas do not")
    const w = L.locWorld("rongo")
    w.deps.ledger = w.deps.ledger.filter((x) => x.id !== "OFF-RON-10")
    assert.equal(publishes(w), false)
    const migoriRong = L.locWorld("rongo", { sections: LOCATION_DRAFTS.rongo.sections.map((s) => ({ ...s, evidenceIds: s.evidenceIds })), areas: ["Kuria"] })
    assert.equal(publishes(migoriRong), false, "Kuria alone does not cover the Migori County wording")
  })
  // Independent review finding F1: Migori must be refused on EVERY rendered or declared surface, not only in section text.
  it("Migori in a manifest title, a manifest description or the coverage areas of any page other than Rongo refuses", () => {
    for (const slug of ["nairobi", "nakuru"]) {
      assert.equal(publishes(L.locWorld(slug)), true, `${slug} baseline`)
      assert.equal(publishes(L.locWorld(slug, { title: "Security in Migori County" })), false, `${slug}: title`)
      assert.equal(publishes(L.locWorld(slug, { description: "We also cover Migori County." })), false, `${slug}: description`)
      assert.equal(publishes(L.locWorld(slug, { areas: ["Testville Central", "Migori County"] })), false, `${slug}: coverage areas`)
    }
  })
  it("Rongo: Migori in the manifest title or description needs the Migori coverage area; coverage alone is permitted", () => {
    assert.equal(publishes(L.locWorld("rongo", { title: "Security in Rongo and Migori County" })), true, "title with attested Migori coverage")
    assert.equal(publishes(L.locWorld("rongo", { title: "Security in Rongo and Migori County", areas: ["Testville Central"] })), false, "title without coverage")
    assert.equal(publishes(L.locWorld("rongo", { description: "Covering Migori County.", areas: ["Testville Central"] })), false, "description without coverage")
    assert.equal(publishes(L.locWorld("rongo", { areas: ["Testville Central", "Migori County"] })), true, "coverage area with the prose that names it")
  })
  it("Migori appears only in the Rongo section that cites OFF-RON-10, never on another page, in metadata, links or headings", () => {
    for (const d of LOCATION_DRAFT_LIST) {
      const hits = d.sections.filter((s) => /migori/i.test([s.heading, ...s.body].join(" ")))
      if (d.slug !== "rongo") { assert.deepEqual(hits, [], d.slug); continue }
      assert.deepEqual(hits.map((s) => s.id), ["area"])
      assert.ok(hits[0].evidenceIds.includes("OFF-RON-10"))
      assert.ok(!/migori/i.test(hits[0].heading))
      assert.ok(!/migori/i.test(`${d.metaTitle} ${d.metaDescription} ${d.intent.replace(/Migori/g, "")}`))
    }
    const nairobiWithMigori = L.locWorld("nairobi", { sections: LOCATION_DRAFTS.nairobi.sections.map((s, i) => i === 1 ? { ...s, body: [...s.body, "Some buyers also ask about Migori County from this page, which this page cannot answer."] } : s) })
    assert.equal(publishes(nairobiWithMigori), false)
  })
})

describe("no claim leakage: the drafts state nothing about JOLU SECURITY that evidence would have to support", () => {
  const FORBIDDEN = [
    [/\b(licen[cs]e[ds]?|licen[cs]ing|psra|registered|accredited|certified|compliant|insured|bonded)\b/i, "licence or regulatory status"],
    [/\b(24\s?\/\s?7|24 ?hours?|round[- ]the[- ]clock|twenty[- ]four)\b/i, "availability"],
    [/\b(response times?|respond within|within minutes|rapid|fast|quick(?:ly)?|immediate(?:ly)?|same[- ]day|emergency|armed response)\b/i, "response capability"],
    [/\b(nationwide|countrywide|county-?wide|across kenya|all of kenya|throughout)\b/i, "coverage breadth"],
    [/\b(head ?office|head ?quarters?|hq|flagship|showroom|main office|regional office|branch(?:es)?)\b/i, "office designation"],
    [/\b(award|awarded|best|leading|leader|top|number one|trusted|reliable|professional|experienced|trained|vetted|premier|quality)\b/i, "superlative or quality"],
    [/\b(guarantee[ds]?|warranty|money[- ]back|free|discount|cheapest|cheap|affordable|lowest)\b/i, "guarantee or pricing"],
    [/\b(kes|ksh|shillings?|usd)\b|[0-9]/i, "money amount, statistic or number"],
    [/\b(our clients|our guards|our officers|our team|we have|we operate|we provide|we cover|we serve|we are)\b/i, "first-person company claim"],
    [/\b(years? of|since 19|since 20|over \w+ (?:clients|guards|sites))\b/i, "track record"],
    [/\bnear me\b/i, "proximity claim"],
    [/\bwithin (?:\w+ ){0,2}(?:minutes?|hours?)\b|\bhundreds of\b|\bthousands of\b|\ball of kenya\b|\bevery county\b/i, "response, headcount or coverage breadth"],
  ]
  for (const d of LOCATION_DRAFT_LIST) {
    const text = [d.metaTitle, d.metaDescription, d.h1Topic, fullText(d)].join(" ")
    for (const [re, what] of FORBIDDEN) it(`${d.slug}: no ${what}`, () => assert.ok(!re.test(text), `${d.slug}: ${text.match(re)?.[0]}`))
    it(`${d.slug}: plain ASCII text only`, () => assert.ok(/^[\x20-\x7e]*$/.test(text)))
  }
  it("the gate itself accepts the prose without any bound claim (no claims, no compliance review needed)", () => {
    for (const s of L.SLUGS) {
      const w = L.locWorld(s)
      assert.ok(w.record.sections.every((x) => x.claims.length === 0))
      assert.equal(w.record.approval.complianceReview, null)
      assert.equal(publishes(w), true)
    }
  })
  it("injected claims that the gate scanner recognises are refused: licence, office staffing and pricing", () => {
    const inject = (text) => L.locWorld("nairobi", { sections: LOCATION_DRAFTS.nairobi.sections.map((s, i) => i === 1 ? { ...s, body: [...s.body, text] } : s) })
    for (const t of [
      "JOLU SECURITY is licensed by the regulator and its guards are fully trained for every kind of site.",
      "Our Nairobi office is staffed around the clock and holds a showroom that visitors can tour freely.",
      "Prices for Nairobi guarding start from a very low monthly rate that no competitor can beat.",
    ]) assert.equal(publishes(inject(t)), false, t)
  })
  it("KNOWN SCANNER LIMIT: the gate's pattern scan misses some plain-worded claims, so the draft test above and compliance review are the control", () => {
    const missed = [
      "Our guards reach any Nairobi site within fifteen minutes of a call, so help is always close at hand.",
      "We deploy hundreds of guards across Nairobi estates and business parks every single night.",
      "We serve all of Kenya and every county with the same service and the same promise to clients.",
    ]
    for (const t of missed) assert.ok(FORBIDDEN.some(([re]) => re.test(t)), `the draft scanner must catch: ${t}`)
  })
  it("a draft whose evidence is only the office name is not a claim of anything else: services are never named as available", () => {
    for (const d of LOCATION_DRAFT_LIST) for (const sentence of fullText(d).split(/(?<=[.?!])\s+/).filter((x) => !/^Ask\b/.test(x))) assert.ok(!/\b(manned guarding|cctv|electric fenc\w*|k9|alarm response|close protection|events security)\b.*\b(available|offered|provided|delivered)\b/i.test(sentence), `${d.slug}: ${sentence}`)
  })
})

describe("metadata: unique per page, claim-free, and published only through the gate", () => {
  it("titles, descriptions and intents are pairwise different; lengths suit a search snippet", () => {
    const t = LOCATION_DRAFT_LIST.map((d) => d.metaTitle)
    const m = LOCATION_DRAFT_LIST.map((d) => d.metaDescription)
    assert.equal(new Set(t).size, 3)
    assert.equal(new Set(m).size, 3)
    for (const x of t) assert.ok(x.length >= 25 && x.length <= 62, x)
    for (const x of m) assert.ok(x.length >= 90 && x.length <= 165, x)
    assert.ok(t[0].includes("Nairobi") && t[1].includes("Nakuru") && t[2].includes("Rongo"))
    assert.ok(!t.concat(m).some((x) => /migori/i.test(x)))
  })
  for (const slug of L.SLUGS) {
    it(`${slug}: the gate publishes the draft metadata and emits canonical, Open Graph and Twitter data from the manifest`, async () => {
      const w = L.locWorld(slug)
      const page = G.getPublishedPage("location", slug, [w.record], w.deps)
      assert.ok(page)
      const md = gatedPageMetadata(page)
      assert.equal(md.title, LOCATION_DRAFTS[slug].metaTitle)
      assert.equal(md.description, LOCATION_DRAFTS[slug].metaDescription)
      assert.equal(md.alternates.canonical, `/locations/${slug}`)
      assert.ok(!md.robots, "indexable by the class default")
      const route = await RR.routeMetadata(routeFile(slug), { records: [w.record], deps: w.deps })
      assert.equal(route.status, 200)
    })
    it(`${slug}: claim-sensitive wording in the manifest title or description refuses publication`, () => {
      assert.equal(publishes(L.locWorld(slug, { description: "The best and cheapest security provider, guaranteed, with a 24/7 response time." })), false)
      assert.equal(publishes(L.locWorld(slug, { title: "Licensed Security Company" })), false)
    })
  }
  it("the three approved fixtures publish three different manifest titles and descriptions", () => {
    const ws = L.SLUGS.map((slug) => L.locWorld(slug))
    const entries = ws.map((w) => G.getManifestEntry(G.getPublishedPage("location", w.record.slug, [w.record], w.deps)))
    assert.equal(new Set(entries.map((e) => e.title)).size, 3)
    assert.equal(new Set(entries.map((e) => e.description)).size, 3)
  })
})

describe("structured data: absent unless the gate verified the office; never more than the verified NAP", () => {
  for (const slug of L.SLUGS) {
    it(`${slug}: refused worlds (missing NAP, missing address, phone, name, expired entry) produce no page and no JSON-LD`, () => {
      const worlds = []
      const noNap = L.locWorld(slug); noNap.record.nap = null; worlds.push(L.redigest(noNap))
      for (const key of ["addressEvidence", "phoneEvidence", "nameEvidence"]) {
        const w = L.locWorld(slug); w.deps.ledger = w.deps.ledger.filter((x) => x.id !== LOCATION_IDENTITY[slug][key]); worlds.push(w)
      }
      worlds.push(L.locWorld(slug, { entryOver: { [LOCATION_IDENTITY[slug].addressEvidence]: { expiresOn: "2026-11-01" } } }))
      for (const w of worlds) {
        const page = G.getPublishedPage("location", slug, [w.record], w.deps)
        assert.equal(page, null)
        assert.equal(buildPageJsonLd(page), null)
        assert.equal(buildPageJsonLd(w.record), null, "a plain record is not a gate snapshot")
        assert.equal(buildPageJsonLd(structuredClone(w.record)), null)
      }
    })
    it(`${slug}: an approved page carries LocalBusiness data built only from the verified NAP (no hours, geo, rating, price, FAQ, area claims)`, () => {
      const w = L.locWorld(slug)
      const page = G.getPublishedPage("location", slug, [w.record], w.deps)
      const ld = buildPageJsonLd(page)
      assert.equal(ld["@type"], "LocalBusiness")
      assert.equal(ld.name, "Test Office")
      assert.equal(ld.address.streetAddress, "1 Test Road")
      assert.equal(ld.telephone, "+254700000001")
      const keys = Object.keys(ld).sort()
      assert.deepEqual(keys, ["@context", "@id", "@type", "address", "name", "parentOrganization", "telephone", "url"])
      const json = JSON.stringify(ld)
      assert.ok(!/migori|areaServed|geo|openingHours|aggregateRating|priceRange|FAQPage|review/i.test(json))
      assert.ok(!json.includes(LOCATION_DRAFTS[slug].sections[0].body[0].slice(0, 40)), "no draft prose in structured data")
    })
  }
})

describe("link eligibility: an approved location links only to approved pages", () => {
  it("every link target is a planned page or a class page with a registry label, and none is a Migori route", () => {
    for (const slug of L.SLUGS) {
      const links = locationLinks(slug)
      assert.equal(links.length, LOCATION_LINK_PATHS[slug].length, `${slug}: every target has a registry label`)
      assert.ok(!links.some((l) => l.href === `/locations/${slug}`), "no self link")
      assert.ok(links.every((l) => !/migori/i.test(l.href + l.label)))
      assert.ok(links.every((l) => LK.linkLabel(l.href) === l.label), "labels are registry names, never prose")
    }
    assert.deepEqual(locationLinks("migori"), [])
    assert.deepEqual(locationLinks("constructor"), [])
  })
  it("with nothing published every link is dropped", () => {
    for (const slug of L.SLUGS) assert.deepEqual(LK.linkableOnly(locationLinks(slug)), [])
  })
  it("with only Nakuru published, Nairobi keeps exactly the Nakuru link", async () => {
    const nak = L.locWorld("nakuru")
    const nbo = L.locWorld("nairobi")
    const fx = fixtureOf(nbo, nak)
    assert.deepEqual(LK.linkableOnly(locationLinks("nairobi"), fx.records, fx.deps).map((l) => l.href), ["/locations/nakuru"])
    const res = await RR.renderRoute(routeFile("nairobi"), fx)
    assert.equal(res.status, 200)
    assert.ok(res.html.includes('href="/locations/nakuru"'))
    for (const gone of ["/about", "/industries/commercial", "/industries/residential", "/services/manned-guarding", "/services/cctv-installation", "/privacy", "/locations/migori"]) assert.ok(!res.html.includes(`href="${gone}"`), gone)
  })
  it("an unapproved target never appears: a refused Nakuru page is not linked from Nairobi", async () => {
    const nak = L.locWorld("nakuru"); nak.deps.ledger = nak.deps.ledger.filter((x) => x.id !== "OFF-NAK-02")
    const nbo = L.locWorld("nairobi")
    const fx = fixtureOf(nbo, nak)
    const res = await RR.renderRoute(routeFile("nairobi"), fx)
    assert.equal(res.status, 200)
    assert.ok(!res.html.includes('href="/locations/nakuru"'))
  })
  it("the page's links are not part of the reviewed content (they follow publication state), and the helper is the only gate", () => {
    const src = readFileSync(path.join(ROOT, "components/pages/published-page.tsx"), "utf8")
    assert.match(src, /locationLinks\(slug\)/)
    assert.match(readFileSync(path.join(ROOT, "components/pages/internal-links.tsx"), "utf8"), /isLinkablePath/)
  })
})
