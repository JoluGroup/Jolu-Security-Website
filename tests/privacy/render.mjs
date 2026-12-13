// Test-only: server-renders the REAL footer, contact section and enquiry form to static HTML with the privacy notice state
// supplied by an isolated fixture (records + deps) or by the real registries. Same transpile-to-scratch approach as
// tests/content/render-helper.mjs; "@/lib/seo/privacy-notice" is replaced by a wrapper that re-exports the real module but
// feeds the fixture to its three helpers, so the components run unchanged. Nothing touches the real ledger or manifest.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import ts from "typescript"

const ROOT = path.resolve(import.meta.dirname, "../..")
const CACHE = path.join(ROOT, "node_modules/.cache/privacy-render")
mkdirSync(CACHE, { recursive: true })
const OUT = mkdtempSync(path.join(CACHE, "run-"))
const NOTICE_URL = pathToFileURL(path.join(ROOT, "lib/seo/privacy-notice.ts")).href

const STUBS = {
  "next/image": `import { createElement } from "react"; export default function Image(p){ const { src, alt, width, height, className } = p; return createElement("img", { src, alt, width, height, className }) }`,
  "next/link": `import { createElement } from "react"; export default function Link({ href, children, ...r }){ return createElement("a", { href, ...r }, children) }`,
  "next/cache": `export const cacheLife = () => {}`,
  "next/navigation": `export const useSearchParams = () => new URLSearchParams(); export const notFound = () => { throw new Error("notFound") }`,
  "@/lib/seo/privacy-notice": `import * as N from ${JSON.stringify(NOTICE_URL)}
export * from ${JSON.stringify(NOTICE_URL)}
const fx = () => globalThis.__PRIVACY_FX__
export const privacyNoticeState = () => N.privacyNoticeState(fx()?.records, fx()?.deps)
export const isPrivacyNoticePublished = () => N.isPrivacyNoticePublished(fx()?.records, fx()?.deps)
export const privacyNoticeHref = () => N.privacyNoticeHref(fx()?.records, fx()?.deps)`,
}
for (const [name, src] of Object.entries(STUBS)) {
  const file = path.join(OUT, `stub-${name.replace(/\W+/g, "_")}.mjs`)
  writeFileSync(file, src)
  STUBS[name] = pathToFileURL(file).href
}
const done = new Map()
function transpile(rel) {
  if (done.has(rel)) return done.get(rel)
  const out = path.join(OUT, rel.replace(/[\\/]/g, "__").replace(/\.tsx$/, ".mjs"))
  const url = pathToFileURL(out).href
  done.set(rel, url)
  let js = ts.transpileModule(readFileSync(path.join(ROOT, rel), "utf8"), { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
  js = js.replace(/(from\s+|import\s+)"(@\/[^"]+)"/g, (m, kw, spec) => {
    if (STUBS[spec]) return `${kw}"${STUBS[spec]}"`
    for (const ext of [".tsx", ".ts"]) {
      const f = `${spec.slice(2)}${ext}`
      if (existsSync(path.join(ROOT, f))) return ext === ".tsx" ? `${kw}"${transpile(f)}"` : `${kw}"${pathToFileURL(path.join(ROOT, f)).href}"`
    }
    throw new Error(`cannot resolve ${spec}`)
  })
  js = js.replace(/(from\s+)"(next\/(?:image|link|cache|navigation))"/g, (m, kw, spec) => `${kw}"${STUBS[spec]}"`)
  writeFileSync(out, js)
  return url
}

/** Renders `exportName` of component file `rel` with `props`; `fx` = { records, deps } selects the fixture world, omitted = the real registries. */
export async function renderComponent(rel, exportName, props = {}, fx) {
  globalThis.__PRIVACY_FX__ = fx
  const mod = await import(transpile(rel))
  const { createElement } = await import("react")
  const { prerender } = await import("react-dom/static")
  const { prelude } = await prerender(createElement(mod[exportName], props))
  const chunks = []
  for await (const c of prelude) chunks.push(Buffer.from(c))
  return Buffer.concat(chunks).toString("utf8")
}
