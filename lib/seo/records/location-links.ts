// Internal links a location page asks for. A LEAF module: slugs and labels only, no prose, no approvals, no evidence.
// Render-time rule (lib/seo/links.ts): a link to a page that has not passed the publication gate is dropped, so an approved
// location page links only to approved pages. Targets here are limited to class pages and other locations; service pages
// and industry pages are listed only once their own lane publishes them, and they are dropped until then regardless.
// NEVER list /locations/migori: there is no such route (the Rongo page is the single public page for the Migori office).
import { deepFreeze } from "@/lib/seo/freeze"
import { linkLabel } from "@/lib/seo/links"
import type { LocationSlug } from "@/lib/seo/page-models"

export const LOCATION_LINK_PATHS: Readonly<Record<LocationSlug, readonly string[]>> = deepFreeze({
  nairobi: ["/about", "/industries/commercial", "/industries/residential", "/locations/nakuru", "/services/manned-guarding", "/services/cctv-installation", "/privacy"],
  nakuru: ["/about", "/industries/commercial", "/industries/construction", "/locations/nairobi", "/services/manned-guarding", "/services/electric-fencing", "/privacy"],
  rongo: ["/about", "/industries/residential", "/industries/construction", "/locations/nakuru", "/services/manned-guarding", "/services/electric-fencing", "/privacy"],
} as const)

/** Links with registry labels (never prose). Callers must pass the result through linkableOnly / allowedLinks. */
export function locationLinks(slug: string): { href: string; label: string }[] {
  if (!Object.hasOwn(LOCATION_LINK_PATHS, slug)) return []
  return LOCATION_LINK_PATHS[slug as LocationSlug].flatMap((href) => {
    const label = linkLabel(href)
    return label ? [{ href, label }] : []
  })
}
