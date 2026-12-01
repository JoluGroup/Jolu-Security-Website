// Industry page records (/industries/<slug>) for the four planned sectors. UNPUBLISHED DRAFTS. Server-only data: never import
// from a client component. "educational" and "retail" are PLANNED ONLY (KW-281..283 and KW-284..286): they have no record, no
// route and cannot be published (lib/seo/page-classes.ts PLANNED_ONLY_PATHS); do not add them here.
//
// What a draft states: general educational guidance for a buyer in that sector (the kinds of risk that shape a security plan,
// which of the seven services typically apply, what to ask and how an assessment runs). What it never states: sector
// experience, client history, case studies, statistics, licence or registration status, availability, coverage, prices,
// guarantees. Those are typed evidence requirements in INDUSTRY_EVIDENCE_REQUIREMENTS and can enter a page only as a fact bound
// to verified evidence. No approval, no manifest entry, no ledger entry, no URL in text.
//
// Answer-first: the first section of every page answers the buyer's question in its opening sentence. The "faq" section holds
// each question and answer as one paragraph ("Question? Answer."); the structured data builder (lib/seo/page-json-ld.ts)
// derives FAQPage markup from exactly that visible section, so markup and page cannot disagree.
import { deepFreeze } from "@/lib/seo/freeze"
import type { ContentSection, IndustryPageRecord, IndustrySlug, ServiceSlug } from "@/lib/seo/page-models"
import { industryPlaceholder } from "@/lib/seo/records/factory"

const section = (id: string, heading: string, body: readonly string[], evidenceIds: readonly string[]): ContentSection => ({ id, heading, body, evidenceIds, claims: [] })

type IndustryDraft = {
  code: "CON" | "COM" | "RES" | "HOS"
  /** Distinct buyer this page is written for (also the anti-doorway statement). */
  buyerIntent: string
  metadata: { title: string; description: string }
  linkedServices: readonly ServiceSlug[]
  sections: readonly (readonly [string, string, readonly string[]])[]
}

const DRAFTS: Readonly<Record<IndustrySlug, IndustryDraft>> = {
  construction: {
    code: "CON",
    buyerIntent: "A site manager, contractor or developer who must protect materials, plant and an open site while the layout changes week by week.",
    metadata: {
      title: "Construction Site Security in Kenya",
      description: "How to plan security for an active building site in Kenya: access, materials, plant, site changes and the services that usually apply.",
    },
    linkedServices: ["manned-guarding", "cctv-installation", "alarm-response", "k9-unit-services", "electric-fencing"],
    sections: [
      ["answer", "Security for a construction site", [
        "A construction site is protected by a plan that follows the work: controlled gates, a record of who and what enters, watch over stored materials and plant, and a review each time the layout or working hours change.",
        "Unlike an occupied building, a site has no finished walls or fixed entrances, so the security arrangement has to move with the build and cannot be set once and left.",
      ]],
      ["risks", "What shapes risk on a building site", [
        "Materials and equipment are stored in the open, often in places that move as the phases of work move, which makes stock control and watch over storage areas a daily concern.",
        "Boundaries are temporary in the early stages. Hoardings, trenches and unfinished fences leave gaps that are hard to watch, and delivery gates see heavy traffic at irregular times.",
        "Many people pass through a site, including employees, subcontractors, drivers and visitors, so identifying who belongs on the site on a given day is part of the task.",
        "Periods when nobody is working, such as evenings, weekends and holidays, leave stored items unattended, and a site manager decides which of those periods need people on the ground.",
      ]],
      ["services", "Services that typically apply", [
        "Manned guarding usually forms the base of a site plan, with guards at the delivery gate and the stores keeping an entry record and watching storage areas.",
        "CCTV installation can add recorded observation of gates and storage yards, although cameras on a changing site may need to be moved as the build progresses.",
        "Alarm response may suit a site office, container store or completed floor where an alarm is fitted. K9 unit services can add a further layer on large or open plots after an assessment.",
        "Electric fencing is more likely to suit a stable boundary than a changing one, so it is usually considered for sites where the perimeter will stay in place for a long period.",
      ]],
      ["assessment", "How a site assessment works for a build", [
        "A site assessment for a build starts with the site manager and the programme of work, because the phases decide where materials sit and when areas are empty.",
        "The assessor walks the boundary and the gates, notes where materials and plant are kept, and asks how deliveries are scheduled and who is allowed to authorise entry.",
        "The findings are set out in a written quotation that lists the posts, the hours and any equipment. The arrangement is then reviewed whenever the programme changes.",
      ]],
      ["ask", "What to ask a security provider before a build starts", [
        "Ask how the provider would handle a change in the site layout partway through the build, and who would adjust the posts and patrol routes when it happens.",
        "Ask how deliveries, collections and contractor vehicles are recorded at the gate, and what happens when a delivery arrives outside the agreed hours.",
        "Ask how incidents on the site are written up and how quickly the site manager is told, so that the reporting line is agreed before work begins.",
      ]],
      ["faq", "Construction site security questions", [
        "When should security be arranged for a building project? Arrange it before materials and plant arrive on the site, since the first deliveries are when stored items first become a target.",
        "Does a small site need the same arrangement as a large one? No, because the number of gates, the area of the boundary and the value of what is stored decide the posts and hours that make sense.",
        "Can the same guards cover several phases of a build? That depends on the arrangement agreed, so ask the provider to describe how continuity is kept as the programme moves from one phase to the next.",
        "Who decides who may enter a construction site? The site manager or the contractor sets the rule, and the security arrangement then enforces and records it at the gate.",
      ]],
      ["request", "Ask for a site assessment for your build", [
        "Use the enquiry form on this site, call or message JOLU SECURITY, and describe the plot, the stage of the build, the gates in use and the hours when the site is empty.",
        "A written quotation follows the site assessment. You can compare it with other proposals on the same basis of posts, hours and equipment.",
      ]],
    ],
  },
  commercial: {
    code: "COM",
    buyerIntent: "A property or facilities manager, or a business owner, responsible for offices and business premises with tenants, staff, visitors and after-hours use.",
    metadata: {
      title: "Commercial Property Security in Kenya",
      description: "Security considerations for offices and business premises in Kenya: reception, visitors, after-hours access, parking and the services that usually apply.",
    },
    linkedServices: ["manned-guarding", "cctv-installation", "alarm-response", "electric-fencing", "vip-close-protection"],
    sections: [
      ["answer", "Security for offices and business premises", [
        "Security for a commercial property starts with managing the flow of people through reception, parking and loading areas during working hours and then protecting the building after those hours.",
        "An office or business premises has to stay welcoming to staff, tenants and visitors, so the arrangement is judged by how well it controls access without getting in the way of daily work.",
      ]],
      ["risks", "What shapes risk at commercial premises", [
        "Visitors and contractors arrive throughout the working day, and a reception that cannot tell expected visitors from unexpected ones leaves the rest of the building exposed.",
        "Shared buildings add a complication, because several tenants rely on the same entrance, lifts and parking, and each may have different hours and different expectations.",
        "Offices hold equipment, records and cash handling points, so the threat is not only to the building but to what is kept inside it and to the people who work there.",
        "After-hours periods change the picture, since cleaners, late workers and deliveries need access while most of the building is empty.",
      ]],
      ["services", "Services that typically apply", [
        "Manned guarding commonly covers the reception desk, the gate and the parking area, keeping a visitor register and handling the arrival of deliveries and contractors.",
        "CCTV installation adds recorded coverage of entrances, parking and corridors, which helps a manager review an incident and check how access is being used.",
        "Alarm response suits premises that are empty out of hours, and electric fencing may be considered for a compound with an open perimeter.",
        "VIP close protection is a separate personal service that some businesses consider for senior executives, and it is arranged around the person and not the premises.",
      ]],
      ["assessment", "How a site assessment works for business premises", [
        "A site assessment for business premises begins with the property or facilities manager and a walk through reception, entrances, parking, service areas and the places where valuables or records are kept.",
        "The assessor asks who uses the building and when, including tenants, cleaners and contractors, and which doors and gates are used outside normal hours.",
        "The proposed arrangement is then written up in a quotation for the manager to review. It can be adjusted as tenants or hours change.",
      ]],
      ["ask", "What to ask a security provider for business premises", [
        "Ask how the provider would run the visitor and contractor process at reception and what a guard does when a visitor cannot be matched to an appointment.",
        "Ask how the arrangement would be shared between tenants in a multi-tenant building and who is the single contact for the building manager.",
        "Ask how access outside normal hours is controlled and recorded, so that late workers and cleaners are handled in a way tenants understand.",
      ]],
      ["faq", "Commercial premises security questions", [
        "Does an office need guards if it already has CCTV? The two do different jobs, since cameras record events while guards control entry, so a site assessment should weigh which of them the premises actually need.",
        "How does security work in a building with several tenants? The building manager normally agrees one arrangement for shared areas, and tenants then decide what extra measures their own floors need.",
        "What should a visitor process include? It should record who is expected, check identity at reception and tell the host, so that nobody moves beyond the desk without a reason.",
        "Who should be the contact for a security provider? Name one person on the management side, so that instructions, incidents and changes go through a single route.",
      ]],
      ["request", "Ask for a site assessment for your premises", [
        "Use the enquiry form on this site, call or message JOLU SECURITY, and describe the building, the number of tenants, the entrances in use and the hours the premises are occupied.",
        "A written quotation follows the site assessment. You can compare it with other proposals on the same basis of posts, hours, supervision and equipment.",
      ]],
    ],
  },
  residential: {
    code: "RES",
    buyerIntent: "A resident, residents' association or estate manager who wants gates, visitors, perimeter and night-time safety handled for homes and shared grounds.",
    metadata: {
      title: "Residential Estate and Home Security in Kenya",
      description: "What to consider when securing a home or residential estate in Kenya: gates, visitors, perimeter and night-time arrangements, and the services that usually apply.",
    },
    linkedServices: ["manned-guarding", "cctv-installation", "electric-fencing", "alarm-response", "k9-unit-services"],
    sections: [
      ["answer", "Security for homes and residential estates", [
        "Security for a home or estate rests on controlling the gate, knowing who is visiting and watching the boundary, with the arrangement set to the pattern of daily life for the people who live there.",
        "A residential site is judged by whether residents feel at ease coming and going, and whether visitors, deliveries and household staff can be admitted without confusion.",
      ]],
      ["risks", "What shapes risk at a residential site", [
        "Gates carry most of the pressure, because residents, visitors, delivery riders, domestic workers and service vehicles all pass through them, often at the same time in the morning and evening.",
        "Boundaries differ widely. A single home may have a wall and a gate, while an estate may have a long perimeter, several access points and open areas that are hard to see at night.",
        "Residents are a shared audience, so rules about visitors and deliveries have to be simple enough for everyone to follow and fair enough that the association will support them.",
        "Night-time brings a different pattern, when fewer people are about and a missed alert from an unattended gate can go unnoticed for hours.",
      ]],
      ["services", "Services that typically apply", [
        "Manned guarding normally covers the main gate and the patrol of the grounds, with a visitor log and a clear procedure for admitting deliveries and guests.",
        "CCTV installation gives recorded coverage of gates and approaches, and electric fencing may suit a boundary wall that is stable and well maintained.",
        "Alarm response suits individual homes and common buildings that are alarmed, and K9 unit services can add a patrol layer on a larger estate after assessment.",
      ]],
      ["assessment", "How a site assessment works for a home or estate", [
        "A site assessment for a residential site starts with the owner or the estate committee and a walk along the whole boundary, noting every gate, wall, gap and dark corner.",
        "The assessor asks how residents and visitors use the gates at different times of the day, and how household staff, deliveries and service vehicles are currently handled.",
        "The proposal that follows is written as a quotation for the owner or committee to review. It can then be discussed with residents before agreeing.",
      ]],
      ["ask", "What to ask a security provider for a residential site", [
        "Ask how a guard would deal with a visitor who is not on the list, and who the guard calls when a resident cannot be reached at the time.",
        "Ask how the provider would explain the visitor rules to residents and how complaints from residents are passed to the management.",
        "Ask how night duties are arranged and how a guard who is alone at a gate is supported by a supervisor.",
      ]],
      ["faq", "Residential security questions", [
        "How do I decide how many guards an estate needs? The number of gates, the length of the boundary and the hours of cover decide it, so a site assessment should count the posts before any figure is proposed.",
        "Should a single house hire a guard or rely on cameras and alarms? It depends on the layout, the hours someone is at home and the risks around the property, which an assessment can weigh up.",
        "Who sets the visitor rules in an estate? The residents' association or the owner sets them, and the security arrangement then applies them at the gate.",
        "Can security work be arranged for a gated community with children and domestic staff? Yes, and the plan should say how staff are identified and how children's movements near the gate are handled.",
      ]],
      ["request", "Ask for a site assessment for your home or estate", [
        "Use the enquiry form on this site, call or message JOLU SECURITY, and describe the property, the number of gates, the layout of the boundary and when cover is wanted.",
        "A written quotation follows the site assessment. You can compare it with other proposals on the same basis of posts, hours, patrols and equipment.",
      ]],
    ],
  },
  hospitality: {
    code: "HOS",
    buyerIntent: "A hotel, restaurant or venue manager who must keep guests and visitors comfortable while controlling access, events, parking and back-of-house areas.",
    metadata: {
      title: "Hotel and Venue Security in Kenya",
      description: "Security considerations for hotels, restaurants and venues in Kenya: guest comfort, events, parking, back-of-house access and the services that usually apply.",
    },
    linkedServices: ["manned-guarding", "events-security", "cctv-installation", "alarm-response", "vip-close-protection"],
    sections: [
      ["answer", "Security for hotels, restaurants and venues", [
        "Security in hospitality has to protect guests and property while staying almost invisible, so a sound arrangement is discreet at the front of the house and firm at staff entrances, stores and service areas.",
        "A hotel, restaurant or venue is open to the public by design, so the question is not who to keep out but how to notice what is out of place among people who are welcome.",
      ]],
      ["risks", "What shapes risk in hospitality", [
        "Public access is the starting point, since guests, diners, delivery drivers and event visitors move through the same spaces as staff, and a guard must be able to tell which behaviour is normal.",
        "Parking areas and entrances see activity late at night, and guests arriving after hours need a safe and welcoming arrival without a heavy security presence.",
        "Back-of-house areas such as kitchens, stores and staff entrances need a different kind of control, because stock and staff movements are less visible to guests but matter just as much.",
        "Events change the demand on a venue for a few hours, with larger crowds, extra entrances in use and people arriving in groups at the same moment.",
      ]],
      ["services", "Services that typically apply", [
        "Manned guarding commonly covers the entrance, the parking area and the staff entrance, with guards briefed to be polite to guests while watching for anything unusual.",
        "Events security adds personnel for a wedding, conference or function, and CCTV installation provides recorded coverage of entrances, parking and service areas.",
        "Alarm response suits a property that is quiet overnight, and VIP close protection is a separate personal service some venues arrange when a guest or speaker calls for it.",
      ]],
      ["assessment", "How a site assessment works for a hotel or venue", [
        "A site assessment for a hospitality site starts with the manager and a walk through the guest entrance, the parking, the service entrance and the stores, at a time when the site is busy if that is possible.",
        "The assessor asks how guests, staff, deliveries and event visitors move through the site, and which times of day or evening are the most crowded.",
        "The arrangement is written up as a quotation for the manager to review. Event cover can be set out separately from the standing arrangement.",
      ]],
      ["ask", "What to ask a security provider for a hospitality site", [
        "Ask how guards are briefed to deal courteously with guests and what they do when a guest is upset or has had too much to drink.",
        "Ask how additional personnel would be arranged for a particular event and how they are briefed on the venue before the guests arrive.",
        "Ask how staff entrances, stores and deliveries are controlled without slowing the service that guests expect.",
      ]],
      ["faq", "Hospitality security questions", [
        "How visible should security be at a hotel? It should be calm and polite at the guest entrance, with firmer controls where guests do not go, and the right balance depends on the property and its guests.",
        "Is event security different from everyday cover? Yes, because an event brings larger crowds and extra entrances, so it is planned separately for the hours and the guest list of that occasion.",
        "How are late arrivals handled? The plan should say who greets late guests, how the entrance is watched at that hour and who the guard calls if something seems wrong.",
        "Who controls access to staff and delivery areas? The manager sets the rule, and the guards then check and record entry so that stock and staff movements stay accountable.",
      ]],
      ["request", "Ask for a site assessment for your hotel or venue", [
        "Use the enquiry form on this site, call or message JOLU SECURITY, and describe the property, its entrances, the busiest hours and any events you expect to host.",
        "A written quotation follows the site assessment. You can compare it with other proposals on the same basis of posts, hours, briefing and equipment.",
      ]],
    ],
  },
}

const sectionsOf = (slug: IndustrySlug): readonly ContentSection[] => {
  const d = DRAFTS[slug]
  return d.sections.map(([id, heading, body]) => section(id, heading, body, [`IND-${d.code}-01`]))
}
const servicePath = (s: ServiceSlug) => `/services/${s}`
const classDataOf = (slug: IndustrySlug) => ({
  classification: "industry-sector" as const,
  linkedServices: DRAFTS[slug].linkedServices,
  // No sector fact is stated: see INDUSTRY_EVIDENCE_REQUIREMENTS.
  facts: [] as const,
  // Links render only for targets that are themselves published (lib/seo/links.ts).
  links: DRAFTS[slug].linkedServices.map(servicePath),
})

/** Draft manifest title and description per industry (the manifest entry is added only at publication). */
export const INDUSTRY_METADATA_DRAFT = deepFreeze(Object.fromEntries((Object.keys(DRAFTS) as IndustrySlug[]).map((k) => [k, DRAFTS[k].metadata])) as Record<IndustrySlug, { title: string; description: string }>)
/** The distinct buyer each page is written for (anti-doorway documentation, checked by tests). */
export const INDUSTRY_BUYER_INTENT = deepFreeze(Object.fromEntries((Object.keys(DRAFTS) as IndustrySlug[]).map((k) => [k, DRAFTS[k].buyerIntent])) as Record<IndustrySlug, string>)

/**
 * What management must supply before a sector page can state ANYTHING about JOLU SECURITY in that sector. None of it is prose.
 * The gate additionally requires each linked service's own evidence (SVC-xx-01 and CMP-05) and a compliance review.
 */
export type IndustryEvidenceRequirement = { id: string; evidence: readonly string[]; requirement: string }
export const INDUSTRY_EVIDENCE_REQUIREMENTS: Readonly<Record<IndustrySlug, readonly IndustryEvidenceRequirement[]>> = deepFreeze(
  Object.fromEntries(
    (Object.keys(DRAFTS) as IndustrySlug[]).map((k) => {
      const c = DRAFTS[k].code
      return [
        k,
        [
          { id: `IND-${c}-01`, evidence: [`IND-${c}-01`], requirement: `Which sector the company is entitled to describe (${k}) and with which of the seven services; scope industry:${k}.` },
          { id: `IND-${c}-02`, evidence: [`IND-${c}-02`], requirement: "Compliance sign-off of the sector page copy." },
          { id: `IND-${c}-SX`, evidence: [`IND-${c}-01`], requirement: "Any statement of sector experience, sector client, case study or sector project history: a fact of category sector-experience or client-relationship bound to the exact statement. None is drafted." },
          ...DRAFTS[k].linkedServices.map((s) => ({ id: `IND-${c}-SVC-${s}`, evidence: [`service:${s}`], requirement: `The service page evidence for ${s} (its SVC entry and CMP-05) must be verified before this page may link to or associate with that service.` })),
        ],
      ]
    }),
  ) as unknown as Record<IndustrySlug, readonly IndustryEvidenceRequirement[]>,
)

export const INDUSTRY_PAGE_RECORDS: readonly IndustryPageRecord[] = deepFreeze(
  (["construction", "commercial", "residential", "hospitality"] as const).map((slug) => ({ ...industryPlaceholder(slug), sections: sectionsOf(slug), classData: classDataOf(slug) })) as unknown as IndustryPageRecord[],
)
