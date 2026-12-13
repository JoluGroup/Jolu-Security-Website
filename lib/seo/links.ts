// THE single answer to "may this be linked, listed or put in the sitemap?" (Release 05, lane A). Every component that renders an
// internal link, every navigation or footer list and the sitemap must use these helpers and nothing else:
//   publishedPaths()   paths of pages that passed the publication gate (record + evidence + approval + manifest + bindings)
//   isLinkable(path)   true only for the homepage (and its anchors), the live static pages and a published gated page
//   sitemapPaths()     published AND indexable gated pages (search indexability is separate from publication)
// An approved page therefore links only to other approved pages: a link to an unpublished service, industry, insight, about or
// privacy page is dropped at render time, so it appears in no HTML, RSC payload, navigation or structured data.
import { LIVE_PAGES } from "@/lib/seo/pages"
import { CLASS_LABELS, PAGE_CLASSES, kindOfPath } from "@/lib/seo/page-classes"
import { PLANNED_PAGES } from "@/lib/seo/planned-pages"
import type { PageRecord } from "@/lib/seo/page-models"
import type { GateDeps } from "@/lib/seo/publication-deps"
import { getManifestEntry, getPublishedPages } from "@/lib/seo/publication-gate"

type Recs = readonly PageRecord[] | undefined

/** Paths of every gate-published page. Pass records and deps only in tests; production callers pass nothing. */
export function publishedPaths(records?: Recs, deps?: GateDeps): readonly string[] {
  try {
    return getPublishedPages(records, deps).map((p) => p.publicPath)
  } catch {
    return []
  }
}

/** Pure form: is `href` the homepage, one of its anchors, a live static page or one of the `published` gated paths? */
export function isLinkablePath(href: unknown, published: readonly string[]): boolean {
  if (typeof href !== "string" || href === "") return false
  if (href === "/" || href.startsWith("/#")) return true
  if (/[\s\\]|^\/\/|:/.test(href)) return false
  const bare = href.split(/[?#]/)[0]
  if (LIVE_PAGES.some((p) => p.path === bare && p.path !== "/")) return true
  return kindOfPath(bare) !== null && published.includes(bare)
}
export function isLinkable(href: unknown, records?: Recs, deps?: GateDeps): boolean {
  return isLinkablePath(href, publishedPaths(records, deps))
}
/** Keeps the links whose target is linkable. */
export function linkableOnly<T extends { href: string }>(links: readonly T[], records?: Recs, deps?: GateDeps): T[] {
  const published = publishedPaths(records, deps)
  return links.filter((l) => isLinkablePath(l.href, published))
}

/** Is a published snapshot indexable? Manifest flag first, then the class default. */
export function isIndexablePage(page: unknown): boolean {
  const entry = getManifestEntry(page)
  if (!entry) return false
  const kind = kindOfPath(entry.publicPath)
  if (kind === null) return false
  return typeof entry.indexable === "boolean" ? entry.indexable : PAGE_CLASSES[kind].defaultIndexable
}

/** Published and indexable gated pages: what the sitemap lists. */
export function sitemapPaths(records?: Recs, deps?: GateDeps): readonly string[] {
  try {
    return getPublishedPages(records, deps).filter(isIndexablePage).map((p) => p.publicPath)
  } catch {
    return []
  }
}

/** Link text for a planned path: the registry name (never prose, never a claim). Null for a path that is not a planned page. */
export function linkLabel(path: string): string | null {
  if (Object.hasOwn(CLASS_LABELS, path)) return CLASS_LABELS[path]
  return PLANNED_PAGES.find((p) => p.path === `${path}/`)?.name ?? null
}
