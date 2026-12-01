// Privacy notice record (/privacy). UNPUBLISHED placeholder: the privacy lane fills it. Until the gate publishes it the route
// answers 404, the sitemap omits it and no link to it renders (lib/seo/privacy-notice.ts). Server-only data.
import { deepFreeze } from "@/lib/seo/freeze"
import type { PrivacyPageRecord } from "@/lib/seo/page-models"
import { privacyPlaceholder } from "@/lib/seo/records/factory"

export const PRIVACY_PAGE_RECORDS: readonly PrivacyPageRecord[] = deepFreeze([privacyPlaceholder()])
