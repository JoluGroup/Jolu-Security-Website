// Builds the UNPUBLISHED placeholder record of a class page. Later lanes replace a placeholder in their own records file
// (about.ts, industries.ts, insights.ts, privacy.ts) with a filled record: sections, classData and, only with the owner's
// written authorisation, status "approved" and an approval. A placeholder holds NO prose.
import type { AboutPageRecord, IndustryPageRecord, InsightPageRecord, PrivacyPageRecord } from "@/lib/seo/page-models"

type Base = { publicPath: string; plannedPath: string; status: "unpublished"; evidenceRefs: readonly string[]; sections: readonly never[]; approval: null; classData: null }
const base = (publicPath: string): Base => ({ publicPath, plannedPath: `${publicPath}/`, status: "unpublished", evidenceRefs: [], sections: [], approval: null, classData: null })

export const aboutPlaceholder = (): AboutPageRecord => ({ kind: "about", slug: "about", ...base("/about") })
export const privacyPlaceholder = (): PrivacyPageRecord => ({ kind: "privacy", slug: "privacy", ...base("/privacy") })
export const industryPlaceholder = (slug: IndustryPageRecord["slug"]): IndustryPageRecord => ({ kind: "industry", slug, ...base(`/industries/${slug}`) })
export const insightPlaceholder = (slug: InsightPageRecord["slug"]): InsightPageRecord => ({ kind: "insight", slug, ...base(`/insights/${slug}`) })
