// THE authoritative publication manifest. A page is publishable only if it has an entry here. Each entry names the
// route file and the page metadata, so a page cannot reach the sitemap without its route and metadata configuration.
//
// EMPTY: nothing is published. Adding an entry is the deliberate, reviewable change that (together with the page
// record, verified evidence and approvals) publishes a page. tests/seo/page-manifest.test.mjs checks that every
// entry's route file exists, renders the matching page, and that its metadata is complete.
import { deepFreeze } from "@/lib/seo/freeze"

export type ManifestEntry = {
  /** Public path without trailing slash, for example "/services/manned-guarding". */
  publicPath: string
  /** Static route file, for example "app/services/manned-guarding/page.tsx". */
  routeFile: string
  /** Title segment (the root template adds the brand) and meta description. Both are scanned for claims. */
  title: string
  description: string
  /**
   * Search indexability, separate from publication. Omitted = the class default (lib/seo/page-classes.ts). `false` keeps a
   * published page out of the sitemap and serves it with noindex. It never publishes anything: only the gate does.
   */
  indexable?: boolean
  /**
   * Release 05: the manifest is a SECOND, independent record of what was approved. Required for about, industry, insight and
   * privacy pages (optional but, when present, enforced for service and location pages). The gate recomputes all three and
   * refuses on any difference, so a change to the record, the approval or the evidence ledger cannot publish a page unless
   * this protected file is changed in the same reviewed commit. See computeManifestBindings in publication-gate.ts.
   */
  bindings?: ManifestBindings
}

export type ManifestBindings = {
  /** contentDigest(record, entry): the exact reviewed content, title, description and class data. */
  content: string
  /** approvalDigest(record.approval): who approved, when, the reference and the review digests. */
  approval: string
  /** evidenceDigest(ledger, ids): the ledger entries the decision relied on, byte for byte. */
  evidence: string
  /** The publication date the approval was made as of. The decision date (PUBLICATION_AS_OF) can never move before it. */
  asOfNotBefore: string
}

export const PUBLICATION_MANIFEST: readonly ManifestEntry[] = deepFreeze([])
