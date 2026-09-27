import type { AnalysisResult, Assessment } from "@/lib/compliance/types";

export type Company = {
  id: string;
  name: string;
  /** Multiple business types (Manufacturer, Exporter, Distributor…). */
  businessTypes: string[];
  /** Multiple industries the company operates in. */
  industries: string[];
  /** Legacy single-value fields kept so older saved profiles still load. */
  businessType?: string;
  industry?: string;
  companyStage: string;
  state: string;
  city: string;
  website?: string;
  description?: string;
  createdAt: string;
  /** True when the profile was created from the built-in demo dataset. */
  isDemo?: boolean;
};

export type TrackStatus =
  | "Completed"
  | "In Progress"
  | "Pending"
  | "Needs Verification"
  | "Not Applicable";

export const TRACK_STATUSES: TrackStatus[] = [
  "Pending",
  "In Progress",
  "Needs Verification",
  "Completed",
  "Not Applicable",
];

export type Product = {
  id: string;
  companyId: string;
  name: string;
  category: string;
  material: string;
  intendedUse: string;
  quantity: string;
  description?: string;
  documentName?: string;
  documentText?: string;
  createdAt: string;
  /** Latest saved AI analysis for this product, if any. */
  analysis?: AnalysisResult;
  /** Earlier analyses (oldest first), kept for version comparison. */
  history?: AnalysisResult[];
  updatedAt?: string;
  /** Manual compliance tracking, keyed by requirement id. */
  tracking?: Record<string, TrackStatus>;
};

export type Workspace = {
  company: Company | null;
  products: Product[];
};

export const EMPTY_WORKSPACE: Workspace = { company: null, products: [] };

/** Normalised list of business types, tolerating legacy single-value profiles. */
export function businessTypesOf(c: Company | null | undefined): string[] {
  if (!c) return [];
  if (c.businessTypes?.length) return c.businessTypes;
  return c.businessType ? [c.businessType] : [];
}

/** Normalised list of industries, tolerating legacy single-value profiles. */
export function industriesOf(c: Company | null | undefined): string[] {
  if (!c) return [];
  if (c.industries?.length) return c.industries;
  return c.industry ? [c.industry] : [];
}

/** Builds the analyzer input for a company product. */
export function productAssessment(company: Company, product: Product): Assessment {
  const types = businessTypesOf(company);
  const inds = industriesOf(company);
  // The product's own category is the strongest industry signal, so it leads
  // the list while the company's industries provide business context.
  const industrySignal = [product.category, ...inds.filter((i) => i !== product.category)]
    .filter(Boolean)
    .join(", ");
  return {
    businessType: types.join(", ") || "Manufacturing",
    industry: industrySignal || "General",
    product: product.name,
    material: product.material,
    quantity: product.quantity,
    intendedUse: product.intendedUse,
    state: company.state,
    city: company.city,
    businessStage: company.companyStage,
    documentText: product.documentText,
    documentName: product.documentName,
  };
}

export const COMPANY_STAGES = [
  "Idea Stage",
  "Early Stage",
  "Growth Stage",
  "Established",
  "Enterprise",
];

export const BUSINESS_TYPES = [
  "Manufacturer",
  "Exporter",
  "Importer",
  "Distributor",
  "Trader",
  "Service Provider",
  "E-commerce Seller",
  "Contract Manufacturer",
  "Assembler",
];

export const COMPANY_SIZES = [
  "Micro Enterprise",
  "Small Enterprise",
  "Medium Enterprise",
  "Large Enterprise",
];

export const INDUSTRIES = [
  "Food & Beverage",
  "Packaging",
  "Electronics",
  "Textiles",
  "Chemicals",
  "Pharmaceuticals",
  "Automotive",
  "Construction Materials",
  "Personal Protective Equipment",
  "Metals & Minerals",
  "Textiles & Apparel",
  "Toys & Juvenile Products",
  "Medical Devices",
  "Rubber & Plastics",
  "Electrical Appliances",
  "Agriculture & Agro Products",
];

export const PRODUCT_CATEGORIES = [
  "Protective Equipment",
  "Packaging",
  "Textiles",
  "Metals & Steel",
  "Electronics",
  "Chemicals",
  "Food Product",
  "Machinery",
  "Automotive Component",
  "Medical Device",
  "Consumer Appliance",
  "Other",
];

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];
