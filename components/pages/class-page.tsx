import { ContactCta } from "@/components/pages/contact-cta"
import { EvidenceSections } from "@/components/pages/evidence-sections"
import { InternalLinks } from "@/components/pages/internal-links"
import { PageIntro } from "@/components/pages/page-intro"
import { SiteShell } from "@/components/site-shell"
import { linkLabel } from "@/lib/seo/links"
import { PAGE_CLASSES } from "@/lib/seo/page-classes"
import type { ClassPageRecord, Published } from "@/lib/seo/page-models"
import { assertPublished, getManifestEntry } from "@/lib/seo/publication-gate"

const EYEBROW = { about: "About", industry: "Industries", insight: "Insights", privacy: "Privacy" } as const

/**
 * Generic renderer for the about, industry, insight and privacy classes. Throws unless the page came from the publication
 * gate. The H1 is the manifest title (scanned and digest-bound); the body is the gate-reviewed sections. Related links come
 * only from the page's class data and render only for targets that are themselves published (InternalLinks, lib/seo/links.ts).
 */
export function ClassPage({ page }: { page: Published<ClassPageRecord> }) {
  assertPublished(page)
  const entry = getManifestEntry(page)
  if (!entry) return null
  const wanted = page.classData && "links" in page.classData ? page.classData.links : []
  const links = wanted.flatMap((href) => {
    const label = linkLabel(href)
    return label ? [{ href, label }] : []
  })
  return (
    <SiteShell>
      <PageIntro eyebrow={EYEBROW[page.kind]} title={entry.title} />
      <EvidenceSections page={page} />
      <InternalLinks links={links} heading="Related pages" />
      {PAGE_CLASSES[page.kind].showsPhone ? <ContactCta page={page} /> : null}
    </SiteShell>
  )
}
