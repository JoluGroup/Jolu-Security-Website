// About page record (/about). UNPUBLISHED placeholder: lane "about" fills it. Server-only data: never import from a client component.
import { deepFreeze } from "@/lib/seo/freeze"
import type { AboutPageRecord } from "@/lib/seo/page-models"
import { aboutPlaceholder } from "@/lib/seo/records/factory"

export const ABOUT_PAGE_RECORDS: readonly AboutPageRecord[] = deepFreeze([aboutPlaceholder()])
