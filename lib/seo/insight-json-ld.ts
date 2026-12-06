// Structured data of a PUBLISHED insight guide: one Article and, when the guide has FAQ sections, one FAQPage, built from the SAME
// gate-reviewed sections and manifest entry that the page renders, so the markup can never state anything the visible page does not.
//
// Pure and leaf: no gate, no records, no ledger. lib/seo/page-json-ld.ts calls it only after isPublishedSnapshot() has accepted the
// page, so an unpublished draft can never reach this code. FAQ sections are the sections whose id is "faq-<n>": the heading is the
// question and the body paragraphs are the answer, exactly as rendered. Deliberately absent (nothing verified supports them): author,
// dates, ratings, images, statements of law as separate entities, and any pricing property.

export type JsonLdSection = { id: string; heading: string; body: readonly string[] }
export const FAQ_SECTION_ID = /^faq-\d+$/

/** The question and answer pairs of a guide, in page order. Empty when the guide has no FAQ sections. */
export function faqPairs(sections: readonly JsonLdSection[]): { question: string; answer: string }[] {
  return sections.filter((s) => FAQ_SECTION_ID.test(s.id)).map((s) => ({ question: s.heading, answer: s.body.join(" ") }))
}

export function buildInsightJsonLd(args: { url: string; sections: readonly JsonLdSection[]; title: string; description: string; websiteId: string; organizationId: string }): Record<string, unknown> | null {
  const { url, sections, title, description, websiteId, organizationId } = args
  const faq = faqPairs(sections)
  if (faq.length === 0) return null
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: title,
        description,
        url,
        mainEntityOfPage: { "@id": `${url}#webpage` },
        isPartOf: { "@id": websiteId },
        publisher: { "@id": organizationId },
        inLanguage: "en-KE",
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        isPartOf: { "@id": websiteId },
        mainEntity: faq.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
      },
    ],
  }
}
