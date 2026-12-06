// The page-class registry (Release 05, lane A). ONE table says, for each page class, where its pages live, which slugs are
// planned, what the gate must additionally enforce and how the class is rendered. The gate (publication-gate.ts), the
// requirements table (publication-requirements.ts), the route checks and the sitemap all read THIS table, so a new class
// is added in exactly one place and a page that is not listed here cannot be published.
//
// This module is a LEAF: it imports only freeze and types, and holds no draft prose, no approvals and no evidence.
// Planned-only pages (industries "educational" and "retail") are listed in PLANNED_ONLY_PATHS and have NO route and NO
// record: the gate rejects them as unknown slugs.
import { deepFreeze } from "@/lib/seo/freeze"
import type { ClassPageKind, ContentClassification, PageKind } from "@/lib/seo/page-models"

export const PAGE_KINDS = deepFreeze(["service", "location", "about", "industry", "insight", "privacy"] as const)
export const CLASS_PAGE_KINDS = deepFreeze(["about", "industry", "insight", "privacy"] as const)

export function isPageKind(v: unknown): v is PageKind {
  return typeof v === "string" && (PAGE_KINDS as readonly string[]).includes(v)
}
export function isClassPageKind(v: unknown): v is ClassPageKind {
  return typeof v === "string" && (CLASS_PAGE_KINDS as readonly string[]).includes(v)
}

export const INDUSTRY_SLUGS = deepFreeze(["construction", "commercial", "residential", "hospitality"] as const)
export const INSIGHT_SLUGS = deepFreeze([
  "how-to-choose-a-security-company-in-kenya",
  "how-to-verify-a-security-company-psra-licence",
  "how-much-does-it-cost-to-hire-a-security-guard-in-kenya",
  "how-much-does-cctv-installation-cost-in-kenya",
] as const)
/** Planned in the keyword registry but deliberately WITHOUT a route or a record: they cannot be published. */
export const PLANNED_ONLY_PATHS = deepFreeze(["/industries/educational", "/industries/retail"] as const)

/** Evidence codes (used in ids such as IND-CON-01 and INS-HCS-01). The code determines the evidence scope. */
export const INDUSTRY_CODES = deepFreeze({ CON: "construction", COM: "commercial", RES: "residential", HOS: "hospitality" } as const)
export const INSIGHT_CODES = deepFreeze({
  HCS: "how-to-choose-a-security-company-in-kenya",
  VPL: "how-to-verify-a-security-company-psra-licence",
  CGH: "how-much-does-it-cost-to-hire-a-security-guard-in-kenya",
  CCI: "how-much-does-cctv-installation-cost-in-kenya",
} as const)

export type PageClassPolicy = {
  kind: PageKind
  /** URL prefix of every page of the class. Singleton classes (about, privacy) have the exact path instead. */
  prefix: string
  singleton: boolean
  classification: ContentClassification | null
  /** The approval must carry a compliance review even when the page uses no registered claim. */
  mandatoryCompliance: boolean
  /** The page renders the enquiry call to action, so COM-05 (the primary phone) must be attested. */
  showsPhone: boolean
  /** The manifest entry must carry content, approval and evidence digests (lib/seo/publication-manifest.ts). */
  manifestBindingRequired: boolean
  /** Search indexability default. A manifest entry may set `indexable: false` (noindex and no sitemap entry). */
  defaultIndexable: boolean
}

export const PAGE_CLASSES: Readonly<Record<PageKind, PageClassPolicy>> = deepFreeze({
  service: { kind: "service", prefix: "/services/", singleton: false, classification: null, mandatoryCompliance: false, showsPhone: true, manifestBindingRequired: false, defaultIndexable: true },
  location: { kind: "location", prefix: "/locations/", singleton: false, classification: null, mandatoryCompliance: false, showsPhone: true, manifestBindingRequired: false, defaultIndexable: true },
  about: { kind: "about", prefix: "/about", singleton: true, classification: "company-about", mandatoryCompliance: true, showsPhone: true, manifestBindingRequired: true, defaultIndexable: true },
  industry: { kind: "industry", prefix: "/industries/", singleton: false, classification: "industry-sector", mandatoryCompliance: true, showsPhone: true, manifestBindingRequired: true, defaultIndexable: true },
  insight: { kind: "insight", prefix: "/insights/", singleton: false, classification: "statutory-insight", mandatoryCompliance: true, showsPhone: true, manifestBindingRequired: true, defaultIndexable: true },
  privacy: { kind: "privacy", prefix: "/privacy", singleton: true, classification: "privacy-notice", mandatoryCompliance: true, showsPhone: false, manifestBindingRequired: true, defaultIndexable: true },
} as const)

/** Slugs of the pages that may be built for a class (not service and location: those come from the keyword registry). */
export const CLASS_SLUGS: Readonly<Record<"about" | "industry" | "insight" | "privacy", readonly string[]>> = deepFreeze({
  about: ["about"],
  industry: INDUSTRY_SLUGS,
  insight: INSIGHT_SLUGS,
  privacy: ["privacy"],
} as const)

/** Public path of a class page. No trailing slash (trailingSlash is off). */
export function publicPathOf(kind: PageKind, slug: string): string {
  const p = PAGE_CLASSES[kind]
  return p.singleton ? p.prefix : `${p.prefix}${slug}`
}
/** Slug of a public path, or "" when the path is not shaped like a page of any class. */
export function slugOfPath(publicPath: string): string {
  for (const p of Object.values(PAGE_CLASSES)) {
    if (p.singleton && publicPath === p.prefix) return p.prefix.slice(1)
    if (!p.singleton && publicPath.startsWith(p.prefix)) return publicPath.slice(p.prefix.length)
  }
  return ""
}
export function kindOfPath(publicPath: string): PageKind | null {
  for (const p of Object.values(PAGE_CLASSES)) {
    if (p.singleton ? publicPath === p.prefix : publicPath.startsWith(p.prefix) && !publicPath.slice(p.prefix.length).includes("/")) return p.kind
  }
  return null
}

/**
 * Planned pages the keyword registry (planned-pages.ts, generated from the workbook) does NOT list: about, privacy and the
 * four insights. Their `plannedPath` carries the trailing slash like the workbook's. Industries are already in the registry.
 */
export const CLASS_PLANNED_PATHS: readonly string[] = deepFreeze(["/about/", "/privacy/", ...INSIGHT_SLUGS.map((s) => `/insights/${s}/`)])

/** Names used as link text and in the route table. Registry names, not prose: a link label never states a claim. */
export const CLASS_LABELS: Readonly<Record<string, string>> = deepFreeze({
  "/about": "About",
  "/privacy": "Privacy notice",
  "/industries/construction": "Construction",
  "/industries/commercial": "Commercial",
  "/industries/residential": "Residential",
  "/industries/hospitality": "Hospitality",
  "/insights/how-to-choose-a-security-company-in-kenya": "How to choose a security company in Kenya",
  "/insights/how-to-verify-a-security-company-psra-licence": "How to verify a security company's PSRA licence",
  "/insights/how-much-does-it-cost-to-hire-a-security-guard-in-kenya": "How much does it cost to hire a security guard in Kenya",
  "/insights/how-much-does-cctv-installation-cost-in-kenya": "How much does CCTV installation cost in Kenya",
} as const)

/** Every static route file a class page may have: the route-support layer. Service and location slugs are added by the caller. */
export function classRoutePaths(): readonly string[] {
  return [publicPathOf("about", "about"), publicPathOf("privacy", "privacy"), ...INDUSTRY_SLUGS.map((s) => publicPathOf("industry", s)), ...INSIGHT_SLUGS.map((s) => publicPathOf("insight", s))]
}
