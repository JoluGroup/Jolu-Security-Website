// Industry page records (/industries/<slug>) for the four planned sectors. UNPUBLISHED placeholders: the industries lane fills
// them. "educational" and "retail" are planned only and have no record, no route and cannot be published. Server-only data.
import { deepFreeze } from "@/lib/seo/freeze"
import type { IndustryPageRecord } from "@/lib/seo/page-models"
import { industryPlaceholder } from "@/lib/seo/records/factory"

export const INDUSTRY_PAGE_RECORDS: readonly IndustryPageRecord[] = deepFreeze([
  industryPlaceholder("construction"),
  industryPlaceholder("commercial"),
  industryPlaceholder("residential"),
  industryPlaceholder("hospitality"),
])
