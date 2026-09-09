import type { AnalysisResult, Assessment } from "@/lib/compliance/types";

export type Company = {
  id: string;
  name: string;
  businessType: string;
  industry: string;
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
  /** Manual compliance tracking, keyed by requirement id. */
  tracking?: Record<string, TrackStatus>;
};

export type Workspace = {
  company: Company | null;
  products: Product[];
};

export const EMPTY_WORKSPACE: Workspace = { company: null, products: [] };

/** Builds the analyzer input for a company product. */
export function productAssessment(company: Company, product: Product): Assessment {
  return {
    businessType: company.businessType,
    industry: company.industry,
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
  "Manufacturing",
  "Trading / Distribution",
  "Importer",
  "Service Provider",
  "E-commerce Seller",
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
  "Metals & Steel",
];
