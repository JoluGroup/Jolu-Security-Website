// Mutation testing of the Release 05 class extension of the publication gate (lib/seo/class-rules.ts, the class tables and the
// manifest-binding code of publication-gate.ts). Same rules as page-gate-mutation.test.mjs, which keeps running the 148
// original service mutants unchanged:
//  - a mutant that does not apply, load or compile is a HARNESS FAILURE, never a kill;
//  - a security mutant is killed only by a "rejects:" case (a page the gate must refuse is let through);
//  - a property mutant (killBy "accepts") makes a good page refused and is counted separately;
//  - an equivalent mutant must survive every case AND execute (tracer), with a written reason; killing one fails the test.
import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { MUTANTS, AUTO, EQUIVALENT, UNIT, GATE, RULES, REQS, CLASSES } from "../helpers/class-mutants.mjs"

const ROOT = path.resolve(import.meta.dirname, "../..")
const C = await import("../helpers/class-world.mjs")
const read = (f) => readFileSync(path.join(ROOT, f), "utf8")
const CHAIN = [CLASSES, REQS, RULES, GATE] // dependency order: each imports only earlier ones
const SPEC = (f) => `@/lib/seo/${path.basename(f, ".ts")}`

let counter = 0
async function load(dir, m, which = GATE) {
  const files = new Map(CHAIN.map((f) => [f, read(f)]))
  for (const [from, to, nth, onFile] of m.edits) {
    const file = onFile ?? m.file ?? GATE
    const src = files.get(file)
    const count = src.split(from).length - 1
    if (nth === undefined) {
      if (count !== 1) throw new Error(`edit does not apply to ${file} (matches ${count}): ${from.slice(0, 70)}`)
      files.set(file, src.replace(from, () => to))
    } else {
      let idx = -1
      for (let k = 0; k <= nth; k++) idx = src.indexOf(from, idx + 1)
      if (idx < 0) throw new Error(`occurrence ${nth} not found in ${file}`)
      files.set(file, src.slice(0, idx) + to + src.slice(idx + from.length))
    }
  }
  const id = counter++
  const urls = new Map()
  for (const f of CHAIN) {
    let src = files.get(f)
    for (const [g, url] of urls) src = src.replaceAll(`"${SPEC(g)}"`, `"${url}"`)
    const out = path.join(dir, `c${id}-${path.basename(f)}`)
    writeFileSync(out, src)
    urls.set(f, pathToFileURL(out).href)
  }
  return import(urls.get(which))
}

const failed = (r) => r.filter((x) => !x.ok)
const rejectKills = (r) => failed(r).filter((x) => x.name.startsWith("rejects:"))

test("class mutation controls: baseline passes; fail-open and broken mutants are detected", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "class-controls-"))
  try {
    const base = await load(dir, { name: "identity", edits: [] })
    assert.deepEqual(failed(C.runClassCases(base)), [], "the unmutated copy must pass every case")
    const open = await load(dir, { name: "class rules never refuse", file: GATE, edits: [["reasons.push(...cls.reasons)", ""]] })
    assert.ok(rejectKills(C.runClassCases(open)).length > 0, "a mutant that ignores the class rules must be killed by a rejection case")
    await assert.rejects(() => load(dir, { name: "syntax", file: GATE, edits: [["const reasons: string[] = []", "const reasons: string[] = [ ]]]{{"]] }))
    await assert.rejects(() => load(dir, { name: "no match", file: GATE, edits: [["this text is not in the gate", "x"]] }), /does not apply/)
  } finally { rmSync(dir, { recursive: true, force: true }) }
})

/** Auto mutants whose removal is provably unobservable (each is traced and carries a reason). */
const AUTO_EQUIVALENT = new Map()

test("every class mutant is killed by a rejection case (or a property mutant by an accepts case)", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "class-mutants-"))
  const all = [...MUTANTS, ...AUTO].filter((m) => !m.equivalent && !AUTO_EQUIVALENT.has(m.name))
  const survivors = [], acceptOnly = [], harness = [], propertyKills = []
  let killed = 0
  try {
    for (const m of all) {
      let mod
      try { mod = await load(dir, m) } catch (e) { harness.push(`${m.name}: ${String(e.message).slice(0, 200)}`); continue }
      const res = C.runClassCases(mod)
      if (m.killBy === "accepts") {
        if (failed(res).some((r) => r.name.startsWith("accepts:"))) propertyKills.push(m.name); else survivors.push(m.name)
      } else if (rejectKills(res).length > 0) killed++
      else if (failed(res).length > 0) acceptOnly.push(m.name)
      else survivors.push(m.name)
    }
  } finally { rmSync(dir, { recursive: true, force: true }) }
  console.log(`class mutation: mutants ${all.length} (hand-written ${all.filter((m) => !m.auto && m.auto !== 0).length}, automatic reason-deletion ${all.filter((m) => m.auto !== undefined).length}), killed by a rejection case ${killed}, property mutants killed by an accepts case ${propertyKills.length}, accept-only kills ${acceptOnly.length}, survivors ${survivors.length}, harness failures ${harness.length}`)
  assert.deepEqual({ harness, survivors, acceptOnly }, { harness: [], survivors: [], acceptOnly: [] }, "harness failures (did not apply, load or compile), surviving mutants (a class safety check has no test) and accept-only kills")
  assert.equal(killed + propertyKills.length, all.length)
})

test("class equivalent mutants execute and survive, each with a written reason", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "class-equiv-"))
  const problems = []
  try {
    for (const m of EQUIVALENT) {
      if (!m.reason || m.reason.length < 30) problems.push(`${m.name}: no reason`)
      const hits = new Set()
      globalThis.__mutHit = (id) => { hits.add(id) }
      let mod
      try { mod = await load(dir, m) } catch (e) { problems.push(`${m.name}: ${String(e.message).slice(0, 160)}`); continue }
      const res = C.runClassCases(mod)
      if (failed(res).length > 0) problems.push(`${m.name}: KILLED by ${failed(res).slice(0, 2).map((r) => r.name).join("; ")} (reclassify)`)
      if (!hits.has(m.trace)) problems.push(`${m.name}: never executed`)
    }
  } finally { delete globalThis.__mutHit; rmSync(dir, { recursive: true, force: true }) }
  console.log(`class mutation: equivalent mutants ${EQUIVALENT.length}, problems ${problems.length}`)
  assert.deepEqual(problems, [])
})

test("pure-helper mutants are killed by a direct check on the mutated module", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "class-unit-"))
  const problems = []
  try {
    const base = await load(dir, { name: "identity", edits: [] }, RULES)
    for (const m of UNIT) {
      if (m.equivalentToBase) continue
      if (m.check(base)) problems.push(`${m.name}: the check fires on the unmutated module`)
      const mod = await load(dir, m, m.module)
      if (!m.check(mod)) problems.push(`${m.name}: SURVIVED the direct check`)
    }
  } finally { rmSync(dir, { recursive: true, force: true }) }
  console.log(`class mutation: unit-checked mutants ${UNIT.filter((m) => !m.equivalentToBase).length}, problems ${problems.length}`)
  assert.deepEqual(problems, [])
})
