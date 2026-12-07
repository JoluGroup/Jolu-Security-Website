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

/**
 * Recovery vocabulary (Release 05, lane RECON).
 * RECOVERED: the source itself is available and checksum-verified (held privately, outside Git).
 * RECONSTRUCTED: rebuilt from recovered sources by the engineering lane; labelled reconstructed, never presented as the original.
 * UNAVAILABLE: the original does not exist in any available source.
 */
export const RECOVERY_STATUS_VOCABULARY = Object.freeze({
  RECOVERED: "Source available, checksum-verified, held privately outside Git",
  RECONSTRUCTED: "Rebuilt from recovered sources; not the original artefact",
  UNAVAILABLE: "The original is not available in any source",
} as const)
export type RecoveryStatus = keyof typeof RECOVERY_STATUS_VOCABULARY

/** How a figure relates to the workbooks. */
export const FIGURE_BASIS_VOCABULARY = Object.freeze({
  "DIRECT WORKBOOK FIGURE": "Counted from workbook cells",
  "DERIVED, REPRODUCED BY STATED RULE": "Not a workbook cell; reproduced from workbook data by a stated rule",
  "DERIVED, ARITHMETIC ONLY": "Not a workbook cell; the sum reproduces only under an engineering convention that the sources do not fix",
} as const)
export type FigureBasis = keyof typeof FIGURE_BASIS_VOCABULARY

export type SourceRecoveryRow = {
  id: string
  artifact: string
  /** The historical figure label, kept as it was first recorded. */
  size: string
  status: RecoveryStatus
  basis: FigureBasis
  /** What was actually found when the figure was re-derived from the recovered workbooks. */
  recount: string
  /** What is NOT done: the repository neither drops, marks N/A nor rebuilds these rows from assumptions. */
  handling: string
}
const HELD_PRIVATELY = "Held privately outside Git; never committed."
export const SOURCE_RECOVERY_REGISTER: readonly SourceRecoveryRow[] = Object.freeze([
  {
    id: "SR-01",
    artifact: "Additional requirement rows",
    size: "189 rows",
    status: "RECONSTRUCTED",
    basis: "DERIVED, ARITHMETIC ONLY",
    recount: "181 workbook data rows outside KEYWORD MASTER and Prompt tests (SEO 123, AEO 58). 189 = 181 + 8 synthesised prompt-group rows (phase x platform), which is an engineering convention, not a workbook figure.",
    handling: `Not dropped, not marked not applicable and not rebuilt from assumptions; the 181 rows are listed one by one in the requirements register. The figure 189 is not forced. ${HELD_PRIVATELY}`,
  },
  {
    id: "SR-02",
    artifact: "Original traceability matrix",
    size: "500 rows",
    status: "RECONSTRUCTED",
    basis: "DERIVED, ARITHMETIC ONLY",
    recount: "No sheet in either workbook is a matrix. 500 = 311 keyword + 181 requirement + 8 synthesised prompt-group rows. Grouping the 160 slots by prompt instead gives 512 (311 + 181 + 20), so the total depends on the convention. The original matrix itself is UNAVAILABLE; the reconstruction is labelled as such.",
    handling: `Not dropped, not marked not applicable and not rebuilt from assumptions; restored only from the original sources. ${HELD_PRIVATELY}`,
  },
  {
    id: "SR-03",
    artifact: "Reconciliation groups",
    size: "271 groups",
    status: "RECONSTRUCTED",
    basis: "DERIVED, REPRODUCED BY STATED RULE",
    recount: "No workbook cell holds 271. Grouping the 311 keywords by equal word sets after dropping the word in gives 271 groups (231 singletons, 40 pairs), and all 40 variant-labelled rows fall in a pair. Reproduced from the earlier lexical rule as described; the original grouping output is UNAVAILABLE.",
    handling: `Not dropped, not marked not applicable and not rebuilt from assumptions; the rule is tested against the repository keyword registry. ${HELD_PRIVATELY}`,
  },
  {
    id: "SR-04",
    artifact: "AI-visibility prompt slots",
    size: "160 slots",
    status: "RECOVERED",
    basis: "DIRECT WORKBOOK FIGURE",
    recount: "160 slots: 20 prompts x 4 platforms x 2 phases, all result cells blank (no test has been run). The 20 interim ChatGPT runs (task T22) are outside the grid and tracked separately.",
    handling: `Not dropped, not marked not applicable and not rebuilt from assumptions; prompt texts stay out of the repository. ${HELD_PRIVATELY}`,
  },
  {
    id: "SR-05",
    artifact: "Original SEO and AEO workbooks",
    size: "2 workbooks",
    status: "RECOVERED",
    basis: "DIRECT WORKBOOK FIGURE",
    recount: "Both workbooks present and SHA-256 verified against the expected values (SEO 9374da6f...abc815, AEO 18d3ef7a...e2be618). The SEO copy is the (1) file; the repository data builder cites the name without (1).",
    handling: `Not dropped, not marked not applicable and not rebuilt from assumptions. ${HELD_PRIVATELY}`,
  },
  {
    id: "SR-06",
    artifact: "Original reconciliation reports",
    size: "reports",
    status: "UNAVAILABLE",
    basis: "DERIVED, ARITHMETIC ONLY",
    recount: "The historical reports are not available. A reconstructed reconciliation exists privately and is labelled reconstructed; it is not a substitute for the originals.",
    handling: `Not dropped, not marked not applicable and not rebuilt from assumptions; restored only from the original sources. ${HELD_PRIVATELY}`,
  },
])

/** Figures read directly from workbook cells (recount by the RECON lane with openpyxl against the checksum-verified workbooks). */
export const DIRECT_WORKBOOK_FIGURES = Object.freeze({
  keywordRows: 311,
  additionalRequirementRows: 181,
  additionalRequirementRowsBySheet: Object.freeze({
    "EXECUTIVE DASHBOARD": 14,
    "CLUSTER STRATEGY": 14,
    "PAGE MAP & META": 17,
    "90 DAY ROADMAP": 17,
    "EDITORIAL CALENDAR": 20,
    "LOCAL SEO": 15,
    "TECHNICAL AUDIT": 10,
    "KPI SCORECARD": 8,
    "SOURCES & METHODS": 8,
    Audit: 15,
    Execution: 28,
    "Content plan": 15,
  }),
  promptSlots: 160,
  prompts: 20,
  platforms: 4,
  phases: 2,
  /** Task T22: outside the 160-slot grid. */
  interimChatGptRuns: 20,
  pageMapRows: 17,
  technicalAuditRows: 10,
  kpiRows: 8,
  /** CLUSTER STRATEGY candidates sum to 309 while KEYWORD MASTER has 311 (Compliance cluster, KW-295 and KW-296, is not on the sheet). Documented, not corrected. */
  clusterSheetCandidateSum: 309,
} as const)

/** Engineering figures that are NOT workbook cells. Reproduction was run from the workbook data and compared; totals are not forced. */
export const DERIVED_ENGINEERING_FIGURES = Object.freeze({
  matrixRows: { value: 500, formula: "311 keyword + 181 requirement + 8 synthesised prompt-group rows", basis: "DERIVED, ARITHMETIC ONLY" as FigureBasis, alternative: "311 + 181 + 20 prompt groups = 512" },
  requirementRowsWithGroups: { value: 189, formula: "181 requirement + 8 synthesised prompt-group rows", basis: "DERIVED, ARITHMETIC ONLY" as FigureBasis, alternative: "181 workbook data rows" },
  intentGroups: { value: 271, formula: "311 keywords minus 40 variant pairs (equal word sets after dropping the word in)", basis: "DERIVED, REPRODUCED BY STATED RULE" as FigureBasis, alternative: "workbook-native groupings: 15 clusters, 37 distinct target URLs" },
  syntheticPromptGroupRows: 8,
} as const)

export type TrackedItem = { id: string; source: string; item: string; count: number; milestone: PostLaunchMilestone; status: "TRACKED, NOT RUN"; note: string }
type PostLaunchMilestone = "POST-LAUNCH OPTIMIZATION"
/** Tracked post-launch items that no gate or queue item names. */
export const TRACKED_POST_LAUNCH_ITEMS: readonly TrackedItem[] = Object.freeze([
  {
    id: "TI-01",
    source: "Execution task T22",
    item: "Interim directional rerun of the 20 prompts on ChatGPT only",
    count: 20,
    milestone: "POST-LAUNCH OPTIMIZATION",
    status: "TRACKED, NOT RUN",
    note: "Outside the 160-slot grid and not a sheet row; PLQ-04 describes baseline and day-90 reads only. No result exists.",
  },
])

/** Release milestones for the requirements register (docs/seo/requirements-register-r05.md). Additive: does not change STATUS_VOCABULARY. */
export const MILESTONE_VOCABULARY = Object.freeze({
  "MANDATORY PRE-LAUNCH ACCEPTANCE": "Must be accepted on the deployed candidate before launch",
  "POST-LAUNCH OPTIMIZATION": "Starts or matters only after publication",
  "PLANNED ARCHITECTURE/INTEGRATION EXPANSION": "No route, record or integration exists by decision",
  IMPLEMENTED: "A repository control and its test exist",
  "EVIDENCE-GATED": "Cannot be published until named evidence ids are attested",
  "EXTERNAL ACTION": "Work outside the repository",
  "DOCUMENTED DISPOSITION": "Deliberate decision recorded in the repository",
  INFORMATIONAL: "Workbook context with no deliverable",
} as const)
export type Milestone = keyof typeof MILESTONE_VOCABULARY

export const MANDATORY_PRE_LAUNCH_ITEMS = Object.freeze([
  { topic: "Core Web Vitals", sources: ["TECH-03", "RM-09"], carriers: [] as string[], control: "NONE" },
  { topic: "Form conversion testing", sources: ["RM-16", "T20"], carriers: ["PRG-03", "PLQ-03"], control: "PARTIAL" },
  { topic: "Genuine production build", sources: ["T07", "T03", "A11", "A12", "TECH-07"], carriers: [] as string[], control: "NONE" },
  { topic: "Deployed publication-gate verification", sources: ["TECH-01", "T26", "A09", "RM-02", "DASH-16"], carriers: ["PRG-03", "PRG-06"], control: "PARTIAL" },
  { topic: "Enquiry delivery verification", sources: ["T20", "T27", "TECH-09"], carriers: ["PRG-05"], control: "COVERED, EVIDENCE PENDING" },
] as const)

/** Full reconciliation of the original 500-row matrix is NOT claimed anywhere in the repository. */
export const FULL_RECONCILIATION_CLAIMED = false as const
/** A test count reported by an earlier account is historical and unverified here; it proves nothing about this repository. */
export const HISTORICAL_TEST_FIGURE_NOTE = "A figure of 858 tests reported by an earlier account (Account 2) is historical and unverified."
