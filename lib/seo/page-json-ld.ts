// Structured data for a published service, location, about, industry or insight page. Accepts only a page that the gate produced
// (a frozen, registered snapshot); anything else returns null, so unpublished pages can never leak markup.
// Only gate-verified values and lib/services.ts are used. Deliberately absent: hours, geo, prices, ratings,
// reviews, licences, social profiles and FAQ markup.
import { canonicalUrl } from "@/lib/seo/metadata"
import { getManifestEntry, isPublishedSnapshot } from "@/lib/seo/publication-gate"
import { SERVICES } from "@/lib/services"
import { siteConfig } from "@/lib/site-config"

const ORG_ID = `${siteConfig.url}/#organization`

export function buildPageJsonLd(page: unknown) {
  if (!isPublishedSnapshot(page)) return null
  const url = canonicalUrl(page.publicPath)
  if (page.kind === "service") {
    const service = SERVICES.find((s) => s.id === page.serviceId)
    if (!service) return null
    return {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}#service`,
      name: service.name,
      description: service.description,
      url,
      provider: { "@id": ORG_ID },
    }
  }
  if (page.kind !== "location") {
    // Release 05 classes: the minimum structured data that is true by construction, taken from the gate-verified manifest
    // entry only. No author, dates, ratings, FAQ, Organization facts or statements of law: those would be unreviewed claims.
    // The privacy notice carries no structured data.
    const entry = getManifestEntry(page)
    if (!entry || page.kind === "privacy") return null
    return {
      "@context": "https://schema.org",
      "@type": page.kind === "about" ? "AboutPage" : "WebPage",
      "@id": `${url}#webpage`,
      name: entry.title,
      url,
      isPartOf: { "@id": `${siteConfig.url}/#website` },
    }
  }
  const nap = page.nap
  if (!nap) return null
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${url}#office`,
    name: nap.displayName,
    url,
    telephone: nap.telephone,
    address: { "@type": "PostalAddress", streetAddress: nap.streetAddress, addressLocality: nap.locality, addressCountry: "KE" },
    parentOrganization: { "@id": ORG_ID },
  }
}
