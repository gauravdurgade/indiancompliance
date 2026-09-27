/**
 * PRAMAN DEMO / PROTOTYPE STANDARDS DATASET
 * -----------------------------------------
 * Curated sample records used to demonstrate standards relationships, version
 * awareness and certification detection. This is NOT a live BIS database.
 * Replace this module with a real standards API / database later — the rest of
 * the app only depends on the exported types and `STANDARD_PROFILES`.
 */

export const BIS_SOURCE = "https://www.services.bis.gov.in/php/BIS_2.0/bisconnect/knowyourstandards/Indian_standards/isdetails";
export const BIS_CERT_SOURCE = "https://www.bis.gov.in/product-certification/products-under-compulsory-certification/";

export type RelationKind =
  | "Normative References"
  | "Allied Standards"
  | "Test Methods"
  | "Terminology Standards"
  | "Safety Standards"
  | "Installation Standards"
  | "Related Product Standards";

export const RELATION_KINDS: RelationKind[] = [
  "Normative References",
  "Allied Standards",
  "Test Methods",
  "Terminology Standards",
  "Safety Standards",
  "Installation Standards",
  "Related Product Standards",
];

export type StdRef = { number: string; title: string };

export type PrimaryStandard = {
  number: string;
  title: string;
  version: string;
  previous?: string;
  amendments: string[];
  status: "Current" | "Superseded";
  lastUpdated: string;
  scope: string;
  relevance: number;
  relations: Partial<Record<RelationKind, StdRef[]>>;
};

export type Certification = {
  name: string;
  scheme: "BIS Product Certification" | "CRS" | "Hallmarking" | "Other";
  mandatory: boolean;
  authority: string;
  relatedStandard: string;
  reason: string;
};

export type StandardProfile = {
  id: string;
  label: string;
  industry: string;
  keywords: string[];
  primaries: PrimaryStandard[];
  certifications: Certification[];
};

export const STANDARD_PROFILES: StandardProfile[] = [
  {
    id: "packaged-water",
    label: "Packaged drinking water & PET containers",
    industry: "Food & Beverage",
    keywords: ["pet", "bottle", "drinking water", "packaged water", "mineral water", "water", "beverage"],
    primaries: [
      {
        number: "IS 14543",
        title: "Packaged Drinking Water (other than Packaged Natural Mineral Water) — Specification",
        version: "IS 14543:2016",
        previous: "IS 14543:2004",
        amendments: ["Amendment No. 1", "Amendment No. 2"],
        status: "Current",
        lastUpdated: "2016 (with later amendments)",
        scope: "Quality, microbiological and chemical requirements for packaged drinking water supplied in sealed containers.",
        relevance: 94,
        relations: {
          "Normative References": [
            { number: "IS 10500", title: "Drinking Water — Specification" },
            { number: "IS 3025", title: "Methods of Sampling and Test (Physical and Chemical) for Water" },
          ],
          "Allied Standards": [{ number: "IS 13428", title: "Packaged Natural Mineral Water — Specification" }],
          "Test Methods": [
            { number: "IS 1622", title: "Methods of Sampling and Microbiological Examination of Water" },
            { number: "IS 9845", title: "Determination of Overall Migration of Constituents of Plastics" },
          ],
          "Terminology Standards": [{ number: "IS 2828", title: "Glossary of Terms Used in Plastics Industry" }],
          "Safety Standards": [{ number: "IS 12252", title: "PET for Safe Use in Contact with Foodstuffs" }],
          "Related Product Standards": [{ number: "IS 12252", title: "Polyalkylene Terephthalates (PET) — Food Contact" }],
        },
      },
    ],
    certifications: [
      {
        name: "BIS Product Certification (ISI Mark)",
        scheme: "BIS Product Certification",
        mandatory: true,
        authority: "Bureau of Indian Standards",
        relatedStandard: "IS 14543",
        reason: "Packaged drinking water is listed under compulsory BIS certification; FSSAI licensing also applies.",
      },
    ],
  },
  {
    id: "safety-helmet",
    label: "Industrial safety helmets & PPE",
    industry: "Personal Protective Equipment",
    keywords: ["helmet", "safety helmet", "ppe", "protective", "construction worker", "head protection"],
    primaries: [
      {
        number: "IS 2925",
        title: "Industrial Safety Helmets — Specification",
        version: "IS 2925:1984",
        amendments: ["Amendment No. 1", "Amendment No. 2", "Amendment No. 3"],
        status: "Current",
        lastUpdated: "Reaffirmed (see BIS for latest reaffirmation)",
        scope: "Requirements for helmets protecting the head of industrial workers against falling objects and impact.",
        relevance: 92,
        relations: {
          "Normative References": [{ number: "IS 4905", title: "Methods for Random Sampling" }],
          "Allied Standards": [{ number: "IS 9623", title: "Recommendations for the Selection, Use and Maintenance of Eye Protectors" }],
          "Test Methods": [{ number: "IS 2925 (Annex)", title: "Shock absorption, penetration and flammability tests" }],
          "Terminology Standards": [{ number: "IS 8519", title: "Guide for Selection of Industrial Safety Equipment for Body Protection" }],
          "Safety Standards": [{ number: "IS 8520", title: "Guide for Selection of Industrial Safety Equipment for Eye, Face and Ear Protection" }],
          "Related Product Standards": [{ number: "IS 4151", title: "Protective Helmets for Two-Wheeler Riders" }],
        },
      },
    ],
    certifications: [
      {
        name: "BIS Product Certification (ISI Mark)",
        scheme: "BIS Product Certification",
        mandatory: false,
        authority: "Bureau of Indian Standards",
        relatedStandard: "IS 2925",
        reason: "Recommended for procurement assurance; check the current Quality Control Order to confirm if compulsory.",
      },
    ],
  },
  {
    id: "electrical-appliance",
    label: "Household electrical appliances",
    industry: "Electrical Appliances",
    keywords: ["electrical", "appliance", "kettle", "iron", "heater", "fan", "electric", "mixer", "geyser"],
    primaries: [
      {
        number: "IS 302 (Part 1)",
        title: "Safety of Household and Similar Electrical Appliances — General Requirements",
        version: "IS 302 (Part 1):2008",
        previous: "IS 302 (Part 1):1979",
        amendments: ["Amendment No. 1", "Amendment No. 2"],
        status: "Current",
        lastUpdated: "2008 (with later amendments)",
        scope: "General safety requirements for electrical appliances for household and similar purposes.",
        relevance: 90,
        relations: {
          "Normative References": [
            { number: "IS 694", title: "PVC Insulated Cables for Working Voltages up to 1100 V" },
            { number: "IS 1293", title: "Plugs and Socket-Outlets of Rated Voltage up to 250 V" },
          ],
          "Allied Standards": [{ number: "IS 302-2-15", title: "Particular Requirements for Appliances for Heating Liquids" }],
          "Test Methods": [{ number: "IS 9000", title: "Basic Environmental Testing Procedures for Electronic and Electrical Items" }],
          "Terminology Standards": [{ number: "IS 1885", title: "Electrotechnical Vocabulary" }],
          "Safety Standards": [{ number: "IS 13252 (Part 1)", title: "Information Technology Equipment — Safety" }],
          "Installation Standards": [{ number: "IS 732", title: "Code of Practice for Electrical Wiring Installations" }],
          "Related Product Standards": [{ number: "IS 367", title: "Electric Instantaneous Water Heaters" }],
        },
      },
    ],
    certifications: [
      {
        name: "BIS Product Certification (ISI Mark)",
        scheme: "BIS Product Certification",
        mandatory: true,
        authority: "Bureau of Indian Standards",
        relatedStandard: "IS 302 (Part 1)",
        reason: "Several household electrical appliances are covered by Quality Control Orders requiring the ISI mark.",
      },
      {
        name: "Compulsory Registration Scheme (CRS)",
        scheme: "CRS",
        mandatory: false,
        authority: "Bureau of Indian Standards / MeitY",
        relatedStandard: "IS 13252 (Part 1)",
        reason: "Applies only if the product includes notified electronic/IT components such as adaptors or power banks.",
      },
    ],
  },
  {
    id: "cement-steel",
    label: "Construction materials (cement & steel)",
    industry: "Construction Materials",
    keywords: ["cement", "opc", "concrete", "steel", "tmt", "rebar", "construction material", "bars"],
    primaries: [
      {
        number: "IS 269",
        title: "Ordinary Portland Cement — Specification",
        version: "IS 269:2015",
        previous: "IS 269:1989",
        amendments: ["Amendment No. 1", "Amendment No. 2"],
        status: "Current",
        lastUpdated: "2015 (with later amendments)",
        scope: "Chemical and physical requirements for ordinary portland cement grades 33, 43 and 53.",
        relevance: 91,
        relations: {
          "Normative References": [{ number: "IS 4031", title: "Methods of Physical Tests for Hydraulic Cement" }],
          "Allied Standards": [{ number: "IS 1489", title: "Portland Pozzolana Cement — Specification" }],
          "Test Methods": [{ number: "IS 4032", title: "Method of Chemical Analysis of Hydraulic Cement" }],
          "Terminology Standards": [{ number: "IS 4845", title: "Definitions and Terminology Relating to Hydraulic Cement" }],
          "Installation Standards": [{ number: "IS 456", title: "Plain and Reinforced Concrete — Code of Practice" }],
          "Related Product Standards": [{ number: "IS 1786", title: "High Strength Deformed Steel Bars for Concrete Reinforcement" }],
        },
      },
    ],
    certifications: [
      {
        name: "BIS Product Certification (ISI Mark)",
        scheme: "BIS Product Certification",
        mandatory: true,
        authority: "Bureau of Indian Standards",
        relatedStandard: "IS 269",
        reason: "Cement and reinforcement steel are under compulsory BIS certification via Quality Control Orders.",
      },
    ],
  },
  {
    id: "jewellery",
    label: "Gold jewellery & artefacts",
    industry: "Metals & Minerals",
    keywords: ["gold", "jewellery", "jewelry", "silver", "ornament", "artefact"],
    primaries: [
      {
        number: "IS 1417",
        title: "Gold and Gold Alloys, Jewellery/Artefacts — Fineness and Marking",
        version: "IS 1417:2016",
        previous: "IS 1417:1999",
        amendments: ["Amendment No. 1"],
        status: "Current",
        lastUpdated: "2016",
        scope: "Fineness grades and marking requirements for gold jewellery and artefacts.",
        relevance: 93,
        relations: {
          "Normative References": [{ number: "IS 1418", title: "Assaying of Gold in Gold Bullion, Jewellery/Artefacts" }],
          "Allied Standards": [{ number: "IS 2112", title: "Silver and Silver Alloys, Jewellery/Artefacts — Fineness and Marking" }],
          "Test Methods": [{ number: "IS 15820", title: "Assaying of Gold by XRF" }],
          "Terminology Standards": [{ number: "IS 15849", title: "Terminology for Precious Metals" }],
        },
      },
    ],
    certifications: [
      {
        name: "BIS Hallmarking (HUID)",
        scheme: "Hallmarking",
        mandatory: true,
        authority: "Bureau of Indian Standards",
        relatedStandard: "IS 1417",
        reason: "Hallmarking of gold jewellery is compulsory in notified districts.",
      },
    ],
  },
];

/* ---------------- Sample tenders (demo) ---------------- */

export type SampleTender = { id: string; title: string; department: string; text: string };

export const SAMPLE_TENDERS: SampleTender[] = [
  {
    id: "t-helmet",
    title: "Supply of Industrial Safety Helmets — 5,000 Nos",
    department: "Public Works Department (Demo)",
    text: `Item: Industrial safety helmet for construction workers, 5000 nos.
Shell material: HDPE with adjustable ratchet harness and sweatband.
Weight shall not exceed 400 g. Colour: yellow.
Helmet shall withstand impact and penetration and be flame resistant.
Electrical insulation for low voltage work is desirable.
Samples shall be tested in NABL accredited laboratory for shock absorption and penetration.
Helmets shall conform to IS 2925 and bear the ISI mark.
Warranty: 2 years. Delivery within 60 days.`,
  },
  {
    id: "t-water",
    title: "Packaged Drinking Water in PET Bottles — Annual Rate Contract",
    department: "Railway Catering Division (Demo)",
    text: `Product: Packaged drinking water in 1 litre PET bottles, 2 lakh bottles per month.
Bottles shall be food grade PET with tamper-evident caps.
Water shall conform to IS 14543:2004 and be free from pathogens.
Total dissolved solids and pH shall meet drinking water limits.
Supplier shall test every batch for microbiological parameters.
Valid BIS licence and FSSAI licence are mandatory.
Storage temperature below 35°C; shelf life at least 6 months.`,
  },
  {
    id: "t-cement",
    title: "Supply of OPC 53 Grade Cement for Bridge Works",
    department: "State Highways Authority (Demo)",
    text: `Material: Ordinary Portland Cement 53 grade, 10,000 MT in 50 kg bags.
Compressive strength at 28 days not less than 53 MPa.
Initial setting time not less than 30 minutes.
Each lot shall be tested for fineness, soundness and chemical composition.
Cement shall carry BIS certification mark.
Bags shall be HDPE woven, moisture resistant.`,
  },
];
