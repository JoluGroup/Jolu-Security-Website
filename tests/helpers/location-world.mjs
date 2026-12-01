// Isolated fixtures for the three location pages (Release 05, lane LOC). Builds, from the DRAFT modules, a world in which a
// location is fully approved with SYNTHETIC evidence (Test Office, Testville) via tests/helpers/gate-world.mjs. NOTHING here
// touches the real ledger, manifest or records, and NOTHING is imported by application code.
const W = await import("./gate-world.mjs")
const { LOCATION_DRAFTS } = await import("@/lib/seo/records/locations")
const { LOCATION_IDENTITY } = await import("@/lib/seo/publication-requirements")

export const SLUGS = ["nairobi", "nakuru", "rongo"]
export const RECORDS = { nairobi: W.NAIROBI, nakuru: W.NAKURU, rongo: W.RONGO }
export const { clone, AS_OF, entry, redigest } = W

/** Words of a draft page: every heading and paragraph, in order. */
export const bodyOf = (draft) => draft.sections.flatMap((s) => s.body)
export const textOf = (draft) => draft.sections.flatMap((s) => [s.heading, ...s.body]).join(" ")

/**
 * A world in which the location's DRAFT content is approved with synthetic evidence. `over` may change the draft sections,
 * the NAP, the coverage, the manifest metadata and the ledger. The manifest carries the draft's real title and description.
 */
export function locWorld(slug, over = {}) {
  const d = LOCATION_DRAFTS[slug]
  const ident = LOCATION_IDENTITY[slug]
  const areas = over.areas ?? (slug === "rongo" ? ["Testville Central", "Migori County"] : ["Testville Central"])
  const coverage = over.coverage ?? { serviceIds: [], areas, evidenceIds: [ident.areasEvidence] }
  const w = W.world(RECORDS[slug], { sections: over.sections ?? d.sections.map(clone), coverage, nap: over.nap, extraEvidence: over.extraEvidence, entryOver: over.entryOver })
  w.deps.manifest[0] = { ...w.deps.manifest[0], title: over.title ?? d.metaTitle, description: over.description ?? d.metaDescription }
  return W.redigest(w)
}
