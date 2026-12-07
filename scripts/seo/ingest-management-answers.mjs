// Turns management's answers into PROPOSED evidence entries for human review. It NEVER touches the evidence ledger or the
// publication manifest: it reads the answers file (and the ledger, read-only, to detect contradictions) and writes ONE
// proposals JSON file at the path given by --out. See docs/management/evidence-ingestion.md.
//
//   node --import ./tests/register.mjs scripts/seo/ingest-management-answers.mjs --answers=FILE.json|FILE.csv --out=proposals.json
//        [--ledger=FILE.json | --no-ledger] [--as-of=YYYY-MM-DD] [--fail-on-conflict]
//
//   --out          absolute path of ONE .json file OUTSIDE the repository (for example under os.tmpdir()); anything inside the repository, a
//                  symlink, a '..' path or an existing file that is not a previous proposals file is refused with exit 2
//   --ledger       a JSON array of ledger entries to compare against (default: the repository's EVIDENCE_LEDGER, read-only)
//   --no-ledger    compare against an empty ledger
//   --as-of        written into the output as `asOf` (the tool reads no clock; omitted means null)
//   exit status    0 written; 1 input problem (nothing written); 2 usage error; 3 written but --fail-on-conflict and conflicts exist
import { createHash } from "node:crypto"
import { existsSync, lstatSync, readFileSync, realpathSync, statSync, writeFileSync } from "node:fs"
import path from "node:path"

const args = process.argv.slice(2)
const arg = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3)
const die = (code, msg) => {
  console.error(msg)
  process.exit(code)
}
const known = new Set(["answers", "out", "ledger", "as-of"])
for (const a of args) {
  const m = /^--([a-z-]+)(=|$)/.exec(a)
  if (!m || !(known.has(m[1]) || ["no-ledger", "fail-on-conflict"].includes(m[1]))) die(2, `unknown argument ${a}`)
}
const answersPath = arg("answers")
const outPath = arg("out")
if (!answersPath || !outPath) die(2, "usage: ingest-management-answers.mjs --answers=FILE.json|csv --out=proposals.json [--ledger=FILE|--no-ledger] [--as-of=YYYY-MM-DD]")

// --out is an ALLOWLIST, not a denylist (independent review F3): the single output file must live OUTSIDE the repository, so this tool
// can never write into lib, app, components, scripts, tests, docs, the ledger, the manifest, the records or any other tracked path.
// The path must be absolute, contain no ".." segment, name an existing directory whose real location (symlinks resolved) is outside
// the real repository root, and must not itself be a symbolic link. Anything else is refused with exit 2 before anything is written.
const root = realpathSync(path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", ".."))
const insideRoot = (p) => {
  const r = path.relative(root, p)
  return r === "" || (!r.startsWith("..") && !path.isAbsolute(r))
}
if (!path.isAbsolute(outPath)) die(2, "--out must be an absolute path outside the repository (for example under the system temporary directory)")
if (outPath.split(/[\\/]+/).includes("..")) die(2, "--out must not contain '..' segments")
if (path.extname(outPath).toLowerCase() !== ".json") die(2, "--out must be a .json file")
let outDir
try {
  outDir = realpathSync(path.dirname(path.resolve(outPath)))
  if (!statSync(outDir).isDirectory()) throw new Error("not a directory")
} catch {
  die(2, "--out must be inside an existing directory")
}
const out = path.join(outDir, path.basename(outPath))
if (insideRoot(out) || insideRoot(path.resolve(outPath))) die(2, "--out must be outside the repository (it resolves inside it)")
let outStat = null
try {
  outStat = lstatSync(out)
} catch {
  /* does not exist yet */
}
if (outStat?.isSymbolicLink()) die(2, "--out must not be a symbolic link")
if (outStat && !outStat.isFile()) die(2, "--out must be a regular file")
let answersReal = null
try {
  answersReal = realpathSync(answersPath)
} catch {
  /* reported below as an unreadable input */
}
if (path.resolve(answersPath) === out || (answersReal !== null && answersReal === out)) die(2, "--out must differ from --answers")
if (/frozen-files|evidence-ledger|publication-manifest|manifest/i.test(path.basename(out))) die(2, "--out must not be named like a ledger, manifest or frozen-files file")
if (existsSync(out)) {
  let prior = null
  try {
    prior = JSON.parse(readFileSync(out, "utf8"))
  } catch {
    /* not JSON */
  }
  if (!prior || prior.schema !== "jolu-proposed-evidence/1") die(2, `${outPath} exists and is not a previous proposals file; refusing to overwrite`)
}

const { ingestAnswers, parseAnswersCsv, parseAnswersJson } = await import("@/lib/seo/evidence-ingestion")
let bytes
try {
  bytes = readFileSync(answersPath)
} catch (e) {
  die(1, `cannot read ${answersPath}: ${e.message}`)
}
const text = bytes.toString("utf8")
const parsed = path.extname(answersPath).toLowerCase() === ".csv" ? parseAnswersCsv(text) : parseAnswersJson(text)
if (parsed.errors.length > 0) die(1, `input rejected: ${parsed.errors.join("; ")}`)

let ledger = []
if (args.includes("--no-ledger")) ledger = []
else if (arg("ledger")) {
  try {
    ledger = JSON.parse(readFileSync(arg("ledger"), "utf8"))
  } catch (e) {
    die(1, `cannot read ledger ${arg("ledger")}: ${e.message}`)
  }
  if (!Array.isArray(ledger)) die(1, "--ledger must be a JSON array")
} else {
  ledger = [...(await import("@/lib/seo/evidence-ledger")).EVIDENCE_LEDGER] // read-only: never written
}

const result = ingestAnswers(parsed.rows, { existingLedger: ledger, asOf: arg("as-of") ?? null, sourceDigest: createHash("sha256").update(bytes).digest("hex") })
writeFileSync(out, JSON.stringify(result, null, 2) + "\n", { flag: outStat ? "w" : "wx" })
const s = result.summary
console.log(`wrote ${outPath}: ${s.entries} PROPOSED entries (${s.attention} need attention), ${s.conflicts} conflict(s), ${s.unmapped} unmapped, ${s.rejected} rejected. Nothing was verified or written to the ledger.`)
if (args.includes("--fail-on-conflict") && s.conflicts > 0) process.exit(3)
