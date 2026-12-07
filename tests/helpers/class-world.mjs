// Synthetic "fully approved" worlds for the Release 05 page classes (about, industry, insight, privacy) and the
// case table the extended gate must accept or reject. Mirrors tests/helpers/gate-world.mjs and is shared by the behaviour
// tests, the tamper tests and the class mutation tests. NOTHING here is imported by application code and NOTHING here is
// ever written into the real ledger, manifest or records: every approval, evidence entry and manifest entry is a fixture.
//
// A world is { record, deps } where deps = { ledger, claims, manifest, asOf }. `mod` is the module under test (the real gate
// or a mutated copy); digests and manifest bindings are computed with ITS functions, as a reviewer would, so a mutant that
// weakens a digest is judged on what it lets through.
const W = await import("./gate-world.mjs")
const G = await import("@/lib/seo/publication-gate")
const { ALL_PAGE_RECORDS } = await import("@/lib/seo/page-records")
const { PRIVACY_REQUIRED_INPUTS, REQUIRED_EVIDENCE } = await import("@/lib/seo/publication-requirements")
const { siteConfig } = await import("@/lib/site-config")
const { CLAIMS } = await import("@/lib/claims")

export const { AS_OF, clone, entry } = W
export const rec = (publicPath) => ALL_PAGE_RECORDS.find((r) => r.publicPath === publicPath)

export const PATHS = {
  about: "/about",
  privacy: "/privacy",
  construction: "/industries/construction",
  commercial: "/industries/commercial",
  residential: "/industries/residential",
  hospitality: "/industries/hospitality",
  choose: "/insights/how-to-choose-a-security-company-in-kenya",
  verify: "/insights/how-to-verify-a-security-company-psra-licence",
  guardCost: "/insights/how-much-does-it-cost-to-hire-a-security-guard-in-kenya",
  cctvCost: "/insights/how-much-does-cctv-installation-cost-in-kenya",
}
export const ALL_CLASS_PATHS = Object.values(PATHS)

const SOURCE = { sourceId: "SRC-1", title: "Private Security Regulation Act", authority: "Kenya Law", citation: "Act No. 13 of 2016" }
export const STATUTE_SENTENCE = "The Private Security Regulation Act sets out licensing duties for providers of private security services in Kenya."
const FRAME = "The price of a guard arrangement depends on the number of posts, the hours each post is covered and the supervision a site needs."

const P = {
  visit: "This page explains how enquiries are handled on the website and where visitors can find the right contact for their request.",
  site: "Construction sites change shape as work progresses, so a security plan is reviewed with the site manager whenever access points or working hours move.",
  ask: "Ask how guards are supervised, what the written scope covers, who you call after hours and how changes to the contract are handled.",
}
const SERVICE_PATH = "/services/manned-guarding"

const codeOf = (path) => ({ "/industries/construction": "CON", "/industries/commercial": "COM", "/industries/residential": "RES", "/industries/hospitality": "HOS" })[path] ?? ({ [PATHS.choose]: "HCS", [PATHS.verify]: "VPL", [PATHS.guardCost]: "CGH", [PATHS.cctvCost]: "CCI" })[path]

const section = (id, heading, body, evidenceIds) => ({ id, heading, body, evidenceIds, claims: [] })

const PRIVACY_VALUES = {
  "controller-identity": "Test Controller Limited of 1 Test Road, Testville",
  "odpc-registration": "the controller has not registered with the Commissioner",
  "privacy-contact": "privacy@example.test",
  "mailbox-provider": "enquiries@example.test hosted by Test Mail Provider",
  "mailbox-access-and-retention": "two named staff can read enquiry mail and it is deleted after twelve months",
  "legal-basis": "responding to an enquiry the person has made",
  "abuse-window-values": "a ten minute window per sender",
  "hosting-log-retention": "operational logs are kept for thirty days",
  "processor-regions": "the providers store data in the regions named by their own terms",
  "processor-terms": "processing terms are in place with each provider",
  "marketing-practice": "enquiry details are not used for marketing",
  "data-subject-rights": "people may ask to see, correct or delete their details and may complain to the regulator",
  "effective-date-version": "Version 1.0 effective 2026-11-18",
  "cookies-analytics-state": "the website sets no cookies and runs no analytics",
}
const PRIVACY_PARAS = [
  (v) => `This website is operated by ${v["controller-identity"]}, and the notice below describes how the website handles an enquiry that a visitor sends.`,
  (v) => `The position on registration is that ${v["odpc-registration"]}, and questions about this notice go to ${v["privacy-contact"]} at any time.`,
  (v) => `Enquiries arrive at ${v["mailbox-provider"]}, where ${v["mailbox-access-and-retention"]} under the arrangements the team follows.`,
  (v) => `The legal basis for using the details is ${v["legal-basis"]}, and nothing in the form is used for any other purpose without a fresh request.`,
  (v) => `To prevent abuse the website counts submissions in ${v["abuse-window-values"]}, and the hosting platform keeps logs where ${v["hosting-log-retention"]} for operations.`,
  (v) => `Where the details are processed, ${v["processor-regions"]}, and ${v["processor-terms"]} so that handling stays within what this notice says.`,
  (v) => `On other uses, ${v["marketing-practice"]}, and on visitor rights ${v["data-subject-rights"]} using the contact given above in this notice.`,
  (v) => `This notice is ${v["effective-date-version"]}, and a changed version replaces it only after the same approval steps have been completed again.`,
  (v) => `On cookies and measurement, ${v["cookies-analytics-state"]}, and any change to that position is made only through a new version of this notice.`,
]

/** Builds the approved fixture for a class page. Options tweak the content; the caller then calls finalize(). */
export function classWorld(publicPath, opts = {}, mod = G) {
  const r = clone(rec(publicPath))
  const kind = r.kind
  r.status = "approved"
  const attested = { "COM-05": { primaryPhone: siteConfig.contact.primaryPhone.e164 } }
  const extraIds = [...(opts.extraEvidence ?? [])]
  let sections
  let classData
  if (kind === "about") {
    sections = opts.sections ?? [section("visit", "What this page covers", [P.visit], ["ABT-01"]), section("law", "The statutory framework", [STATUTE_SENTENCE], ["ABT-10"])]
    classData = {
      classification: "company-about",
      sectionSubjects: { visit: "company-profile", law: "statutory-information" },
      facts: [],
      sources: [{ ...SOURCE, evidenceId: "ABT-10", verification: "verified" }],
      statements: [{ statementId: "ST-1", sectionId: "law", statement: STATUTE_SENTENCE, sourceId: "SRC-1", verification: "verified" }],
      links: [SERVICE_PATH],
    }
    attested["ABT-10"] = { sourceId: "SRC-1", citation: SOURCE.citation, authority: SOURCE.authority }
    extraIds.push("ABT-10")
  } else if (kind === "industry") {
    const code = codeOf(publicPath)
    sections = opts.sections ?? [section("overview", "Site security planning", [P.site], [`IND-${code}-01`])]
    classData = { classification: "industry-sector", linkedServices: ["manned-guarding"], facts: [], links: [SERVICE_PATH, "/locations/nairobi"] }
    extraIds.push("SVC-MG-01", "CMP-05")
  } else if (kind === "insight") {
    const code = codeOf(publicPath)
    const statutory = publicPath === PATHS.verify
    if (statutory) {
      sections = opts.sections ?? [section("verify", "Checking a provider's licence", [STATUTE_SENTENCE], [`INS-${code}-10`]), section("ask", "Questions to ask before you sign", [P.ask], [`INS-${code}-01`])]
      classData = { classification: "statutory-insight", sources: [{ ...SOURCE, evidenceId: `INS-${code}-10`, verification: "verified" }], statements: [{ statementId: "ST-1", sectionId: "verify", statement: STATUTE_SENTENCE, sourceId: "SRC-1", verification: "verified" }], links: [SERVICE_PATH] }
      attested[`INS-${code}-10`] = { sourceId: "SRC-1", citation: SOURCE.citation, authority: SOURCE.authority }
      extraIds.push(`INS-${code}-10`)
    } else {
      sections = opts.sections ?? [section("drivers", "What drives the budget", [FRAME], [`INS-${code}-01`]), section("ask", "Questions to ask before you sign", [P.ask], [`INS-${code}-01`])]
      classData = { classification: "statutory-insight", sources: [], statements: [], links: [SERVICE_PATH] }
    }
  } else if (kind === "privacy") {
    const values = { ...PRIVACY_VALUES, ...(opts.values ?? {}) }
    sections = opts.sections ?? [section("notice", "How the website handles an enquiry", PRIVACY_PARAS.map((f) => f(values)), ["PRV-02"])]
    classData = {
      classification: "privacy-notice",
      inputs: PRIVACY_REQUIRED_INPUTS.map((i) => ({ inputId: i.id, value: values[i.id], evidenceId: i.evidenceId })),
      noticeVersion: "1.0",
      effectiveOn: "2026-11-18",
      approverRole: "Director",
    }
    for (const i of PRIVACY_REQUIRED_INPUTS) attested[i.evidenceId] = { value: values[i.id] }
    attested["PRV-01"] = { approverName: "Test Owner, CEO", approverRole: "Director" }
    attested["PRV-02"] = { reference: "TEST-PRV-APR-1", noticeDigest: mod.noticeTextDigest(sections), version: "1.0" }
  }
  r.sections = sections
  r.classData = { ...classData, ...(opts.classData ?? {}) }
  const canonical = [...REQUIRED_EVIDENCE[publicPath]]
  const ids = new Set([...canonical, ...sections.flatMap((s) => s.evidenceIds), ...extraIds])
  const ledger = [...ids].map((id) => entry(id, { attested: attested[id] ?? null, ...(opts.entryOver?.[id] ?? {}) }))
  r.approval = {
    authorization: "owner",
    approvedBy: "Test Owner, CEO",
    approvedOn: "2026-11-19",
    path: publicPath,
    reference: kind === "privacy" ? "TEST-PRV-APR-1" : "TEST-REF-1",
    layoutApproved: true,
    evidenceIds: [...ids],
    editorialReview: { reviewedBy: "Test Editor", reviewedOn: "2026-11-18", reference: "TEST-ED-1", contentDigest: "0".repeat(64) },
    complianceReview: { reviewedBy: "Test Compliance", reviewedOn: "2026-11-18", reference: "TEST-CO-1", contentDigest: "0".repeat(64) },
    claimApprovals: [],
  }
  const base = { publicPath, routeFile: `app/${publicPath.slice(1)}/page.tsx`, title: opts.title ?? "Test class page", description: opts.description ?? "A neutral test description of the page.", ...(opts.indexable !== undefined ? { indexable: opts.indexable } : {}) }
  const w = { record: r, deps: { ledger, claims: W.clone(CLAIMS), manifest: [base], asOf: AS_OF } }
  return finalize(w, mod)
}

/** Recomputes the reviewers' digests and the manifest bindings after a case edited content, so it fails only for its own reason. */
export function finalize(w, mod = G) {
  const base = { ...w.deps.manifest[0] }
  delete base.bindings
  try {
    const d = mod.contentDigest(w.record, base)
    for (const k of ["editorialReview", "complianceReview"]) {
      const rv = w.record.approval?.[k]
      if (rv && typeof rv === "object" && /^[0-9a-f]{64}$/.test(rv.contentDigest ?? "")) rv.contentDigest = d
    }
    const b = mod.computeManifestBindings(w.record, base, w.deps)
    w.deps.manifest[0] = b ? { ...base, bindings: b } : base
  } catch { /* leave as is */ }
  return w
}
/** Refreshes only the manifest bindings (keeps edited reviews as they are). */
export function rebind(w, mod = G) {
  const base = { ...w.deps.manifest[0] }
  delete base.bindings
  const b = mod.computeManifestBindings(w.record, base, w.deps)
  w.deps.manifest[0] = b ? { ...base, bindings: b } : base
  return w
}

export const evalWorld = (w, mod = G) => mod.evaluatePublication(w.record, w.deps)
export const publishes = (w, mod = G) => evalWorld(w, mod).published === true
export const setEntry = (w, id, over) => Object.assign(w.deps.ledger.find((e) => e.id === id), over)
export const attestedOf = (w, id) => w.deps.ledger.find((e) => e.id === id).attested

const cw = (path, opts) => (mod) => classWorld(path, opts, mod)
const mut = (path, fn, opts = {}, how = "finalize") => (mod) => {
  const w = classWorld(path, opts, mod)
  fn(w, mod)
  return how === "finalize" ? finalize(w, mod) : how === "rebind" ? rebind(w, mod) : w
}

// ---------------------------------------------------------------------------------------------------- case table
/** Worlds that MUST publish. [name, builder(mod)] */
export const GOOD = [
  ["about page with a verified statutory section", cw(PATHS.about)],
  ...["construction", "commercial", "residential", "hospitality"].map((k) => [`industry ${k}`, cw(PATHS[k])]),
  ["insight on statutory licence verification", cw(PATHS.verify)],
  ["insight with educational cost-driver content (guard cost)", cw(PATHS.guardCost)],
  ["insight with educational cost-driver content (CCTV cost)", cw(PATHS.cctvCost)],
  ["insight how to choose", cw(PATHS.choose)],
  ["privacy notice with every input resolved and approved", cw(PATHS.privacy)],
  ["indexable false is a valid, noindex publication", cw(PATHS.about, { indexable: false })],
  ["industry with a sector-experience fact bound to evidence", (mod) => classWorld(PATHS.construction, {
    sections: [section("overview", "Site security planning", [P.site, "Our team has protected construction sites of several kinds and reviews each plan with the site manager before work begins."], ["IND-CON-01"])],
    classData: { facts: [{ factId: "F1", category: "sector-experience", sectionId: "overview", statement: "Our team has protected construction sites of several kinds", evidenceIds: ["IND-CON-01"] }] },
  }, mod)],
  ["about page with a staffed-office fact bound to the office record", (mod) => {
    const w = classWorld(PATHS.about, {
      sections: [section("visit", "What this page covers", [P.visit, "Our Nairobi office takes enquiries from the team and passes each one to the right person for a reply."], ["ABT-01"]), section("law", "The statutory framework", [STATUTE_SENTENCE], ["ABT-10"])],
      classData: { facts: [{ factId: "F1", category: "staffed-office", sectionId: "visit", statement: "Our Nairobi office takes enquiries from the team", evidenceIds: ["OFF-NBO-01"] }] },
      extraEvidence: ["OFF-NBO-01"],
    }, mod)
    return w
  }],
]

/** Worlds that MUST NOT publish. [name, builder(mod), expectedReasonRegex?] */
export const BAD = [
  // ---- generic requirements still apply to every class
  ["unpublished status", mut(PATHS.about, (w) => { w.record.status = "unpublished" }), /status is not "approved"/],
  ["no approval record", mut(PATHS.about, (w) => { w.record.approval = null }), /no approval record|approval/],
  ["not in the manifest", mut(PATHS.about, (w) => { w.deps.manifest = [] }, {}, "none"), /not in the publication manifest/],
  ["kind outside the known classes", mut(PATHS.about, (w) => { w.record.kind = "press" }), /kind is not a known page kind/],
  ["path of another class", mut(PATHS.about, (w) => { w.record.publicPath = "/privacy"; w.record.approval.path = "/privacy" }), /path|slug|plannedPath/],
  ["unplanned industry slug", mut(PATHS.construction, (w) => { w.record.slug = "retail"; w.record.publicPath = "/industries/retail"; w.record.plannedPath = "/industries/retail/"; w.record.approval.path = w.record.publicPath; w.deps.manifest[0].publicPath = w.record.publicPath; w.deps.manifest[0].routeFile = "app/industries/retail/page.tsx" }), /planned|canonical/],
  ["educational industry is planned only", mut(PATHS.construction, (w) => { w.record.slug = "educational"; w.record.publicPath = "/industries/educational"; w.record.plannedPath = "/industries/educational/"; w.record.approval.path = w.record.publicPath; w.deps.manifest[0].publicPath = w.record.publicPath; w.deps.manifest[0].routeFile = "app/industries/educational/page.tsx" }), /planned|canonical/],
  ["unknown insight slug", mut(PATHS.choose, (w) => { w.record.slug = "security-procurement"; w.record.publicPath = "/insights/security-procurement"; w.record.plannedPath = "/insights/security-procurement/"; w.record.approval.path = w.record.publicPath; w.deps.manifest[0].publicPath = w.record.publicPath; w.deps.manifest[0].routeFile = "app/insights/security-procurement/page.tsx" }), /planned|canonical/],
  ["slug differs from path", mut(PATHS.construction, (w) => { w.record.slug = "commercial" }), /slug does not match/],
  ["route file of another page", mut(PATHS.construction, (w) => { w.deps.manifest[0].routeFile = "app/industries/commercial/page.tsx" }, {}, "rebind"), /route file/],
  ["route file outside the route folders", mut(PATHS.about, (w) => { w.deps.manifest[0].routeFile = "app/[slug]/page.tsx" }, {}, "rebind"), /route file/],
  ["class data missing", mut(PATHS.about, (w) => { w.record.classData = null }), /class data/],
  ["class data of another class", mut(PATHS.about, (w) => { w.record.classData = { classification: "privacy-notice" } }), /class data/],
  ["evidence missing from the ledger", mut(PATHS.construction, (w) => { w.deps.ledger = w.deps.ledger.filter((e) => e.id !== "IND-CON-01") }), /IND-CON-01 is not in the ledger/],
  ["evidence expired", mut(PATHS.about, (w) => setEntry(w, "ABT-01", { expiresOn: "2026-11-18" })), /expired/],
  ["evidence revoked", mut(PATHS.about, (w) => setEntry(w, "ABT-02", { revokedOn: "2026-11-18" })), /revoked/],
  ["evidence not verified", mut(PATHS.about, (w) => setEntry(w, "ABT-01", { status: "PROVISIONAL" })), /PROVISIONAL/],
  ["industry evidence of another sector", mut(PATHS.construction, (w) => { w.deps.ledger.push(entry("IND-HOS-01")); w.record.sections[0].evidenceIds = ["IND-HOS-01"]; w.record.approval.evidenceIds.push("IND-HOS-01") }), /scoped to industry:hospitality/],
  ["insight evidence of another article", mut(PATHS.choose, (w) => { w.deps.ledger.push(entry("INS-VPL-01")); w.record.sections[0].evidenceIds = ["INS-VPL-01"]; w.record.approval.evidenceIds.push("INS-VPL-01") }), /scoped to insight:/],
  ["office evidence on an about page without a fact", mut(PATHS.about, (w) => { w.deps.ledger.push(entry("OFF-NBO-01")); w.record.sections[0].evidenceIds = ["OFF-NBO-01"]; w.record.approval.evidenceIds.push("OFF-NBO-01") }), /scoped to office:nairobi/],
  ["approval omits class evidence", mut(PATHS.about, (w) => { w.record.approval.evidenceIds = w.record.approval.evidenceIds.filter((x) => x !== "ABT-02") }), /approval does not reference evidence ABT-02/],
  ["primary phone not attested", mut(PATHS.about, (w) => setEntry(w, "COM-05", { attested: { primaryPhone: "+254700000099" } })), /COM-05/],
  ["section without evidence", mut(PATHS.about, (w) => { w.record.sections[0].evidenceIds = [] }), /cites no evidence/],
  ["pricing claim in an industry page", mut(PATHS.construction, (w) => { w.record.sections[0].body = ["Guarding rates start from KES 25,000 per guard each month for a standard construction site in the region."] }), /claim-sensitive/],
  ["numeric price in an insight", mut(PATHS.guardCost, (w) => { w.record.sections[0].body = ["Guards cost twenty five thousand a month for homes, offices and estates across the region we serve."] }), /claim-sensitive/],
  ["binding rate in an insight", mut(PATHS.cctvCost, (w) => { w.record.sections[0].body = ["Our CCTV packages are 45,000 shillings including installation and a basic recorder for small shops and offices."] }), /claim-sensitive/],
  ["discount in an insight", mut(PATHS.guardCost, (w) => { w.record.sections[0].body = ["Clients receive a discount on the monthly invoice when they sign for a full year of cover at a single site."] }), /claim-sensitive/],
  ["cheapest provider claim in an insight", mut(PATHS.choose, (w) => { w.record.sections[0].body = ["Every buyer should know that the cheapest provider in the region is the one that will answer your first call quickly."] }), /claim-sensitive/],
  ["guarantee in an industry page", mut(PATHS.construction, (w) => { w.record.sections[0].body = ["Every construction site plan comes with a guarantee that the agreed posts will be covered for the whole contract term."] }), /claim-sensitive/],
  ["compliance review missing (about)", mut(PATHS.about, (w) => { w.record.approval.complianceReview = null }), /compliance review/],
  ["compliance review missing (industry)", mut(PATHS.construction, (w) => { w.record.approval.complianceReview = null }), /compliance review/],
  ["compliance review missing (insight)", mut(PATHS.verify, (w) => { w.record.approval.complianceReview = null }), /compliance review/],
  ["compliance reviewer is the editorial reviewer", mut(PATHS.about, (w) => { w.record.approval.complianceReview.reviewedBy = w.record.approval.editorialReview.reviewedBy }), /different person/],
  // ---- about
  ["about: section not classified", mut(PATHS.about, (w) => { delete w.record.classData.sectionSubjects.visit }), /not classified/],
  ["about: legal entity stated without a fact", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "The website is run by Test Holdings Limited under its registered company name for all enquiries that arrive."] }), /company fact \(legal-entity\)/],
  ["about: PSRA licence number stated without a fact", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "The team holds PSRA licence number 123456 for the services that are described on the other pages of the site."] }), /company fact \(regulatory-status\)/],
  ["about: client relationship stated without a fact", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "Our clients include several estates and offices that have worked with the team on their site plans this year."] }), /company fact \(client-relationship\)/],
  ["about: guard count stated without a fact", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "The team deploys 250 guards across the sites that it looks after for the people who send an enquiry."] }), /company fact \(headcount\)/],
  ["about: years in operation stated without a claim", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "The team has been operating for over 10 years and answers every enquiry that comes in through the form."] }), /claim-sensitive/],
  ["about: staffed office stated without a fact", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "Our Nakuru office is staffed during the week and takes every enquiry that comes in from the area around it."] }), /company fact \(staffed-office\)/],
  ["about: nationwide coverage stated without a claim", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "The team serves sites nationwide and passes each enquiry to the person who looks after that part of the country."] }), /claim-sensitive/],
  ["about: statutory section speaks about the company", mut(PATHS.about, (w) => { w.record.sections[1].body = ["Our team follows the Private Security Regulation Act and its licensing duties for providers of private security services."]; w.record.classData.statements[0].statement = w.record.sections[1].body[0] }), /statutory information but speaks about the company/],
  ["about: law stated inside a company section", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "The Private Security Regulation Act sets out licensing duties for providers of private security services in Kenya."] }), /law or regulation inside company text/],
  ["about: statutory statement unverified", mut(PATHS.about, (w) => { w.record.classData.statements[0].verification = "unverified" }), /unverified/],
  ["about: statutory source unverified", mut(PATHS.about, (w) => { w.record.classData.sources[0].verification = "unverified" }), /unverified/],
  ["about: statutory sentence not bound to a statement", mut(PATHS.about, (w) => { w.record.classData.statements = [] }), /no verified statement bound/],
  ["about: source authority not authoritative", mut(PATHS.about, (w) => { w.record.classData.sources[0].authority = "A Blog"; setEntry(w, "ABT-10", { attested: { sourceId: "SRC-1", citation: SOURCE.citation, authority: "A Blog" } }) }), /authoritative statutory source/],
  ["about: source does not match its evidence", mut(PATHS.about, (w) => { setEntry(w, "ABT-10", { attested: { sourceId: "SRC-1", citation: "Act No. 99 of 2020", authority: SOURCE.authority } }) }), /does not match the values attested/],
  ["about: fact without evidence", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "Our Nairobi office takes enquiries from the team and passes each one to the right person for a reply."]; w.record.classData.facts = [{ factId: "F1", category: "staffed-office", sectionId: "visit", statement: "Our Nairobi office takes enquiries from the team", evidenceIds: [] }] }), /malformed or cites no evidence/],
  ["about: legal-entity fact without COM-01", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "The website is run by Test Holdings Limited under its registered company name for all enquiries that arrive."]; w.record.classData.facts = [{ factId: "F1", category: "legal-entity", sectionId: "visit", statement: "The website is run by Test Holdings Limited under its registered company name", evidenceIds: ["ABT-01"] }] }), /must cite COM-01/],
  ["about: regulatory-status fact without licence evidence", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "The team holds PSRA licence number 123456 for the services that are described on the other pages of the site."]; w.record.classData.facts = [{ factId: "F1", category: "regulatory-status", sectionId: "visit", statement: "The team holds PSRA licence number 123456", evidenceIds: ["ABT-01"] }] }), /licence evidence/],
  ["about: fact statement not in its section", mut(PATHS.about, (w) => { w.record.classData.facts = [{ factId: "F1", category: "staffed-office", sectionId: "visit", statement: "This sentence is not in the text", evidenceIds: ["OFF-NBO-01"] }]; w.deps.ledger.push(entry("OFF-NBO-01")); w.record.approval.evidenceIds.push("OFF-NBO-01") }), /does not appear in section/],
  ["about: fact category not allowed for the class", mut(PATHS.about, (w) => { w.record.classData.facts = [{ factId: "F1", category: "sector-experience", sectionId: "visit", statement: P.visit, evidenceIds: ["ABT-01"] }] }), /category this page class may not state/],
  ["about: link to an unknown page", mut(PATHS.about, (w) => { w.record.classData.links = ["/services/unknown"] }), /not a planned page/],
  ["about: link to itself", mut(PATHS.about, (w) => { w.record.classData.links = ["/about"] }), /link to itself/],
  ["about: URL in the text", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "Visitors can read more about the arrangements at https://example.test/more before they send an enquiry to the team."] }), /URL or an internal path/],
  ["about: internal path in the text", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "Visitors can read about the services at /services/manned-guarding before they send an enquiry to the team."] }), /URL or an internal path/],
  // ---- industry
  ["industry: invented sector experience", mut(PATHS.construction, (w) => { w.record.sections[0].body = [P.site, "The team has years of experience in construction security and understands the unique challenges of the sector."] }), /company fact \(sector-experience\)/],
  ["industry: invented client history", mut(PATHS.hospitality, (w) => { w.record.sections[0].body = ["Our hotel clients trust the team after several seasons of work, and we have worked with lodges across the region."] }, {}, "finalize"), /company fact \(client-relationship\)/],
  ["industry: sector-experience fact without evidence ids", mut(PATHS.construction, (w) => { w.record.sections[0].body = [P.site, "Our team has protected construction sites of several kinds and reviews each plan with the site manager before work begins."]; w.record.classData.facts = [{ factId: "F1", category: "sector-experience", sectionId: "overview", statement: "Our team has protected construction sites of several kinds", evidenceIds: [] }] }), /malformed or cites no evidence/],
  ["industry: linked service without its evidence", mut(PATHS.construction, (w) => { w.deps.ledger = w.deps.ledger.filter((e) => e.id !== "SVC-MG-01") }), /SVC-MG-01 is not in the ledger/],
  ["industry: linked service legal confirmation missing", mut(PATHS.construction, (w) => { w.deps.ledger = w.deps.ledger.filter((e) => e.id !== "CMP-05") }), /CMP-05 is not in the ledger/],
  ["industry: approval omits the linked service evidence", mut(PATHS.construction, (w) => { w.record.approval.evidenceIds = w.record.approval.evidenceIds.filter((x) => x !== "SVC-MG-01") }), /approval does not reference evidence SVC-MG-01/],
  ["industry: linked service is unknown", mut(PATHS.construction, (w) => { w.record.classData.linkedServices = ["bogus"] }), /not a planned service/],
  ["industry: linked service listed twice", mut(PATHS.construction, (w) => { w.record.classData.linkedServices = ["manned-guarding", "manned-guarding"] }), /listed twice/],
  ["industry: linked services malformed", mut(PATHS.construction, (w) => { w.record.classData.linkedServices = "manned-guarding" }), /malformed/],
  ["industry: link to a migori page", mut(PATHS.construction, (w) => { w.record.classData.links = ["/locations/migori"] }), /not a planned page/],
  ["industry: duplicate link", mut(PATHS.construction, (w) => { w.record.classData.links = [SERVICE_PATH, SERVICE_PATH] }), /duplicate link/],
  // ---- insight
  ["insight: unverified source keeps the page draft", mut(PATHS.verify, (w) => { w.record.classData.sources[0].verification = "unverified" }), /unverified/],
  ["insight: unverified statement keeps the page draft", mut(PATHS.verify, (w) => { w.record.classData.statements[0].verification = "unverified" }), /unverified/],
  ["insight: statement of law with no statement bound", mut(PATHS.verify, (w) => { w.record.classData.statements = [] }), /no verified statement bound/],
  ["insight: statement cites an unknown source", mut(PATHS.verify, (w) => { w.record.classData.statements[0].sourceId = "SRC-9" }), /unknown source/],
  ["insight: statement not in its section", mut(PATHS.verify, (w) => { w.record.classData.statements[0].statement = "A sentence that the section does not contain." }), /does not appear in section/],
  ["insight: source evidence missing from the ledger", mut(PATHS.verify, (w) => { w.deps.ledger = w.deps.ledger.filter((e) => e.id !== "INS-VPL-10") }), /INS-VPL-10 is not in the ledger/],
  ["insight: source evidence reserved page-level id", mut(PATHS.verify, (w) => { w.record.classData.sources[0].evidenceId = "INS-VPL-02" }), /reserved for page-level evidence/],
  ["insight: source evidence of another class", mut(PATHS.verify, (w) => { w.record.classData.sources[0].evidenceId = "ABT-10" }), /not a source entry for this class/],
  ["insight: source citation differs from the evidence", mut(PATHS.verify, (w) => { w.record.classData.sources[0].citation = "Act No. 1 of 1999" }), /does not match the values attested/],
  ["insight: source authority not authoritative", mut(PATHS.verify, (w) => { w.record.classData.sources[0].authority = "An Anonymous Forum"; setEntry(w, "INS-VPL-10", { attested: { sourceId: "SRC-1", citation: SOURCE.citation, authority: "An Anonymous Forum" } }) }), /authoritative statutory source/],
  ["insight: duplicate source id", mut(PATHS.verify, (w) => { w.record.classData.sources.push({ ...w.record.classData.sources[0] }) }), /duplicate source id/],
  ["insight: claim about the company", mut(PATHS.choose, (w) => { w.record.sections[1].body = ["We hold a PSRA licence and our team can show it to any buyer who asks to see it during a first meeting."] }), /speaks about the company/],
  ["insight: first person wording", mut(PATHS.guardCost, (w) => { w.record.sections[1].body = ["We think every buyer should compare the written scope from each provider before they decide which one to ask next."] }), /speaks about the company/],
  ["insight: URL in the text", mut(PATHS.choose, (w) => { w.record.sections[1].body = ["Buyers can compare providers using the listings at https://example.test/providers before they ask for a written scope."] }), /URL or an internal path/],
  ["insight: adjectival licence claim is still a claim", mut(PATHS.verify, (w) => { w.record.sections[1].body = ["A licensed provider should still explain how guards are supervised and who they call after hours at every site."] }), /claim-sensitive/],
  // ---- privacy
  ...PRIVACY_REQUIRED_INPUTS_FOR_CASES().map((i) => [`privacy: input ${i.id} unresolved`, mut(PATHS.privacy, (w) => { w.record.classData.inputs = w.record.classData.inputs.filter((x) => x.inputId !== i.id) }), /unresolved/]),
  ...PRIVACY_REQUIRED_INPUTS_FOR_CASES().map((i) => [`privacy: input ${i.id} evidence missing`, mut(PATHS.privacy, (w) => { w.deps.ledger = w.deps.ledger.filter((e) => e.id !== i.evidenceId) }), new RegExp(`${i.evidenceId} is not in the ledger`)]),
  ["privacy: input value differs from its evidence", mut(PATHS.privacy, (w) => { setEntry(w, "PRV-13", { attested: { value: "someone-else@example.test" } }) }), /does not match the value attested by PRV-13/],
  ["privacy: input value not used in the text", mut(PATHS.privacy, (w) => { w.record.classData.inputs[2].value = "a mailbox the text never mentions"; setEntry(w, "PRV-13", { attested: { value: "a mailbox the text never mentions" } }) }), /does not appear in the notice text/],
  ["privacy: input has the wrong evidence id", mut(PATHS.privacy, (w) => { w.record.classData.inputs[0].evidenceId = "PRV-12" }), /wrong evidence entry/],
  ["privacy: duplicated input", mut(PATHS.privacy, (w) => { w.record.classData.inputs.push({ ...w.record.classData.inputs[0] }) }), /duplicated/],
  ["privacy: unknown extra input", mut(PATHS.privacy, (w) => { w.record.classData.inputs.push({ inputId: "extra", value: "x", evidenceId: "PRV-99" }) }), /unknown privacy input/],
  ...["[[VERIFY: legal name]]", "TODO confirm retention", "TBD", "{{controller}}", "[insert company name]", "lorem ipsum dolor", "pending confirmation", "XXX", "<placeholder>", "[VERIFY"].map((m, i) => [`privacy: placeholder marker ${i + 1} in the text`, mut(PATHS.privacy, (w) => { w.record.sections[0].body.push(`Further detail about how long the details are kept will follow here ${m} once it is known to the team.`) }), /placeholder marker/]),
  ["privacy: placeholder marker in the manifest description", mut(PATHS.privacy, () => {}, { description: "Notice text [[VERIFY: summary]] for the website enquiry form." }), /placeholder marker/],
  ["privacy: placeholder marker in an input value", mut(PATHS.privacy, (w) => { w.record.classData.inputs[0].value = "[[VERIFY: controller]]" }), /no resolved value/],
  ["privacy: no approver evidence", mut(PATHS.privacy, (w) => { w.deps.ledger = w.deps.ledger.filter((e) => e.id !== "PRV-01") }), /PRV-01/],
  ["privacy: approver not the attested person", mut(PATHS.privacy, (w) => { w.record.approval.approvedBy = "Someone Else" }), /not by the authorised approver/],
  ["privacy: approver role not authorised", mut(PATHS.privacy, (w) => { setEntry(w, "PRV-01", { attested: { approverName: "Test Owner, CEO", approverRole: "Intern" } }); w.record.classData.approverRole = "Intern" }), /not an authorised role/],
  ["privacy: recorded approver role differs", mut(PATHS.privacy, (w) => { w.record.classData.approverRole = "Legal counsel" }), /approver role differs/],
  ["privacy: approver attests nothing", mut(PATHS.privacy, (w) => { setEntry(w, "PRV-01", { attested: null }) }), /no named authorised approver/],
  ["privacy: approval record missing", mut(PATHS.privacy, (w) => { w.deps.ledger = w.deps.ledger.filter((e) => e.id !== "PRV-02") }), /PRV-02/],
  ["privacy: approved text differs from the page text", mut(PATHS.privacy, (w) => { w.record.sections[0].body[0] += " An extra sentence was added after the approval was recorded." }), /approved notice text differs/],
  ["privacy: approved digest differs", mut(PATHS.privacy, (w) => { setEntry(w, "PRV-02", { attested: { reference: "TEST-PRV-APR-1", noticeDigest: "a".repeat(64), version: "1.0" } }) }), /approved notice text differs/],
  ["privacy: approval reference not the recorded one", mut(PATHS.privacy, (w) => { w.record.approval.reference = "TEST-PRV-APR-2" }), /reference is not the one recorded/],
  ["privacy: approval reference missing", mut(PATHS.privacy, (w) => { w.record.approval.reference = "" }), /reference/],
  ["privacy: version differs from the approved version", mut(PATHS.privacy, (w) => { w.record.classData.noticeVersion = "2.0" }), /version differs/],
  ["privacy: no version", mut(PATHS.privacy, (w) => { w.record.classData.noticeVersion = ""; setEntry(w, "PRV-02", { attested: { reference: "TEST-PRV-APR-1", noticeDigest: attestedOf(w, "PRV-02").noticeDigest, version: "" } }) }), /version/],
  ["privacy: effective date in the future", mut(PATHS.privacy, (w) => { w.record.classData.effectiveOn = "2026-11-25" }), /not yet effective/],
  ["privacy: effective date not a real date", mut(PATHS.privacy, (w) => { w.record.classData.effectiveOn = "2026-02-30" }), /effective date/],
  ["privacy: version input does not state the version", mut(PATHS.privacy, (w) => { w.record.classData.noticeVersion = "3.0"; setEntry(w, "PRV-02", { attested: { reference: "TEST-PRV-APR-1", noticeDigest: attestedOf(w, "PRV-02").noticeDigest, version: "3.0" } }) }), /does not state this version/],
  ["privacy: compliance (legal) review missing", mut(PATHS.privacy, (w) => { w.record.approval.complianceReview = null }), /compliance review/],
  ["privacy: layout not approved", mut(PATHS.privacy, (w) => { w.record.approval.layoutApproved = false }), /layout/],
  ["privacy: pricing wording in the notice", mut(PATHS.privacy, (w) => { w.record.sections[0].body.push("The enquiry form is free of charge and every request receives a written reply from the team within a day.") }), /claim-sensitive/],
  ["privacy: adjectival licence claim in the notice", mut(PATHS.privacy, (w) => { w.record.sections[0].body.push("The team is licensed to handle these details and that arrangement is described again further down this notice.") }), /claim-sensitive/],
  // ---- manifest bindings (tamper)
  ...["about", "construction", "verify", "privacy"].flatMap((k) => [
    [`manifest binding missing (${k})`, mut(PATHS[k], (w) => { delete w.deps.manifest[0].bindings }, {}, "none"), /no bindings/],
    [`manifest content binding changed (${k})`, mut(PATHS[k], (w) => { w.deps.manifest[0].bindings.content = "1".repeat(64) }, {}, "none"), /page content differs/],
    [`manifest approval binding changed (${k})`, mut(PATHS[k], (w) => { w.deps.manifest[0].bindings.approval = "2".repeat(64) }, {}, "none"), /approval record differs/],
    [`manifest evidence binding changed (${k})`, mut(PATHS[k], (w) => { w.deps.manifest[0].bindings.evidence = "3".repeat(64) }, {}, "none"), /evidence ledger differs/],
    [`manifest as-of floor after the decision date (${k})`, mut(PATHS[k], (w) => { w.deps.manifest[0].bindings.asOfNotBefore = "2026-11-20" }, {}, "none"), /earlier than the date/],
    [`manifest bindings malformed (${k})`, mut(PATHS[k], (w) => { w.deps.manifest[0].bindings = { content: "x" } }, {}, "none"), /bindings are malformed/],
    [`record changed after approval (${k})`, mut(PATHS[k], (w) => { w.record.sections[0].heading += " again" }, {}, "none"), /different content|page content differs/],
    [`approval changed after approval (${k})`, mut(PATHS[k], (w) => { w.record.approval.approvedBy = "Another Person" }, {}, "none"), /approval record differs|approved|authorised/],
    [`approval reference changed after approval (${k})`, mut(PATHS[k], (w) => { w.record.approval.reference = "OTHER-REF" }, {}, "none"), /approval record differs|reference/],
    [`ledger entry changed after approval (${k})`, mut(PATHS[k], (w) => { const id = REQUIRED_EVIDENCE[PATHS[k]].find((x) => /^(ABT|IND|INS|PRV)-\d*[A-Z]*-?\d{2}$/.test(x) && x !== "COM-05"); setEntry(w, id, { document: "a-different-independent-document" }) }, {}, "none"), /evidence ledger differs/],
    [`review digest changed (${k})`, mut(PATHS[k], (w) => { w.record.approval.editorialReview.contentDigest = "f".repeat(64) }, {}, "none"), /different content/],
    [`manifest title changed after approval (${k})`, mut(PATHS[k], (w) => { w.deps.manifest[0].title = "A different title" }, {}, "none"), /different content|page content differs/],
    [`manifest indexable flag flipped after approval (${k})`, mut(PATHS[k], (w) => { w.deps.manifest[0].indexable = false }, {}, "none"), /different content|page content differs/],
    [`manifest path swapped to another page (${k})`, mut(PATHS[k], (w) => { w.deps.manifest[0].publicPath = k === "about" ? "/privacy" : "/about"; w.deps.manifest[0].routeFile = k === "about" ? "app/privacy/page.tsx" : "app/about/page.tsx" }, {}, "none"), /not in the publication manifest/],
  ]),
  ["manifest indexable flag malformed", mut(PATHS.about, (w) => { w.deps.manifest[0].indexable = "no" }, {}, "rebind"), /indexable flag is malformed/],
]

function PRIVACY_REQUIRED_INPUTS_FOR_CASES() { return PRIVACY_REQUIRED_INPUTS }

// ---- locations (Release 05 makes them route-capable; the Migori rule lives in lib/seo/class-rules.ts)
const MIGORI_PARA = "The Rongo office takes enquiries from people across Migori County and passes each one to the right person for a reply."
const locw = (base, opts, fix = (w) => w) => (mod) => { W.setDigestFn(mod.contentDigest); const w = W.world(base, opts); fix(w); return W.redigest(w) }
const locSections = (id, text, ev) => [{ id, heading: "Where enquiries go", body: [text, "A written scope sheet lists the posts, the shift pattern and the exclusions agreed with the operations team before any guard starts work."], evidenceIds: [ev], claims: [] }]
GOOD.push(["rongo page may address Migori County where its verified coverage lists it", locw(W.RONGO, { sections: locSections("where", MIGORI_PARA, "OFF-RON-01"), coverage: { serviceIds: [], areas: ["Migori County"], evidenceIds: ["OFF-RON-10"] } })])
GOOD.push(["location page with no Migori wording", locw(W.NAIROBI, {})])
BAD.push(
  ["location: rongo mentions Migori County without verified coverage", locw(W.RONGO, { sections: locSections("where", MIGORI_PARA, "OFF-RON-01") }), /not in the verified coverage areas/],
  ["location: rongo mentions Migori with unrelated coverage areas", locw(W.RONGO, { sections: locSections("where", MIGORI_PARA, "OFF-RON-01"), coverage: { serviceIds: [], areas: ["Rongo Town"], evidenceIds: ["OFF-RON-10"] } }), /not in the verified coverage areas/],
  ["location: nairobi page mentions Migori", locw(W.NAIROBI, { sections: locSections("where", MIGORI_PARA.replace("Rongo", "Nairobi"), "OFF-NBO-01"), coverage: { serviceIds: [], areas: ["Migori County"], evidenceIds: ["OFF-NBO-10"] } }), /only the Rongo page may mention Migori/],
  ["location: nakuru page mentions Migori", locw(W.NAKURU, { sections: locSections("where", MIGORI_PARA.replace("Rongo", "Nakuru"), "OFF-NAK-01") }), /only the Rongo page may mention Migori/],
  ["location: rongo Migori mention in lowercase", locw(W.RONGO, { sections: locSections("where", MIGORI_PARA.replace("Migori", "migori"), "OFF-RON-01") }), /not in the verified coverage areas/],
  ["location: nairobi manifest title names Migori", locw(W.NAIROBI, {}, (w) => { w.deps.manifest[0] = { ...w.deps.manifest[0], title: "Security in Migori County" } }), /only the Rongo page may mention Migori/],
  ["location: nakuru manifest description names Migori", locw(W.NAKURU, {}, (w) => { w.deps.manifest[0] = { ...w.deps.manifest[0], description: "We also cover Migori County." } }), /only the Rongo page may mention Migori/],
  ["location: nairobi verified coverage areas name Migori", locw(W.NAIROBI, { coverage: { serviceIds: [], areas: ["Testville Central", "Migori County"], evidenceIds: ["OFF-NBO-10"] } }), /only the Rongo page may mention Migori/],
  ["location: rongo manifest title names Migori without verified coverage", locw(W.RONGO, { coverage: { serviceIds: [], areas: ["Rongo Town"], evidenceIds: ["OFF-RON-10"] } }, (w) => { w.deps.manifest[0] = { ...w.deps.manifest[0], title: "Security in Rongo and Migori County" } }), /not in the verified coverage areas/],
)

// ---- Migori exclusivity on EVERY surface and EVERY class (independent review F1, completeness extension): section ids, headings and body,
// manifest title and description, location NAP fields (LocalBusiness JSON-LD name, street address, locality), class data strings, services.
const MIGORI_SENTENCE = " It also takes enquiries from people across Migori County and passes each one on."
const svcw = (opts, fix = (w) => w) => (mod) => { W.setDigestFn(mod.contentDigest); const w = W.world(W.SERVICE, opts); fix(w); return W.redigest(w) }
const svcSections = (text) => ({ sections: [{ id: "scope", heading: "Scope of the service", body: [text, "A written scope sheet lists the posts, the shift pattern and the exclusions agreed with the operations team before any guard starts work."], evidenceIds: ["SVC-MG-01"], claims: [] }] })
GOOD.push(
  ["service page with no Migori wording", svcw(svcSections("The service is described in a written scope sheet that lists each post, the hours it is covered and the supervision it receives."))],
  ["rongo NAP attested by the office record may name Migori (coverage rule does not apply to the attested NAP)", locw(W.RONGO, { nap: { locality: "Migori" } })],
)
const ONLY_RONGO = /only the Rongo page may mention Migori/
for (const k of ["about", "construction", "verify", "privacy"]) {
  BAD.push(
    [`${k}: manifest title names Migori`, mut(PATHS[k], () => {}, { title: "Security guidance for Migori County" }), ONLY_RONGO],
    [`${k}: manifest description names Migori`, mut(PATHS[k], () => {}, { description: "A neutral description that also names Migori County." }), ONLY_RONGO],
  )
}
for (const k of ["about", "construction", "verify"]) {
  BAD.push([`${k}: section text names Migori`, mut(PATHS[k], (w) => { w.record.sections[0].body[0] += MIGORI_SENTENCE.replace(" It also takes", " The page also covers").replace(" and passes each one on", "") }), ONLY_RONGO])
}
BAD.push(
  ["construction: section heading names Migori", mut(PATHS.construction, (w) => { w.record.sections[0].heading = "Site security planning in Migori" }), ONLY_RONGO],
  ["construction: section id names Migori", mut(PATHS.construction, (w) => { w.record.sections[0].id = "migori-planning" }), ONLY_RONGO],
  ["about: a statutory source title names Migori", mut(PATHS.about, (w) => { w.record.classData.sources[0].title = "Migori County notice" }), ONLY_RONGO],
  ["insight: a statutory source title names Migori", mut(PATHS.verify, (w) => { w.record.classData.sources[0].title = "Migori County notice" }), ONLY_RONGO],
  ["location: nairobi NAP display name names Migori", locw(W.NAIROBI, { nap: { displayName: "Migori Test Office" } }), ONLY_RONGO],
  ["location: nairobi NAP street address names Migori", locw(W.NAIROBI, { nap: { streetAddress: "1 Migori Road" } }), ONLY_RONGO],
  ["location: nakuru NAP locality names Migori", locw(W.NAKURU, { nap: { locality: "Migori" } }), ONLY_RONGO],
  ["location: nairobi section heading names Migori", locw(W.NAIROBI, { sections: [{ id: "where", heading: "Enquiries from Migori", body: ["The Nairobi office takes enquiries from the team and passes each one to the right person for a reply.", "A written scope sheet lists the posts, the shift pattern and the exclusions agreed with the operations team before any guard starts work."], evidenceIds: ["OFF-NBO-01"], claims: [] }] }), ONLY_RONGO],
  ["service: section text names Migori", svcw(svcSections("The service is described in a written scope sheet and covers clients in Migori County with the supervision each post receives.")), ONLY_RONGO],
  ["service: manifest title names Migori", svcw({}, (w) => { w.deps.manifest[0].title = "Guarding in Migori County" }), ONLY_RONGO],
  ["service: manifest description names Migori", svcw({}, (w) => { w.deps.manifest[0].description = "A neutral description that names Migori County." }), ONLY_RONGO],
)

// ---- every canonical evidence id of every class page is load-bearing
for (const path of ALL_CLASS_PATHS) {
  for (const id of REQUIRED_EVIDENCE[path]) {
    BAD.push([`${path}: canonical evidence ${id} missing from the ledger`, mut(path, (w) => { w.deps.ledger = w.deps.ledger.filter((e) => e.id !== id) }), new RegExp(`${id}`)])
    BAD.push([`${path}: approval omits canonical evidence ${id}`, mut(path, (w) => { w.record.approval.evidenceIds = w.record.approval.evidenceIds.filter((x) => x !== id) }), new RegExp(`approval does not reference evidence ${id}`)])
  }
}
// ---- the class data is part of what was approved
for (const [k, edit] of [
  ["about", (w) => { w.record.classData.links = [] }],
  ["construction", (w) => { w.record.classData.linkedServices = [] }],
  ["verify", (w) => { w.record.classData.statements[0].sourceId = "SRC-2" }],
  ["privacy", (w) => { w.record.classData.noticeVersion = "1.0 " }],
]) BAD.push([`class data changed after approval (${k})`, mut(PATHS[k], edit, {}, "none"), /different content|page content differs|unknown source|version/])
BAD.push(
  ["manifest bindings partially malformed (approval digest invalid)", mut(PATHS.about, (w) => { w.deps.manifest[0].bindings.approval = "nope" }, {}, "none"), /bindings are malformed/],
  ["manifest bindings partially malformed (evidence digest invalid)", mut(PATHS.about, (w) => { w.deps.manifest[0].bindings.evidence = "nope" }, {}, "none"), /bindings are malformed/],
  ["manifest bindings partially malformed (content digest invalid)", mut(PATHS.about, (w) => { w.deps.manifest[0].bindings.content = "nope" }, {}, "none"), /bindings are malformed/],
  ["manifest bindings as-of date invalid", mut(PATHS.about, (w) => { w.deps.manifest[0].bindings.asOfNotBefore = "2026-02-30" }, {}, "none"), /bindings are malformed/],
  ["manifest bindings is not an object", mut(PATHS.about, (w) => { w.deps.manifest[0].bindings = "bound" }, {}, "none"), /bindings are malformed/],
  ["industry: fact cites another sector's evidence", mut(PATHS.construction, (w) => { w.record.sections[0].body = [P.site, "Our team has protected construction sites of several kinds and reviews each plan with the site manager before work begins."]; w.record.classData.facts = [{ factId: "F1", category: "sector-experience", sectionId: "overview", statement: "Our team has protected construction sites of several kinds", evidenceIds: ["IND-HOS-01"] }]; w.deps.ledger.push(entry("IND-HOS-01")); w.record.approval.evidenceIds.push("IND-HOS-01") }), /out of scope/],
  ["industry: section cites an evidence id of the linked service that was not required", mut(PATHS.construction, (w) => { w.deps.ledger.push(entry("SVC-MG-02")); w.record.sections[0].evidenceIds = ["IND-CON-01", "SVC-MG-02"]; w.record.approval.evidenceIds.push("SVC-MG-02") }), /scoped to service:manned-guarding, not to this page/],
  ["industry: linked services evidence of a service that is not linked", mut(PATHS.construction, (w) => { w.deps.ledger.push(entry("SVC-CC-01")); w.record.sections[0].evidenceIds = ["IND-CON-01", "SVC-CC-01"]; w.record.approval.evidenceIds.push("SVC-CC-01") }), /scoped to service:cctv-installation/],
  ["about: compliance wording in a company section is still a claim", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "Our compliance team reviews every request that arrives through the form before it is passed to the right person."] }), /claim-sensitive/],
  ["about: statutory section with an adjectival licence claim", mut(PATHS.about, (w) => { w.record.sections[1].body = ["A licensed provider is subject to the Private Security Regulation Act and its licensing duties for private security services."]; w.record.classData.statements[0].statement = w.record.sections[1].body[0] }), /claim-sensitive/],
  ["about: office fact cites another office than the one it states", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "Our Nairobi office takes enquiries from the team and passes each one to the right person for a reply."]; w.record.classData.facts = [{ factId: "F1", category: "staffed-office", sectionId: "visit", statement: "Our Nairobi office takes enquiries from the team", evidenceIds: ["COM-05"] }] }), /staffed-office fact must cite an office record/],
  ["about: headcount fact cites out-of-scope evidence", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "The team deploys 250 guards across the sites that it looks after for the people who send an enquiry."]; w.record.classData.facts = [{ factId: "F1", category: "headcount", sectionId: "visit", statement: "The team deploys 250 guards", evidenceIds: ["SVC-MG-01"] }]; w.deps.ledger.push(entry("SVC-MG-01")); w.record.approval.evidenceIds.push("SVC-MG-01") }), /out of scope/],
  ["about: duplicate fact id", mut(PATHS.about, (w) => { w.record.sections[0].body = [P.visit, "Our Nairobi office takes enquiries from the team and passes each one to the right person for a reply."]; const f = { factId: "F1", category: "staffed-office", sectionId: "visit", statement: "Our Nairobi office takes enquiries from the team", evidenceIds: ["OFF-NBO-01"] }; w.record.classData.facts = [f, { ...f }]; w.deps.ledger.push(entry("OFF-NBO-01")); w.record.approval.evidenceIds.push("OFF-NBO-01") }), /duplicate fact id/],
  ["about: facts malformed", mut(PATHS.about, (w) => { w.record.classData.facts = "none" }), /facts are malformed/],
  ["about: sources malformed", mut(PATHS.about, (w) => { w.record.classData.sources = null }), /sources or statements are malformed/],
  ["about: a source is malformed", mut(PATHS.about, (w) => { w.record.classData.sources = [{ sourceId: "SRC-1" }] }), /source is malformed/],
  ["about: a statement is malformed", mut(PATHS.about, (w) => { w.record.classData.statements = [{ statementId: "ST-1" }] }), /statement is malformed/],
  ["about: duplicate statement id", mut(PATHS.about, (w) => { w.record.classData.statements.push({ ...w.record.classData.statements[0] }) }), /duplicate statement id/],
  ["about: source evidence id of another class", mut(PATHS.about, (w) => { w.record.classData.sources[0].evidenceId = "IND-CON-10" }), /not a source entry/],
  ["about: links malformed", mut(PATHS.about, (w) => { w.record.classData.links = "none" }), /links are malformed/],
  ["insight: links to the privacy notice allowed only as a planned page (unknown link refused)", mut(PATHS.choose, (w) => { w.record.classData.links = ["/press"] }), /not a planned page/],
  ["insight: source with a non-text title", mut(PATHS.verify, (w) => { w.record.classData.sources[0].title = "Act\u200b" }), /source SRC-1 title/],
  ["insight: statement with hidden characters", mut(PATHS.verify, (w) => { w.record.classData.statements[0].statement += "\u200b" }), /statement ST-1/],
  ["insight: sources malformed", mut(PATHS.verify, (w) => { w.record.classData.sources = {} }), /sources or statements are malformed/],
  ["insight: company claim hidden in a long sentence", mut(PATHS.choose, (w) => { w.record.sections[1].body = ["Buyers should compare providers on supervision and written scope, and our PSRA registration is listed for any buyer who asks."] }), /speaks about the company|claim-sensitive/],
  ["insight: cost statement with a number word", mut(PATHS.guardCost, (w) => { w.record.sections[0].body = [FRAME + " Most posts cost under ten thousand a month in total."] }), /claim-sensitive/],
  ["privacy: placeholder ]] marker", mut(PATHS.privacy, (w) => { w.record.sections[0].body.push("Further detail about the arrangements will be added here ]] once it is known to the whole team at the company.") }), /placeholder marker/],
  ["privacy: placeholder FIXME marker", mut(PATHS.privacy, (w) => { w.record.sections[0].body.push("Further detail about the arrangements will be added here FIXME once it is known to the whole team at the company.") }), /placeholder marker/],
  ["privacy: placeholder underscores", mut(PATHS.privacy, (w) => { w.record.sections[0].body.push("The retention period for enquiry mail is ____ and the sentence will be completed once it is known to the team.") }), /placeholder marker/],
  ["privacy: placeholder to be confirmed", mut(PATHS.privacy, (w) => { w.record.sections[0].body.push("The retention period for enquiry mail is [to be confirmed] and the sentence will be completed once it is known.") }), /placeholder marker/],
  ["privacy: placeholder verify colon", mut(PATHS.privacy, (w) => { w.record.sections[0].body.push("The retention period for enquiry mail needs verify: legal wording and the sentence will be completed once it is known.") }), /placeholder marker/],
  ["privacy: placeholder awaiting legal", mut(PATHS.privacy, (w) => { w.record.sections[0].body.push("The retention period for enquiry mail is awaiting legal sign off and the sentence will be completed once it is known.") }), /placeholder marker/],
  ["privacy: placeholder marker in the manifest title", mut(PATHS.privacy, () => {}, { title: "Notice TODO title" }), /placeholder marker/],
  ["privacy: placeholder marker in a heading", mut(PATHS.privacy, (w) => { w.record.sections[0].heading = "How the website handles TBD enquiries" }), /placeholder marker/],
  ["privacy: sections missing", mut(PATHS.privacy, (w) => { w.record.sections = [] }), /no content sections/],
  ["privacy: class data inputs missing", mut(PATHS.privacy, (w) => { delete w.record.classData.inputs }), /privacy inputs are missing/],
  ["privacy: input value hidden characters", mut(PATHS.privacy, (w) => { w.record.classData.inputs[3].value += "\u200b" }), /no resolved value/],
  ["privacy: effective date and version input missing the date", mut(PATHS.privacy, (w) => { w.record.classData.effectiveOn = "2026-11-17"; }), /does not state this version and date/],
)

// ---- Release 05 mutation-driven additions: each closes a gap that a mutant of the class rules exposed
const REG_SENTENCE = "The website is run by Test Holdings Limited for every enquiry received through the form."
const aboutFact = (statement, over = {}) => ({ factId: "F1", category: "legal-entity", sectionId: "visit", statement, evidenceIds: ["COM-01"], ...over })
const withReg = (statement, extra = {}) => ({
  sections: [section("visit", "What this page covers", [P.visit, REG_SENTENCE], ["ABT-01"]), section("law", "The statutory framework", [STATUTE_SENTENCE], ["ABT-10"])],
  classData: { facts: [aboutFact(statement)], ...extra },
  extraEvidence: ["COM-01"],
})
GOOD.push(
  ["about: a fact that covers the whole company sentence", (mod) => classWorld(PATHS.about, withReg(REG_SENTENCE), mod)],
  ["about: a company fact whose sentence also uses statutory wording", (mod) => classWorld(PATHS.about, {
    sections: [section("visit", "What this page covers", [P.visit, "The website is run by Test Holdings Limited, whose KRA PIN is shown to anyone who asks for it."], ["ABT-01"]), section("law", "The statutory framework", [STATUTE_SENTENCE], ["ABT-10"])],
    classData: { facts: [aboutFact("The website is run by Test Holdings Limited, whose KRA PIN is shown to anyone who asks for it.")] },
    extraEvidence: ["COM-01"],
  }, mod)],
  ["insight: a statement covers the second sentence of a paragraph", (mod) => classWorld(PATHS.verify, {
    sections: [section("verify", "Checking a provider's licence", ["Buyers can begin here. " + STATUTE_SENTENCE], ["INS-VPL-10"]), section("ask", "Questions to ask before you sign", [P.ask], ["INS-VPL-01"])],
  }, mod)],
)
BAD.push(
  ["insight: a licence sentence outside any statement", mut(PATHS.verify, (w) => { w.record.sections[1].body = [P.ask, "A provider's licence is shown to a buyer on request."] }), /no verified statement bound/],
  ["insight: a regulation sentence outside any statement", mut(PATHS.verify, (w) => { w.record.sections[1].body = [P.ask, "Regulations apply to every provider of security services in the country."] }), /no verified statement bound/],
  ["insight: a registration sentence outside any statement", mut(PATHS.verify, (w) => { w.record.sections[1].body = [P.ask, "A buyer can ask which registration a provider holds before the contract starts."] }), /no verified statement bound/],
  ["about: a fact of another category cannot cover a company sentence", mut(PATHS.about, (w) => { w.record.classData.facts[0].category = "headcount"; w.record.classData.facts[0].evidenceIds = ["COM-05"] }, withReg(REG_SENTENCE)), /company fact \(legal-entity\)/],
  ["about: a fact must cover the whole span (statement ends early)", mut(PATHS.about, () => {}, withReg("The website is run by Test Holdings")), /company fact \(legal-entity\)/],
  ["about: a fact must cover the whole span (statement starts late)", mut(PATHS.about, () => {}, withReg("ited for every enquiry received through the form.")), /company fact \(legal-entity\)/],
  ["about: a fact of another section does not cover this section", mut(PATHS.about, (w) => {
    w.record.sections.splice(1, 0, section("visit2", "A second part", [REG_SENTENCE], ["ABT-01"]))
    w.record.classData.sectionSubjects.visit2 = "company-profile"
    w.record.classData.facts[0].sectionId = "visit2"
  }, withReg(REG_SENTENCE)), /company fact \(legal-entity\)/],
  ["about: source attests another authority", mut(PATHS.about, (w) => setEntry(w, "ABT-10", { attested: { sourceId: "SRC-1", citation: SOURCE.citation, authority: "Parliament of Kenya" } })), /does not match the values attested/],
  ["about: source attests another source id", mut(PATHS.about, (w) => setEntry(w, "ABT-10", { attested: { sourceId: "SRC-2", citation: SOURCE.citation, authority: SOURCE.authority } })), /does not match the values attested/],
  ["about: source evidence entry is provisional (only the source cites it)", mut(PATHS.about, (w) => { w.record.sections[1].evidenceIds = ["ABT-01"]; setEntry(w, "ABT-10", { status: "PROVISIONAL" }) }), /ABT-10.*PROVISIONAL|PROVISIONAL/],
  ["insight: source evidence entry is provisional (only the source cites it)", mut(PATHS.verify, (w) => { w.record.sections[0].evidenceIds = ["INS-VPL-01"]; setEntry(w, "INS-VPL-10", { status: "PROVISIONAL" }) }), /PROVISIONAL/],
  ["insight: source cites another article's source evidence", mut(PATHS.choose, (w) => {
    w.record.classData.sources = [{ ...SOURCE, evidenceId: "INS-VPL-10", verification: "verified" }]
    w.deps.ledger.push(entry("INS-VPL-10", { attested: { sourceId: "SRC-1", citation: SOURCE.citation, authority: SOURCE.authority } }))
    w.record.approval.evidenceIds.push("INS-VPL-10")
  }), /scoped to insight:/],
  ["about: fact evidence is provisional (only the fact cites it)", mut(PATHS.about, (w) => setEntry(w, "COM-01", { status: "PROVISIONAL" }), withReg(REG_SENTENCE)), /COM-01.*PROVISIONAL|PROVISIONAL/],
  ["about: fact evidence is expired (only the fact cites it)", mut(PATHS.about, (w) => setEntry(w, "COM-01", { expiresOn: "2026-11-18" }), withReg(REG_SENTENCE)), /expired/],
  ["about: source evidence missing from the approval (only the source cites it)", mut(PATHS.about, (w) => { w.record.sections[1].evidenceIds = ["ABT-01"]; w.record.approval.evidenceIds = w.record.approval.evidenceIds.filter((x) => x !== "ABT-10") }), /approval does not reference evidence ABT-10/],
  ["about: fact evidence missing from the approval", mut(PATHS.about, (w) => { w.record.approval.evidenceIds = w.record.approval.evidenceIds.filter((x) => x !== "COM-01") }, withReg(REG_SENTENCE)), /approval does not reference evidence COM-01/],
  ["about: section classification object missing", mut(PATHS.about, (w) => { w.record.classData.sectionSubjects = null }), /not classified/],
  ["industry: sector evidence neither cited nor in the ledger", mut(PATHS.construction, (w) => {
    w.deps.ledger = w.deps.ledger.filter((e) => e.id !== "IND-CON-01")
    w.record.approval.evidenceIds = w.record.approval.evidenceIds.filter((x) => x !== "IND-CON-01")
    w.record.sections[0].evidenceIds = [REQUIRED_EVIDENCE[PATHS.construction][0]]
  }), /IND-CON-01/],
  ["privacy: approval reference missing on both sides", mut(PATHS.privacy, (w) => { delete w.record.approval.reference; delete attestedOf(w, "PRV-02").reference }), /approval reference is not the one recorded by PRV-02/],
  ["privacy: effective date one day after the as-of date", mut(PATHS.privacy, () => {}, { values: { "effective-date-version": "Version 1.0 effective 2026-11-20" }, classData: { effectiveOn: "2026-11-20" } }), /not yet effective/],
  ["privacy: a heading changed after the text was approved", mut(PATHS.privacy, (w) => { w.record.sections[0].heading = "How the website handles an enquiry today" }, {}, "rebind"), /approved notice text differs/],
  ["privacy: a paragraph changed after the text was approved", mut(PATHS.privacy, (w) => { w.record.sections[0].body[0] += " Further text." }, {}, "rebind"), /approved notice text differs/],
  ["service: licence wording is still a claim (topic words are neutral only in class pages)", (mod) => {
    W.setDigestFn(mod.contentDigest)
    const w = W.world()
    w.record.sections[0].body[1] = "Our PSRA licence is displayed at every site for visitors to read."
    return W.redigest(w)
  }, /claim-sensitive/],
)

/** Runs every case against `mod`. Returns [{ name, ok, reasons? }]: accepts cases are ok when published, rejects cases when refused (and the reason matches). */
export function runClassCases(mod = G) {
  W.setDigestFn(mod.contentDigest)
  const out = []
  for (const [name, build] of GOOD) {
    let ok = false
    let reasons = []
    try { const w = build(mod); const d = evalWorld(w, mod); ok = d.published === true; reasons = d.reasons } catch (e) { reasons = [String(e)] }
    out.push({ name: `accepts: ${name}`, ok, reasons })
  }
  for (const [name, build, re] of BAD) {
    let ok = false
    let reasons = []
    try { const w = build(mod); const d = evalWorld(w, mod); ok = d.published === false; reasons = d.reasons; if (ok && re && !d.reasons.some((x) => re.test(x))) ok = null } catch (e) { ok = false; reasons = [`BUILDER THREW: ${String(e)}`] } // a case that cannot be built is a harness failure, never a pass
    out.push({ name: `rejects: ${name}`, ok: ok === true, reasonMismatch: ok === null, reasons })
  }
  return out
}
