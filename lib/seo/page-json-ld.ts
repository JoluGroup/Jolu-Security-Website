// Structured data for a published service, location, about, industry or insight page. Accepts only a page that the gate produced
// (a frozen, registered snapshot); anything else returns null, so unpublished pages can never leak markup.
// Only gate-verified values and lib/services.ts are used. Deliberately absent: hours, geo, prices, ratings,
// reviews, licences, social profiles and FAQ markup (the exceptions: industry and insight pages derive FAQPage from their visible faq sections).
import { buildInsightJsonLd } from "@/lib/seo/insight-json-ld"
import { canonicalUrl } from "@/lib/seo/metadata"
import { getManifestEntry, isPublishedSnapshot } from "@/lib/seo/publication-gate"
import { SERVICES } from "@/lib/services"
import { siteConfig } from "@/lib/site-config"

const ORG_ID = `${siteConfig.url}/#organization`

/** Question and answer pairs of the visible faq section, or null when there is none or a paragraph is not "Question? Answer.". */
function faqEntities(sections: readonly { id: string; body: readonly string[] }[]) {
  const sec = sections.find((s) => s.id === "faq")
  if (!sec || sec.body.length === 0) return null
  const out = []
  for (const p of sec.body) {
    const i = p.indexOf("? ")
    if (i < 1 || i + 2 >= p.length) return null
    out.push({ "@type": "Question", name: p.slice(0, i + 1), acceptedAnswer: { "@type": "Answer", text: p.slice(i + 2) } })
  }
  return out
}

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
    // Industry pages: FAQPage markup derived ONLY from the visible "faq" section (one "Question? Answer." paragraph each), so the
    // markup can never state a question or answer the page does not show. Anything that does not split cleanly emits none.
    const faq = page.kind === "industry" ? faqEntities(page.sections) : null
    if (faq) {
      return {
        "@context": "https://schema.org",
        "@type": ["WebPage", "FAQPage"],
        "@id": `${url}#webpage`,
        name: entry.title,
        url,
        isPartOf: { "@id": `${siteConfig.url}/#website` },
        mainEntity: faq,
      }
    }
    // An insight guide with FAQ sections gets Article + FAQPage built from the same reviewed sections (lib/seo/insight-json-ld.ts).
    if (page.kind === "insight") {
      const guide = buildInsightJsonLd({ url, sections: page.sections, title: entry.title, description: entry.description, websiteId: `${siteConfig.url}/#website`, organizationId: ORG_ID })
      if (guide) return guide
    }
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
