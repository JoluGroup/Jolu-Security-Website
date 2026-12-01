// Canonical JSON: object keys sorted at every depth, so two semantically equal values always serialise (and therefore
// digest) identically. Used for the class-data, approval and evidence digests. Throws on anything that is not plain JSON.
export function stableStringify(value: unknown): string {
  if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value)
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("non-finite number")
    return JSON.stringify(value)
  }
  if (Array.isArray(value)) return `[${value.map((v) => stableStringify(v === undefined ? null : v)).join(",")}]`
  if (typeof value === "object") {
    const o = value as Record<string, unknown>
    return `{${Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableStringify(o[k])}`)
      .join(",")}}`
  }
  throw new Error("value is not plain JSON")
}
