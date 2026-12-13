import { notFound } from "next/navigation"
import { ServiceLanding } from "@/components/aeo/service-landing"
import { ContactCta } from "@/components/pages/contact-cta"
import { EvidenceSections } from "@/components/pages/evidence-sections"
import { InternalLinks } from "@/components/pages/internal-links"
import { LocationOverview } from "@/components/pages/location-overview"
import { ClassPage } from "@/components/pages/class-page"
import { ServiceOverview } from "@/components/pages/service-overview"
import { SiteShell } from "@/components/site-shell"
import type { PageKind } from "@/lib/seo/page-models"
import { locationLinks } from "@/lib/seo/records/location-links"
import { getPublishedPage } from "@/lib/seo/publication-gate"
import { getServiceContent } from "@/lib/seo/service-content"
import { sectionsMatchContent } from "@/lib/seo/service-sections"

/**
 * The only way a route renders a gated page of ANY class (service, location, about, industry, insight, privacy). It looks the
 * slug up through the publication gate: unknown, unplanned and unpublished slugs all end in notFound(), which is a genuine
 * 404 with noindex exactly as for an unknown path. The thin route files under app/ are the canonical template
 * (tests/helpers/manifest-routes.mjs goodRoute): one fixed kind and slug each, no dynamic segment.
 */
export function PublishedPage({ kind, slug }: { kind: PageKind; slug: string }) {
  const page = getPublishedPage(kind, slug)
  if (!page) notFound()
  // Answer-first service content is used only when the gate-reviewed sections are exactly that content (service-sections.ts).
  if (page.kind === "service") {
    const content = getServiceContent(slug)
    if (content && sectionsMatchContent(page.sections, content)) return <ServiceLanding page={page} content={content} />
  }
  if (page.kind !== "service" && page.kind !== "location") return <ClassPage page={page} />
  return (
    <SiteShell>
      {page.kind === "service" ? <ServiceOverview page={page} /> : <LocationOverview page={page} />}
      <EvidenceSections page={page} />
      <ContactCta page={page} />
      {page.kind === "location" ? <InternalLinks links={locationLinks(slug)} heading="Related pages" /> : null}
    </SiteShell>
  )
}

/** Alias for readers: the generic gated-page server component. Route files use PublishedPage (the canonical template). */
export const GatedPage = PublishedPage
