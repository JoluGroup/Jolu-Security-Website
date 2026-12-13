import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PublishedPage } from "@/components/pages/published-page"
import { gatedPageMetadata } from "@/lib/seo/page-metadata"
import { getPublishedPage } from "@/lib/seo/publication-gate"

export function generateMetadata(): Metadata {
  const page = getPublishedPage("insight", "how-much-does-it-cost-to-hire-a-security-guard-in-kenya")
  if (!page) notFound()
  return gatedPageMetadata(page) ?? notFound()
}

export default function Page() {
  return <PublishedPage kind="insight" slug="how-much-does-it-cost-to-hire-a-security-guard-in-kenya" />
}
