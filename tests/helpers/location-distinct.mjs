// Anti-doorway measure for the location pages. A doorway page is the same text with a place name swapped, so the measure counts
// the 6-word shingles (runs of six consecutive words, lower-cased, punctuation removed) that two pages share.
// Stated thresholds (docs/seo/locations-r05.md): for every pair of location pages, shared 6-word shingles <= 1.0 percent of the
// SMALLER page's shingles, shared 5-word shingles <= 2.0 percent, no shared paragraph, no shared heading, and each page at least
// 450 words of body text. A name-swapped clone scores about 100 percent, so the test proves the measure can fail.
export const THRESHOLDS = { shingle6: 0.01, shingle5: 0.02, minWords: 450 }
export const words = (t) => t.toLowerCase().replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean)
export function shingles(text, k) {
  const w = words(text)
  const s = new Set()
  for (let i = 0; i + k <= w.length; i++) s.add(w.slice(i, i + k).join(" "))
  return s
}
export function overlap(textA, textB, k) {
  const A = shingles(textA, k)
  const B = shingles(textB, k)
  let n = 0
  for (const x of A) if (B.has(x)) n++
  return { shared: n, ratio: n / Math.max(1, Math.min(A.size, B.size)) }
}
