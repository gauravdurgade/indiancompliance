import type { AnalysisResult, Assessment, Requirement } from "./types";

/**
 * Isolated compliance analysis layer.
 *
 * Today this returns curated demo data. To switch to Gemini, keep this same
 * signature and replace the body with a call to a server function that prompts
 * Gemini and returns the same `AnalysisResult` shape.
 */
export async function analyzeCompliance(assessment: Assessment): Promise<AnalysisResult> {
  await new Promise((r) => setTimeout(r, 200));
  return {
    assessment,
    requirements: buildDemoRequirements(assessment),
    nextSteps: [
      "Obtain an FSSAI manufacturing licence for the packaging of drinking water.",
      "Apply for a BIS licence under ISI mark scheme for packaged drinking water.",
      "Get PET resin and finished bottles tested at an NABL-accredited laboratory.",
      "Register as a producer under Plastic Waste Management (EPR) rules with CPCB.",
      "Obtain Consent to Operate from the Maharashtra Pollution Control Board.",
      "Maintain batch-wise test records and labelling as per Legal Metrology rules.",
    ],
    generatedAt: new Date().toISOString(),
  };
}

function buildDemoRequirements(a: Assessment): Requirement[] {
  return [
    {
      id: "is-10500",
      category: "Indian Standards",
      name: "IS 10500:2012 — Drinking Water Specification",
      status: "Applicable",
      description:
        "Defines acceptable limits for physical, chemical and microbiological parameters of drinking water.",
      whyItMatches: `Intended use is "${a.intendedUse}", which places the product under drinking-water quality norms.`,
      authority: "Bureau of Indian Standards (BIS)",
      sourceUrl: "https://www.bis.gov.in/",
    },
    {
      id: "is-14543",
      category: "Indian Standards",
      name: "IS 14543:2016 — Packaged Drinking Water",
      status: "Applicable",
      description:
        "Specification for packaged drinking water other than natural mineral water, including packaging requirements.",
      whyItMatches: `Product "${a.product}" in the ${a.industry} industry is a packaged drinking water container.`,
      authority: "Bureau of Indian Standards (BIS)",
      sourceUrl: "https://www.bis.gov.in/",
    },
    {
      id: "is-12252",
      category: "Indian Standards",
      name: "IS 12252:2019 — PET Containers for Packaging",
      status: "Applicable",
      description:
        "Requirements for polyethylene terephthalate (PET) bottles and containers used for packaging food and water.",
      whyItMatches: `Declared material is ${a.material}, which is directly covered by this container standard.`,
      authority: "Bureau of Indian Standards (BIS)",
      sourceUrl: "https://www.bis.gov.in/",
    },
    {
      id: "overall-migration",
      category: "Testing & Safety",
      name: "Overall & Specific Migration Testing",
      status: "Applicable",
      description:
        "Migration of monomers and additives from PET into water must stay within prescribed limits.",
      whyItMatches: "Food-contact plastic packaging requires migration testing before commercial sale.",
      authority: "FSSAI / NABL-accredited laboratories",
      sourceUrl: "https://www.fssai.gov.in/",
    },
    {
      id: "micro-test",
      category: "Testing & Safety",
      name: "Microbiological & Chemical Batch Testing",
      status: "Applicable",
      description:
        "Batch testing for coliforms, heavy metals, pesticide residues and physical parameters.",
      whyItMatches: `A production run of ${a.quantity} requires batch-wise release testing.`,
      authority: "NABL-accredited testing laboratory",
      sourceUrl: "https://nabl-india.org/",
    },
    {
      id: "drop-test",
      category: "Testing & Safety",
      name: "Bottle Performance Tests (drop, leakage, perpendicularity)",
      status: "Potentially Applicable",
      description: "Mechanical performance checks on the empty and filled container.",
      whyItMatches: "Applicable when bottles are produced in-house rather than sourced pre-certified.",
      authority: "Bureau of Indian Standards (BIS)",
      sourceUrl: "https://www.bis.gov.in/",
    },
    {
      id: "bis-isi",
      category: "Certification",
      name: "BIS ISI Mark Licence (Scheme-I)",
      status: "Applicable",
      description:
        "Mandatory certification mark for packaged drinking water manufactured or sold in India.",
      whyItMatches: `Packaged drinking water is under compulsory BIS certification for ${a.businessType.toLowerCase()} units.`,
      authority: "Bureau of Indian Standards (BIS)",
      sourceUrl: "https://www.manakonline.in/",
    },
    {
      id: "fssai-licence",
      category: "Certification",
      name: "FSSAI Central / State Manufacturing Licence",
      status: "Applicable",
      description: "Food business operator licence covering manufacture and packaging of water.",
      whyItMatches: `Business operates in the ${a.industry} sector and packages a consumable product.`,
      authority: "Food Safety and Standards Authority of India",
      sourceUrl: "https://foscos.fssai.gov.in/",
    },
    {
      id: "legal-metrology",
      category: "Certification",
      name: "Legal Metrology Packaged Commodity Registration",
      status: "Needs Verification",
      description: "Declaration rules for net quantity, MRP, manufacturer details on retail packs.",
      whyItMatches: "Required for pre-packaged retail sale; verify based on your distribution channel.",
      authority: "Department of Legal Metrology",
      sourceUrl: "https://consumeraffairs.nic.in/",
    },
    {
      id: "mpcb-consent",
      category: "Approvals & Licences",
      name: "Consent to Establish / Operate (Water & Air Acts)",
      status: "Applicable",
      description: "State pollution board consent for operating a manufacturing/bottling facility.",
      whyItMatches: `Facility is located in ${a.city}, ${a.state}, under state pollution board jurisdiction.`,
      authority: "Maharashtra Pollution Control Board",
      sourceUrl: "https://mpcb.gov.in/",
    },
    {
      id: "epr",
      category: "Approvals & Licences",
      name: "EPR Registration — Plastic Waste Management Rules",
      status: "Applicable",
      description:
        "Producer registration and extended producer responsibility targets for plastic packaging.",
      whyItMatches: `${a.material} packaging places the business under plastic packaging EPR obligations.`,
      authority: "Central Pollution Control Board (CPCB)",
      sourceUrl: "https://eprplastic.cpcb.gov.in/",
    },
    {
      id: "groundwater",
      category: "Approvals & Licences",
      name: "Groundwater Extraction NOC",
      status: "Needs Verification",
      description: "No-objection certificate for abstraction of groundwater for industrial use.",
      whyItMatches: "Required only if water is sourced from a borewell at the Pune facility.",
      authority: "Central Ground Water Authority",
      sourceUrl: "https://cgwa-noc.gov.in/",
    },
  ];
}
