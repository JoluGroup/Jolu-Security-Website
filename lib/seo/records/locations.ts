// DRAFT content for the three location pages (Release 05, lane LOC). SERVER-ONLY and NOT WIRED INTO ANY RECORD: the real
// records in lib/seo/page-records.ts stay unpublished placeholders with no sections. Nothing here is approved, rendered,
// linked, listed, indexed or put in structured data. Publishing a location is a reviewed change (docs/seo/locations-r05.md):
// management supplies the evidence, a reviewer copies a draft into the record, and the gate, approval and manifest all agree.
//
// What the prose is: general educational context about the kind of site a buyer in that place is likely to protect, and
// the questions worth asking any provider. It states NO fact about JOLU SECURITY: no office, branch, staffed presence, coverage,
// response capability, response time, licence, client, headcount, year of operation, price or guarantee. Everything
// company-specific is a typed evidence requirement (LOCATION_EVIDENCE below) and appears on the page only through the
// gate-verified NAP and verified coverage, never through these paragraphs. It also states no statistics, rankings or
// crime figures. Plain ASCII only (lib/seo/text-policy.ts). The word "showroom" is deliberately absent from prose: it is an
// office designation that only evidence OFF-NAK-11 can unlock, through the NAP designation field.
//
// Rongo and Migori County: the page is /locations/rongo only. Migori County is named in prose only inside the section whose
// evidence includes OFF-RON-10 (the verified areas), and never in the metadata, a link or a route. There is no /locations/migori.
import { deepFreeze } from "@/lib/seo/freeze"
import type { ContentSection, LocationSlug } from "@/lib/seo/page-models"
import { LOCATION_IDENTITY } from "@/lib/seo/publication-requirements"

export type LocationEvidenceKind = "office-name" | "office-address" | "office-phone" | "services-from-office" | "coverage-areas" | "designation-showroom" | "primary-phone"
/** What management must supply. The id is a ledger entry; the page cannot publish, show NAP or show coverage without it. */
export type LocationEvidenceRequirement = { id: string; kind: LocationEvidenceKind; required: boolean; supplies: string; gates: string }

export type LocationDraft = {
  slug: LocationSlug
  /** The single buyer intent this page answers. No two pages share one. */
  intent: string
  /** Manifest title segment (the root template adds the brand) and meta description. Scanned for claims like page text. */
  metaTitle: string
  metaDescription: string
  h1Topic: string
  sections: readonly ContentSection[]
  evidence: readonly LocationEvidenceRequirement[]
}

const sec = (id: string, heading: string, evidenceIds: readonly string[], body: readonly string[]): ContentSection => ({ id, heading, body, evidenceIds, claims: [] })

/** The typed evidence a location page needs, from the canonical identity table (publication-requirements.ts). */
function evidenceFor(slug: LocationSlug): LocationEvidenceRequirement[] {
  const id = LOCATION_IDENTITY[slug]
  const list: LocationEvidenceRequirement[] = [
    { id: id.nameEvidence, kind: "office-name", required: true, supplies: "The office exists under this name, with its branch designation (displayName and branchDesignation attested).", gates: "The page, its NAP and its LocalBusiness structured data." },
    { id: id.addressEvidence, kind: "office-address", required: true, supplies: "Street address and locality (streetAddress and locality attested).", gates: "The address shown on the page and in LocalBusiness data." },
    { id: id.phoneEvidence, kind: "office-phone", required: true, supplies: "The office telephone in E.164 form (telephone attested).", gates: "The telephone in LocalBusiness data." },
    { id: id.servicesEvidence, kind: "services-from-office", required: true, supplies: "Which services are provided from this office. No page prose may name a service as available here without it.", gates: "Any service coverage listed on the record." },
    { id: id.areasEvidence, kind: "coverage-areas", required: true, supplies: "The areas the office actually serves. Only these area names may appear as 'areas served'.", gates: "The areas-served list and any statement of coverage." },
    { id: "COM-05", kind: "primary-phone", required: true, supplies: "The primary phone shown by the contact call to action (primaryPhone attested).", gates: "The call to action." },
  ]
  if (slug === "nakuru") list.push({ id: "OFF-NAK-11", kind: "designation-showroom", required: false, supplies: "Whether the Nakuru office is a regional office with a public display area. Needed only if the NAP designation 'Regional Office & Showroom' is used.", gates: "That designation. Without it the page uses a plain designation and says nothing about a showroom." })
  if (slug === "rongo") list[4] = { ...list[4], supplies: "The areas the Migori office actually serves. Kuria and other parts of Migori County may be shown as served ONLY if this entry attests them; they are a coverage input, never a route or an office." }
  return list
}

const NAIROBI: LocationDraft = {
  slug: "nairobi",
  intent: "Commercial, corporate and residential estate buyers in the capital who are comparing security providers.",
  metaTitle: "Security for Nairobi Offices, Business Parks and Estates",
  metaDescription: "How Nairobi offices, business parks and residential estates can plan guarding and monitoring, what to ask providers, and how to request a site assessment from JOLU SECURITY.",
  h1Topic: "Security in Nairobi",
  evidence: evidenceFor("nairobi"),
  sections: [
    sec("answer", "Choosing security for a Nairobi office, business park or estate", ["OFF-NBO-01"], [
      "Buyers in Nairobi usually compare providers on how well an arrangement fits a multi-tenant tower, a business park or a managed residential estate, so the sensible first step is a written site assessment that describes your entrances, your tenants and your visitors before any proposal is drawn up.",
      "This page is written for facilities managers, property agents, estate committees and company administrators who must shortlist providers for a site in the capital, and it explains what a good assessment covers rather than promising any outcome.",
    ]),
    sec("commercial", "Offices and business parks", ["OFF-NBO-01"], [
      "A commercial building in a dense city centre has a different security shape from a campus on the edge of town. Tall buildings concentrate many tenants behind one lobby, so reception procedures, lift access and after-hours entry matter as much as the number of people standing at the gate.",
      "Business parks add shared roads, several parking areas and tenants whose working hours differ. A useful assessment maps which areas are public, which are tenant-only and who is responsible for each boundary, because gaps usually appear where one party's responsibility ends and another begins.",
      "Basement parking, service entrances and loading bays deserve their own line in any plan. Deliveries and contractors arrive all day, so the plan should say how they are logged, who escorts them and how a vehicle is checked on the way in and out.",
    ]),
    sec("estates", "Residential estates and apartment blocks", ["OFF-NBO-01"], [
      "Gated estates and apartment blocks have to balance convenience for residents against control over who comes in. Residents want visitors and delivery riders to be waved through quickly, while the committee wants every entry recorded and every unfamiliar face questioned.",
      "A written visitor procedure settles this in advance. It should say what a guard asks, which resident confirms a visitor, how house helps and tradespeople are entered in the visitor book and what happens when a resident is unreachable, so that guards are not left to improvise at the gate.",
      "Perimeter walls, electric fencing and lighting are physical measures, but they only work when someone watches them. Ask how patrols are scheduled around the estate edge and how a fault in lighting or fencing is reported and repaired.",
    ]),
    sec("monitoring", "Guards, cameras and a control point", ["OFF-NBO-01"], [
      "Many Nairobi sites combine guards on post with cameras. Cameras help only if someone is looking at the footage or if it is stored so that an incident can be reviewed later, so a plan should name who views the live pictures and who can export a recording.",
      "Camera placement should follow the routes people actually use: gates, lobbies, lift lobbies, stairwells and parking. Ask for a simple plan that marks each camera position and what it is meant to see, instead of accepting a count of cameras alone.",
    ]),
    sec("shortlist", "What to ask before you shortlist a provider", ["OFF-NBO-01"], [
      "Ask each provider to describe, in writing, how guards are supervised, how a shift handover is recorded and who you call when a post is not staffed. Ask how guards are screened before they start and how complaints about a guard are handled, and ask to see the document that sets out these arrangements.",
      "Ask which services are actually delivered from the Nairobi office and which are arranged elsewhere. A provider that answers this plainly and in writing is easier to hold to account than one that answers in general terms.",
      "Compare proposals line by line against your own assessment notes. A proposal that does not mention your parking, your loading bay or your after-hours access probably was not written for your site.",
    ]),
    sec("request", "How to request a site assessment in Nairobi", ["OFF-NBO-01"], [
      "Use the enquiry form on this site or call the number shown on this page, and describe the building or estate, the entrances, the hours you need covered and whether you already have guards or cameras on site.",
      "A good assessment is based on a visit to the site itself, and it should lead to a written proposal that you can compare with other providers. Nothing should be signed until you have read that proposal in full.",
    ]),
    sec("faq-tenants", "Can a single tenant arrange security inside a multi-tenant building?", ["OFF-NBO-01"], [
      "Usually the building manager controls the lobby, lifts and common areas, so a tenant should agree its plan with the manager first. A tenant can often arrange its own reception procedures or cameras within its leased space, provided the lease and the management rules allow it.",
    ]),
    sec("faq-estate", "Who should decide the visitor rules for an estate?", ["OFF-NBO-01"], [
      "The residents' committee or management company normally owns the rules, and the provider applies them. Putting the rules in writing, and reviewing them after any incident, keeps guards and residents working to the same procedure.",
    ]),
    sec("faq-start", "What should I have ready before I make an enquiry?", ["OFF-NBO-01"], [
      "A short description of the site, the number of entrances, the hours you need covered, any existing guards or cameras and the decision maker's contact details are enough. Photographs or a rough sketch of the layout help the assessment begin sooner.",
    ]),
  ],
}

const NAKURU: LocationDraft = {
  slug: "nakuru",
  intent: "Rift Valley farm, estate, commercial and institutional buyers around Nakuru, including visitors who want to know whether they can call at the office.",
  metaTitle: "Security for Nakuru Farms, Estates and Institutions",
  metaDescription: "Planning security for farms, estates, shops and institutions in and around Nakuru: long boundaries, remote gates, night cover and how to request a site assessment from JOLU SECURITY.",
  h1Topic: "Security in Nakuru",
  evidence: evidenceFor("nakuru"),
  sections: [
    sec("answer", "Security planning for Nakuru farms, estates and institutions", ["OFF-NAK-01"], [
      "Nakuru is a regional town surrounded by farmland in the Rift Valley, so a buyer here is often protecting a large boundary, a remote gate or a compound that is empty at night, not a single building in a busy street. A site assessment that walks the whole boundary is the practical first step.",
      "This page is for farm managers, estate owners, shop and warehouse operators and administrators of schools, clinics and churches who are choosing a provider in or around Nakuru, and it describes what to plan and what to ask.",
    ]),
    sec("farms", "Farms, estates and agricultural sites", ["OFF-NAK-01"], [
      "Farms and estates tend to have long fences, several gates and buildings spread over distance. Stores for produce, fuel, tools and equipment attract the most attention, so a plan should list each store and say who holds the keys and when it is checked.",
      "Seasonal work changes who is on site. At planting and harvest, casual workers and transporters come and go, so the plan should say how workers are logged at the gate, which vehicles may enter and how loads leaving the farm are recorded.",
      "Remote sites often have patchy mobile coverage, so ask how a guard raises an alarm when a phone has no signal, and how supervisors confirm that patrols took place.",
    ]),
    sec("commercial", "Shops, warehouses and town-centre premises", ["OFF-NAK-01"], [
      "In town, the main concerns are usually opening and closing routines, stock handling and the hours when a building is empty. Guards at a shopfront need clear instructions about who may enter after hours and what to do when an alarm sounds.",
      "Warehouses and yards add vehicle movement. A gate log that records the vehicle, the driver and the load, and a rule that no vehicle leaves without a matching document, closes many gaps without extra equipment.",
    ]),
    sec("institutions", "Schools, clinics and other institutions", ["OFF-NAK-01"], [
      "Institutions have to welcome the public while protecting people and property. A school compound, for example, needs controlled entry during the day, a night watch plan for dormitories and stores, and a clear rule on who may be on site during holidays.",
      "Ask how guards are briefed on the institution's own rules, because a guard who treats a parent, a patient or a worshipper like an intruder harms the institution as much as one who lets a stranger walk in.",
    ]),
    sec("visit", "Can I visit a provider's office in Nakuru?", ["OFF-NAK-01"], [
      "Before you travel to any security provider's office, phone ahead, confirm the street address, ask whether someone will be there to receive you and ask what you can see or discuss on a visit. This page shows only the address and telephone details that have been verified for the Nakuru office.",
      "If you cannot visit, a site visit by the provider at your premises serves the same purpose, because the assessment is about your boundary and your risks and not about the provider's own building.",
    ]),
    sec("shortlist", "Questions to put to a provider before you decide", ["OFF-NAK-01"], [
      "Ask who supervises guards at night, how often a supervisor visits a remote post and how a guard is relieved if they fall ill. Ask what the provider does if a guard fails to report in, and who you call at that hour.",
      "Ask which services are provided from the Nakuru office and which depend on a team travelling from elsewhere. Distance to a farm gate changes how a plan works, so a provider should be able to describe it plainly in writing.",
    ]),
    sec("request", "How to request a site assessment in Nakuru", ["OFF-NAK-01"], [
      "Send an enquiry through the form on this site or call the number shown on this page. Describe the property, the length of the boundary, the number of gates, the hours you need covered and any current guards, fencing or cameras.",
      "The assessment is carried out on your property, so be ready to walk the boundary with whoever visits. Ask for the written proposal to be sent to you so that you can compare it with others before you decide.",
    ]),
    sec("faq-night", "Is a night guard enough for a large farm?", ["OFF-NAK-01"], [
      "It depends on the boundary, the layout and what is stored on site. One guard cannot watch a long fence line, so a plan may combine fixed posts, patrol routes, lighting and a way to call for help, and the assessment should say which combination suits the property.",
    ]),
    sec("faq-fence", "Does a farm need an electric fence?", ["OFF-NAK-01"], [
      "Not always. A fence deters and delays, but it needs maintenance, signage and someone responding when it is disturbed. A plan should weigh it against guards, lighting and cameras for your particular boundary.",
    ]),
  ],
}

const RONGO: LocationDraft = {
  slug: "rongo",
  intent: "Home, institution and construction-site buyers in Rongo and the surrounding Kuria and Migori area, where homesteads are dispersed and sites can be far from the town.",
  metaTitle: "Security for Rongo Homes, Schools and Building Sites",
  metaDescription: "Security planning for homes, schools, churches and building sites in Rongo: dispersed compounds, night cover, materials on site and how to request a site assessment from JOLU SECURITY.",
  h1Topic: "Security in Rongo",
  evidence: evidenceFor("rongo"),
  sections: [
    sec("answer", "Security planning for homes, institutions and building sites in Rongo", ["OFF-RON-01"], [
      "Rongo is a town in south-western Kenya with farmland, trading centres and growing construction around it, so security needs here often concern a homestead set back from the road, a school compound or a building site that is unattended at night. Start with a site assessment that looks at access, lighting and who is on the property at different hours.",
      "This page is for homeowners, landlords, school and church administrators, clinic managers and contractors who are choosing security arrangements in and around Rongo, and it explains what to plan and what to ask.",
    ]),
    sec("homes", "Homes and rental properties", ["OFF-RON-01"], [
      "Many homes in the area sit inside a fenced compound with a single gate and little street lighting. The simplest gains are usually basic: a sound gate and lock, light at the entrance and the sides of the house, and a clear routine for who has keys.",
      "Families who travel often leave a compound in the care of a caretaker. A written arrangement that says who checks the property, how often and whom they call if something is wrong avoids confusion.",
      "Landlords with several rental units should think about shared gates, tenant visitors and how a lost key or a change of tenant is handled.",
    ]),
    sec("institutions", "Schools, churches and clinics", ["OFF-RON-01"], [
      "Institutions are open to the public during the day and empty at night. A plan should cover entry control while people are present, a night watch for classrooms, offices and stores, and rules for events when many visitors arrive at once.",
      "Ask how a guard is briefed on the institution's routines, who they report to and what they do when a stranger asks to enter after hours.",
    ]),
    sec("construction", "Construction sites", ["OFF-RON-01"], [
      "Building sites hold cement, steel, fittings and tools that are costly to replace, and they change shape as work moves from foundations to roofing. The security plan should be reviewed whenever the layout or working hours change.",
      "A materials register at the gate, a rule that nothing leaves without a signed slip and a clear line between workers and visitors do more to reduce losses than guards alone. Ask the contractor and the provider who is responsible for each of these.",
    ]),
    sec("area", "Kuria, Migori and neighbouring areas", ["OFF-RON-01", "OFF-RON-10"], [
      "Rongo lies in Migori County, and buyers further out, for example towards Kuria and the Tanzania border, often ask whether a provider can cover a site in their own area. The answer that matters is the written list of areas that the provider has verified for the Rongo office.",
      "If your property is not named in that list, ask the provider in writing whether it can be served, from where, and what that changes about supervision. Do not assume that a town page covers every neighbouring area.",
    ]),
    sec("request", "How to request a site assessment in Rongo", ["OFF-RON-01"], [
      "Use the enquiry form on this site or call the number shown on this page, and describe the property, how people reach it, the hours you want covered and what protection you already have.",
      "Because roads and distances vary, say how to find the site and who will meet the assessor there. Ask for a written proposal that you can read at your own pace and compare with others.",
    ]),
    sec("faq-caretaker", "Is a caretaker enough while the family is away?", ["OFF-RON-01"], [
      "A caretaker helps, but a single person cannot watch a compound at all hours. Lighting, a secure gate and a plan for who is contacted when something happens make a caretaker's work easier and safer.",
    ]),
    sec("faq-signal", "What if there is no mobile signal at my site?", ["OFF-RON-01"], [
      "Say so during the enquiry. A plan can then use agreed check-in times, a neighbouring contact or a different way to raise an alarm, and the assessor can test the signal on the day of the visit.",
    ]),
  ],
}

export const LOCATION_DRAFTS: Readonly<Record<LocationSlug, LocationDraft>> = deepFreeze({ nairobi: NAIROBI, nakuru: NAKURU, rongo: RONGO } as const)

export const LOCATION_DRAFT_LIST: readonly LocationDraft[] = deepFreeze([NAIROBI, NAKURU, RONGO])
