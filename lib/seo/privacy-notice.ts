// The one source of truth for "is the privacy notice available?" (Release 05, lane A). The footer, the enquiry form and any other
// surface that mentions the notice must call these helpers, so no link, consent line or reference ever points at a page that
// answers 404. Until the gate publishes /privacy (all inputs resolved, named authorised approver, approval of the EXACT text by
// digest, verifiable reference, valid state, manifest entry and bindings) every function below reports "unavailable".
import type { PageRecord } from "@/lib/seo/page-models"
import type { GateDeps } from "@/lib/seo/publication-gate"
import { getPublishedPage } from "@/lib/seo/publication-gate"
import { PRODUCTION_RELEASE_GATE, productionReleaseBlockers } from "@/lib/seo/release-gates"

export const PRIVACY_NOTICE_PATH = "/privacy"
export type PrivacyNoticeState = "published" | "unavailable"

export function privacyNoticeState(records?: readonly PageRecord[], deps?: GateDeps): PrivacyNoticeState {
  try {
    return getPublishedPage("privacy", "privacy", records, deps) ? "published" : "unavailable"
  } catch {
    return "unavailable"
  }
}
export function isPrivacyNoticePublished(records?: readonly PageRecord[], deps?: GateDeps): boolean {
  return privacyNoticeState(records, deps) === "published"
}
/** "/privacy" only when the notice is published, otherwise null: render NO link, no "see our privacy notice" text. */
export function privacyNoticeHref(records?: readonly PageRecord[], deps?: GateDeps): typeof PRIVACY_NOTICE_PATH | null {
  return isPrivacyNoticePublished(records, deps) ? PRIVACY_NOTICE_PATH : null
}
/** Production release blockers with PRG-01 tied to the real state: PRG-01 blocks while the notice is not published, whatever its status says. */
export function releaseBlockers(items = PRODUCTION_RELEASE_GATE, records?: readonly PageRecord[], deps?: GateDeps): readonly string[] {
  return productionReleaseBlockers(items, isPrivacyNoticePublished(records, deps))
}
