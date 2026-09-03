export type Assessment = {
  businessType: string;
  industry: string;
  product: string;
  material: string;
  quantity: string;
  intendedUse: string;
  state: string;
  city: string;
  businessStage: string;
  /** Optional text extracted from an uploaded specification document. */
  documentText?: string | undefined;
  documentName?: string | undefined;
};

export type Status =
  | "Applicable"
  | "Potentially Applicable"
  | "Needs Verification"
  | "Not Applicable";

export type Confidence = "High" | "Medium" | "Low";

export type Category =
  | "Indian Standards"
  | "Testing & Safety"
  | "Certification"
  | "Approvals & Licences";

export type Requirement = {
  id: string;
  category: Category;
  name: string;
  status: Status;
  /** Short description of what the requirement covers. */
  description: string;
  whyItMatches: string;
  authority: string;
  /** Empty string when no official source could be confidently established. */
  sourceUrl: string;
  nextAction: string;
  /** Relevance indicator — never a statement of legal certainty. */
  confidence: Confidence;
};

export type AnalysisResult = {
  assessment: Assessment;
  summary: string;
  requirements: Requirement[];
  nextSteps: string[];
  warnings: string[];
  verificationRequired: string[];
  generatedAt: string;
};

export const DISCLAIMER =
  "This platform provides compliance guidance for discovery and preliminary assessment. Final applicability should be verified with the relevant authority or official source.";

export const DEFAULT_ASSESSMENT: Assessment = {
  businessType: "Manufacturing",
  industry: "Food & Beverage",
  product: "PET Water Bottle",
  material: "PET",
  quantity: "1000 units",
  intendedUse: "Drinking Water",
  state: "Maharashtra",
  city: "Pune",
  businessStage: "Early Stage",
};
