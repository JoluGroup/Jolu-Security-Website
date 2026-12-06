// Records for the planned pages (the ten service and location pages here; about, industries, insights and privacy in lib/seo/records/). ALL UNPUBLISHED: status "unpublished", no approval, no content sections, no NAP.
// Writing content or approving a page is a deliberate, reviewable change made only with the owner's authorisation
// (see lib/seo/publication-gate.ts). Keywords come from lib/seo/planned-pages.ts; requirements from publication-requirements.ts.
// The registry is deep-frozen at load.
import { deepFreeze } from "@/lib/seo/freeze"
import type { LocationPageRecord, ServicePageRecord } from "@/lib/seo/page-models"
import { LOCATION_IDENTITY, SERVICE_IDENTITY } from "@/lib/seo/publication-requirements"
import { ABOUT_PAGE_RECORDS } from "@/lib/seo/records/about"
import { INDUSTRY_PAGE_RECORDS } from "@/lib/seo/records/industries"
import { INSIGHT_PAGE_RECORDS } from "@/lib/seo/records/insights"
import { PRIVACY_PAGE_RECORDS } from "@/lib/seo/records/privacy"

const svc = (slug: ServicePageRecord["slug"]): ServicePageRecord => {
  const publicPath = `/services/${slug}` as const
  return { kind: "service", serviceId: SERVICE_IDENTITY[slug].serviceId, slug, publicPath, plannedPath: `${publicPath}/`, status: "unpublished", evidenceRefs: [], sections: [], approval: null }
}

const loc = (slug: LocationPageRecord["slug"]): LocationPageRecord => {
  const publicPath = `/locations/${slug}` as const
  return {
    kind: "location",
    locationId: slug,
    slug,
    publicPath,
    plannedPath: `${publicPath}/`,
    status: "unpublished",
    evidenceRefs: [],
    sections: [],
    approval: null,
    officeName: LOCATION_IDENTITY[slug].officeName,
    nap: null,
    verifiedCoverage: { serviceIds: [], areas: [], evidenceIds: [] },
  }
}

export const SERVICE_PAGE_RECORDS: readonly ServicePageRecord[] = deepFreeze([
  svc("manned-guarding"),
  svc("cctv-installation"),
  svc("electric-fencing"),
  svc("events-security"),
  svc("k9-unit-services"),
  svc("alarm-response"),
  svc("vip-close-protection"),
])

export const LOCATION_PAGE_RECORDS: readonly LocationPageRecord[] = deepFreeze([loc("nairobi"), loc("nakuru"), loc("rongo")])

/** Service and location records only (the ten pages of Release 04). */
export const SERVICE_AND_LOCATION_RECORDS = deepFreeze([...SERVICE_PAGE_RECORDS, ...LOCATION_PAGE_RECORDS] as const)

/** Every page record of every class. Class records live in lib/seo/records/*.ts so parallel lanes edit separate files. */
export const ALL_PAGE_RECORDS = deepFreeze([...SERVICE_PAGE_RECORDS, ...LOCATION_PAGE_RECORDS, ...ABOUT_PAGE_RECORDS, ...INDUSTRY_PAGE_RECORDS, ...INSIGHT_PAGE_RECORDS, ...PRIVACY_PAGE_RECORDS] as const)
