// Release 04B lane H: keyword-level traceability recomputed from the repository (no workbook needed). It separates the
// stages the owner asked to keep apart: architecture implemented, content implemented, content published, content
// indexable, and external optimisation pending. Scaffolded or drafted pages never count as public SEO coverage.
import { buildRouteTable, reconciledPath } from "@/lib/seo/route-architecture"
import { WORKBOOK_KEYWORDS } from "@/lib/seo/keyword-map"
import { CLASS_LABELS, INDUSTRY_SLUGS, INSIGHT_SLUGS, PLANNED_ONLY_PATHS, classRoutePaths, kindOfPath } from "@/lib/seo/page-classes"
import { LIVE_PAGES } from "@/lib/seo/pages"
import { publishedPagePaths } from "@/lib/seo/publication-gate"
import { SERVICE_CONTENT } from "@/lib/seo/service-content"

export type KeywordStage = {
  id: string
  path: string | null
  architecture: boolean
  content: boolean
  published: boolean
  indexable: boolean
  /** Pricing-intent keyword now addressable by educational cost-driver content (no figures), Release 04B claims policy. */
  educationalPricing: boolean
}

export function keywordStages(): readonly KeywordStage[] {
  const table = new Map(buildRouteTable().map((r) => [r.path, r]))
  const published = new Set(publishedPagePaths())
  const drafted = new Set(SERVICE_CONTENT.map((c) => `/services/${c.slug}`))
  const indexableLive = new Set<string>(LIVE_PAGES.filter((p) => p.indexable).map((p) => p.path))
  return WORKBOOK_KEYWORDS.map((k) => {
    const path = reconciledPath(k)
    const row = path ? table.get(path) : undefined
    const live = row?.status === "live"
    // Gate-backed architecture exists for live pages, the seven services and the three locations (template + gate + tests).
    const architecture = !!row && (live || row.status === "built-unpublished" || row.status === "planned-gated")
    const content = !!path && (live || drafted.has(path))
    const isPublished = !!path && (live || published.has(path))
    return {
      id: k.id,
      path,
      architecture,
      content,
      published: isPublished,
      indexable: isPublished && !!path && (indexableLive.has(path) || published.has(path)),
      educationalPricing: k.claimSensitive.includes("pricing") && !!path && (drafted.has(path) || path.startsWith("/insights/")),
    }
  })
}

export function traceabilityTotals() {
  const s = keywordStages()
  const n = (f: (x: KeywordStage) => boolean) => s.filter(f).length
  return {
    keywords: s.length,
    unassigned: n((x) => x.path === null),
    architectureImplemented: n((x) => x.architecture),
    contentImplemented: n((x) => x.content),
    contentPublished: n((x) => x.published),
    contentIndexable: n((x) => x.indexable),
    draftedNotPublished: n((x) => x.content && !x.published),
    noArchitectureYet: n((x) => x.path !== null && !x.architecture),
    pricingIntent: n((x) => WORKBOOK_KEYWORDS.find((k) => k.id === x.id)!.claimSensitive.includes("pricing")),
    pricingEducational: n((x) => x.educationalPricing),
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Release 05 (lane TRC): canonical destinations, status vocabulary, roadmap dispositions and the source-recovery register.
// Additive only. Nothing below publishes, approves or claims anything; it describes what the repository can and cannot show.
// ---------------------------------------------------------------------------------------------------------------------

/**
 * The only status words used for destinations and plan items. None of them promises a ranking, an AI recommendation or a
 * rich result: they say what exists in the repository and what stands between it and the public.
 */
export const STATUS_VOCABULARY = Object.freeze({
  "PUBLISHED": "Reachable by the public through the publication gate (today: the homepage and the Blog placeholder only).",
  "IMPLEMENTED BUT UNPUBLISHED": "Route template, record, gate support and tests exist; the page answers 404 because no approval, evidence or manifest entry exists.",
  "EVIDENCE-GATED": "Cannot be published until named evidence ids are attested by management and the approval and manifest entries are added.",
  "PLANNED ONLY": "Kept in the keyword registry with a destination path, but no route and no record exist by decision; the gate rejects it.",
  "EDITORIAL PLANNED": "An editorial topic with a destination path but no route; needs an expert-reviewed Blog or insight class decision first.",
  "POST-LAUNCH": "Measurement or optimisation that can only start after publication (Search Console, Bing, indexation, AI-visibility checks).",
  "EXTERNAL ACTION": "Work outside the repository (management evidence, third-party accounts, supplying source files).",
  "SOURCE RECOVERY DEFERRED": "The source rows are not in this repository; they are neither dropped nor rebuilt, and wait for the original sources.",
} as const)
export type StatusWord = keyof typeof STATUS_VOCABULARY

export type DestinationClass = "home" | "service" | "location" | "industry" | "insight" | "unassigned"
export type KeywordDestination = {
  id: string
  /** Canonical public path (no trailing slash), or null for the two deliberately unassigned "near me" intents. */
  path: string | null
  destinationClass: DestinationClass
  status: StatusWord | "DELIBERATELY UNASSIGNED"
}

/** Every path that may legitimately be a destination: live pages, routed class pages and planned-only industries. */
export function destinationRegistry(): ReadonlyMap<string, StatusWord> {
  const m = new Map<string, StatusWord>()
  for (const p of LIVE_PAGES) m.set(p.path, "PUBLISHED")
  for (const r of buildRouteTable()) {
    if (m.has(r.path)) continue
    m.set(r.path, r.status === "live" ? "PUBLISHED" : r.status === "built-unpublished" ? "IMPLEMENTED BUT UNPUBLISHED" : r.status === "editorial-planned" ? "EDITORIAL PLANNED" : "PLANNED ONLY")
  }
  for (const p of PLANNED_ONLY_PATHS) m.set(p, "PLANNED ONLY")
  return m
}

/** The one canonical destination of each of the 311 keyword rows. No row is discarded: planned-only industries keep their path. */
export function keywordDestinations(): readonly KeywordDestination[] {
  const reg = destinationRegistry()
  return WORKBOOK_KEYWORDS.map((k) => {
    const path = reconciledPath(k)
    if (path === null) return { id: k.id, path, destinationClass: "unassigned", status: "DELIBERATELY UNASSIGNED" }
    const kind = path === "/" ? "home" : kindOfPath(path)
    const destinationClass: DestinationClass = kind === "home" ? "home" : kind === "service" || kind === "location" || kind === "industry" || kind === "insight" ? kind : "insight"
    return { id: k.id, path, destinationClass, status: reg.get(path) ?? "PLANNED ONLY" }
  })
}

/** Paths the release-05 routes add to the destination mapping, with their registry labels (labels are names, never claims). */
export const RELEASE05_ROUTES = Object.freeze({
  about: "/about",
  privacy: "/privacy",
  industries: INDUSTRY_SLUGS.map((s) => `/industries/${s}`),
  insights: INSIGHT_SLUGS.map((s) => `/insights/${s}`),
  locations: ["/locations/nairobi", "/locations/nakuru", "/locations/rongo"],
  plannedOnly: [...PLANNED_ONLY_PATHS],
  labels: CLASS_LABELS,
  classRoutes: classRoutePaths(),
} as const)

export type RoadmapDisposition = {
  id: string
  item: string
  previous: "NOT APPLICABLE"
  current: "APPLICABLE"
  /** What is applicable: educational cost-driver content only. */
  scope: string
  paths: readonly string[]
  status: StatusWord
  constraint: string
}
/** The roadmap row "cost guides with verified ranges" is corrected from NOT APPLICABLE to APPLICABLE as educational cost-driver content. */
export const ROADMAP_DISPOSITIONS: readonly RoadmapDisposition[] = Object.freeze([
  {
    id: "RM-COST-GUIDES",
    item: "cost guides with verified ranges",
    previous: "NOT APPLICABLE",
    current: "APPLICABLE",
    scope: "Educational cost-driver content: the two cost insight guides explain what drives the cost and how to compare quotations.",
    paths: [
      "/insights/how-much-does-it-cost-to-hire-a-security-guard-in-kenya",
      "/insights/how-much-does-cctv-installation-cost-in-kenya",
    ],
    status: "IMPLEMENTED BUT UNPUBLISHED",
    constraint: "No numerical price, rate, range, discount, guarantee or cheapest-provider claim. Any figure stays blocked until management supplies and attests it.",
  },
])

export type SourceRecoveryRow = {
  id: string
  artifact: string
  size: string
  status: "SOURCE RECOVERY DEFERRED"
  /** What is NOT done: the repository neither drops, marks N/A nor rebuilds these rows from assumptions. */
  handling: string
}
export const SOURCE_RECOVERY_REGISTER: readonly SourceRecoveryRow[] = Object.freeze(
  [
    ["SR-01", "Additional requirement rows", "189 rows"],
    ["SR-02", "Original traceability matrix", "500 rows"],
    ["SR-03", "Reconciliation groups", "271 groups"],
    ["SR-04", "AI-visibility prompt slots", "160 slots"],
    ["SR-05", "Original SEO and AEO workbooks", "2 workbooks"],
    ["SR-06", "Original reconciliation reports", "reports"],
  ].map(([id, artifact, size]) => ({
    id,
    artifact,
    size,
    status: "SOURCE RECOVERY DEFERRED" as const,
    handling: "Source not in this repository. Not dropped, not marked not applicable and not rebuilt from assumptions; restored only from the original sources.",
  })),
)

/** Full reconciliation of the original 500-row matrix is NOT claimed anywhere in the repository. */
export const FULL_RECONCILIATION_CLAIMED = false as const
/** A test count reported by an earlier account is historical and unverified here; it proves nothing about this repository. */
export const HISTORICAL_TEST_FIGURE_NOTE = "A figure of 858 tests reported by an earlier account (Account 2) is historical and unverified."
