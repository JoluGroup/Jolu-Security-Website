// The six independent layers of a page (Release 05, lane A). They are kept apart on purpose, because "built", "drafted",
// "evidenced", "approved", "reachable" and "indexable" are different facts and only the gate decides the last two:
//   routeImplemented     a static route file exists (SUPPORTED_ROUTES, kept equal to the files on disk by tests)
//   draftContentPresent  the record holds content sections (a draft); says nothing about quality or approval
//   evidenceVerified     no evidence the page needs or cites is missing, unverified, expired, revoked or out of scope
//   publicationApproved  the record is "approved" with an approval AND the manifest has an entry for it (a DECLARATION; the
//                        gate may still refuse it)
//   publiclyAccessible   the gate publishes it AND the route exists: the only layer that makes the URL answer 200
//   searchIndexable      publiclyAccessible AND the manifest/class says indexable (otherwise noindex and no sitemap entry)
// A page may be any prefix of this list without leaking anything: only publiclyAccessible renders content.
import { isIndexablePage } from "@/lib/seo/links"
import type { PageRecord } from "@/lib/seo/page-models"
import { defaultDeps, type GateDeps } from "@/lib/seo/publication-deps"
import { ALL_PAGE_RECORDS } from "@/lib/seo/page-records"
import { evaluatePublication, getPublishedPages } from "@/lib/seo/publication-gate"
import { SUPPORTED_ROUTES } from "@/lib/seo/route-architecture"

export type PageLayers = {
  path: string
  routeImplemented: boolean
  draftContentPresent: boolean
  evidenceVerified: boolean
  publicationApproved: boolean
  publiclyAccessible: boolean
  searchIndexable: boolean
}

const EVIDENCE_REASON = /^(?:evidence \S+ |approval cites evidence |approval does not reference (?:the current )?evidence |ledger |duplicate evidence id )/

export function pageLayers(path: string, records: readonly PageRecord[] = ALL_PAGE_RECORDS as readonly PageRecord[], deps: GateDeps = defaultDeps()): PageLayers {
  const record = records.find((r) => r.publicPath === path)
  const published = getPublishedPages(records, deps).find((p) => p.publicPath === path)
  const routeImplemented = SUPPORTED_ROUTES.includes(path)
  const decision = record ? evaluatePublication(record, deps, records.filter((r) => r !== record)) : null
  return {
    path,
    routeImplemented,
    draftContentPresent: !!record && Array.isArray(record.sections) && record.sections.length > 0,
    evidenceVerified: !!decision && !decision.reasons.some((r) => EVIDENCE_REASON.test(r)),
    publicationApproved: !!record && record.status === "approved" && record.approval !== null && deps.manifest.some((e) => e.publicPath === path),
    publiclyAccessible: !!published && routeImplemented,
    searchIndexable: !!published && routeImplemented && isIndexablePage(published),
  }
}
