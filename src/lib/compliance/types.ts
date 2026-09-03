export type Assessment = {
  businessType: string;
  industry: string;
  product: string;
  material: string;
  quantity: string;
  intendedUse: string;
  state: string;
  city: string;
};

export type Status = "Applicable" | "Potentially Applicable" | "Needs Verification";

export type Category = "Indian Standards" | "Testing & Safety" | "Certification" | "Approvals & Licences";

export type Requirement = {
  id: string;
  category: Category;
  name: string;
  status: Status;
  description: string;
  whyItMatches: string;
  authority: string;
  sourceUrl: string;
};

export type AnalysisResult = {
  assessment: Assessment;
  requirements: Requirement[];
  nextSteps: string[];
  generatedAt: string;
};

export const DEFAULT_ASSESSMENT: Assessment = {
  businessType: "Manufacturing",
  industry: "Food & Beverage",
  product: "PET Water Bottle",
  material: "PET",
  quantity: "1000 units",
  intendedUse: "Drinking Water",
  state: "Maharashtra",
  city: "Pune",
};
