// Resolves keywords and draft metadata for a record FROM the existing registry (never duplicated into records).
// Pages the workbook registry does not list (about, privacy, insights) resolve to their registry label with no keywords.
import { CLASS_LABELS } from "@/lib/seo/page-classes"
import { PLANNED_PAGES } from "@/lib/seo/planned-pages"
import type { PageRecord } from "@/lib/seo/page-models"

export function resolvePlanned(record: PageRecord) {
  const planned = PLANNED_PAGES.find((p) => p.path === record.plannedPath)
  if (!planned) {
    const label = Object.hasOwn(CLASS_LABELS, record.publicPath) ? CLASS_LABELS[record.publicPath] : null
    if (!label) throw new Error(`No planned page for ${record.plannedPath}`)
    return { name: label, primaryKeyword: null, supportingKeywords: [], geography: [], proposedTitle: null, proposedDescription: null, claimSensitiveKeywordCount: 0 }
  }
  return {
    name: planned.name,
    primaryKeyword: planned.primaryKeyword as string | null,
    supportingKeywords: planned.supportingKeywords,
    geography: planned.geography,
    /** Draft metadata from the workbook plan. Proposed only; nothing renders it until a page is published. */
    proposedTitle: planned.titleDraft as string | null,
    proposedDescription: planned.descriptionDraft as string | null,
    claimSensitiveKeywordCount: planned.claimSensitiveKeywordCount,
  }
}
