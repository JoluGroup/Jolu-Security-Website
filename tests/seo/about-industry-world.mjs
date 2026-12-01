// Test-only fixtures for the About and industry DRAFTS (lane r05-ind). Builds ISOLATED approved worlds on top of
// tests/helpers/class-world.mjs from the real draft records; nothing here is written to the real ledger, manifest or records.
const C = await import("../helpers/class-world.mjs")
const { ABOUT_SECTIONS, ABOUT_CLASS_DATA, ABOUT_METADATA_DRAFT } = await import("@/lib/seo/records/about")
const { INDUSTRY_PAGE_RECORDS, INDUSTRY_METADATA_DRAFT } = await import("@/lib/seo/records/industries")
const { primaryEvidence } = await import("@/lib/seo/publication-requirements")

export const { clone } = C
export const industryRecord = (slug) => INDUSTRY_PAGE_RECORDS.find((r) => r.slug === slug)
export const serviceEvidence = (services) => ["CMP-05", ...services.map((s) => primaryEvidence(`/services/${s}`))]

/** About draft with every source and statement promoted to verified and attested by fixture ledger entries ABT-10, ABT-11. */
export function aboutWorld(opts = {}) {
  const cd = clone(ABOUT_CLASS_DATA)
  if (opts.verify !== false) {
    for (const s of cd.sources) s.verification = "verified"
    for (const s of cd.statements) s.verification = "verified"
  }
  const entryOver = {}
  for (const s of cd.sources) entryOver[s.evidenceId] = { attested: { sourceId: s.sourceId, citation: s.citation, authority: s.authority } }
  const w = C.classWorld("/about", {
    sections: clone(opts.sections ?? ABOUT_SECTIONS),
    classData: { ...cd, ...(opts.classData ?? {}) },
    entryOver,
    extraEvidence: cd.sources.map((s) => s.evidenceId),
    ...ABOUT_METADATA_DRAFT,
    ...(opts.world ?? {}),
  })
  return w
}

/** Industry draft with the evidence of every linked service present (fixture ledger entries) and the draft metadata. */
export function industryWorld(slug, opts = {}) {
  const r = industryRecord(slug)
  return C.classWorld(`/industries/${slug}`, {
    sections: clone(opts.sections ?? r.sections),
    classData: { ...clone(r.classData), ...(opts.classData ?? {}) },
    extraEvidence: opts.services === false ? [] : serviceEvidence(r.classData.linkedServices),
    ...INDUSTRY_METADATA_DRAFT[slug],
    ...(opts.world ?? {}),
  })
}
export const textOf = (sections) => sections.flatMap((s) => [s.heading, ...s.body]).join("\n")
export const wordsOf = (t) => t.toLowerCase().match(/[a-z0-9']+/g) ?? []
export const shingles = (t, n = 5) => {
  const w = wordsOf(t)
  const out = new Set()
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(" "))
  return out
}
export const overlap = (a, b) => {
  const A = shingles(a), B = shingles(b)
  let inter = 0
  for (const x of A) if (B.has(x)) inter++
  return inter / Math.max(1, Math.min(A.size, B.size))
}
