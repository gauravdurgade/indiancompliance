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

export type CostBasis =
  | "Official Fee"
  | "Published Fee"
  | "Estimated Testing Cost"
  | "Market Estimate"
  | "Needs Verification";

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
  /** Indicative cost range. Null when the model could not estimate responsibly. */
  estimatedCostMin?: number | null;
  estimatedCostMax?: number | null;
  costCurrency?: string;
  costConfidence?: Confidence;
  costBasis?: CostBasis;
};

export const COST_DISCLAIMER =
  "Estimates are indicative and should be verified with the relevant authority or laboratory before making financial decisions.";

export function formatINR(n: number): string {
  return `₹${new Intl.NumberFormat("en-IN").format(Math.round(n))}`;
}

export function costRange(r: Requirement): string | null {
  const min = r.estimatedCostMin;
  const max = r.estimatedCostMax;
  if (typeof min !== "number" || typeof max !== "number" || min <= 0 || max <= 0) return null;
  return min === max ? formatINR(min) : `${formatINR(min)} – ${formatINR(max)}`;
}

export function totalCost(requirements: Requirement[]): { min: number; max: number } {
  return requirements.reduce(
    (acc, r) => {
      if (r.status === "Not Applicable") return acc;
      const min = typeof r.estimatedCostMin === "number" ? r.estimatedCostMin : 0;
      const max = typeof r.estimatedCostMax === "number" ? r.estimatedCostMax : 0;
      return { min: acc.min + Math.max(0, min), max: acc.max + Math.max(0, max) };
    },
    { min: 0, max: 0 },
  );
}

export const CATEGORIES: Category[] = [
  "Indian Standards",
  "Testing & Safety",
  "Certification",
  "Approvals & Licences",
];

/** Indicative cost totals per requirement category. */
export function costByCategory(
  requirements: Requirement[],
): { category: Category; count: number; min: number; max: number }[] {
  return CATEGORIES.map((category) => {
    const items = requirements.filter((r) => r.category === category);
    const { min, max } = totalCost(items);
    return { category, count: items.length, min, max };
  });
}

/** A 0–100 readiness score derived from requirement statuses. */
export function complianceScore(
  requirements: Requirement[],
  tracking?: Record<string, string>,
): number {
  const active = requirements.filter((r) => r.status !== "Not Applicable");
  if (!active.length) return 0;
  const weight = (r: Requirement) => {
    const t = tracking?.[r.id];
    if (t === "Completed") return 1;
    if (t === "In Progress") return 0.5;
    if (t === "Not Applicable") return 1;
    if (t) return 0;
    // No manual tracking yet — fall back to how confidently it was identified.
    return r.status === "Needs Verification" ? 0.25 : 0;
  };
  return Math.round((active.reduce((a, r) => a + weight(r), 0) / active.length) * 100);
}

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
