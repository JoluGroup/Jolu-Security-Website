// Insight page records (/insights/<slug>) for the four planned articles. UNPUBLISHED placeholders: the insights lane fills them.
// Server-only data (draft prose lives here and must never reach a client bundle).
import { deepFreeze } from "@/lib/seo/freeze"
import type { InsightPageRecord } from "@/lib/seo/page-models"
import { insightPlaceholder } from "@/lib/seo/records/factory"

export const INSIGHT_PAGE_RECORDS: readonly InsightPageRecord[] = deepFreeze([
  insightPlaceholder("how-to-choose-a-security-company-in-kenya"),
  insightPlaceholder("how-to-verify-a-security-company-psra-licence"),
  insightPlaceholder("how-much-does-it-cost-to-hire-a-security-guard-in-kenya"),
  insightPlaceholder("how-much-does-cctv-installation-cost-in-kenya"),
])
