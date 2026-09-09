import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type {
  AnalysisResult,
  Assessment,
  Category,
  Confidence,
  CostBasis,
  Requirement,
  Status,
} from "./types";

const COST_BASES: CostBasis[] = [
  "Official Fee",
  "Published Fee",
  "Estimated Testing Cost",
  "Market Estimate",
  "Needs Verification",
];

function toAmount(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v) && v > 0) return Math.round(v);
  if (typeof v === "string") {
    const n = Number(v.replace(/[^0-9.]/g, ""));
    if (Number.isFinite(n) && n > 0) return Math.round(n);
  }
  return null;
}

const AssessmentSchema = z.object({
  businessType: z.string().min(1),
  industry: z.string().min(1),
  product: z.string().min(1),
  material: z.string().min(1),
  quantity: z.string().min(1),
  intendedUse: z.string().min(1),
  state: z.string().min(1),
  city: z.string().min(1),
  businessStage: z.string().min(1),
  documentText: z.string().optional(),
  documentName: z.string().optional(),
});

const CATEGORIES: Category[] = [
  "Indian Standards",
  "Testing & Safety",
  "Certification",
  "Approvals & Licences",
];
const STATUSES: Status[] = [
  "Applicable",
  "Potentially Applicable",
  "Needs Verification",
  "Not Applicable",
];

const ModelSchema = z.object({
  summary: z.string().default(""),
  requirements: z
    .array(
      z.object({
        category: z.string(),
        name: z.string(),
        status: z.string().optional(),
        applicability: z.string().optional(),
        whyItMatches: z.string().optional(),
        authority: z.string().optional(),
        source: z.string().optional(),
        nextAction: z.string().optional(),
        confidence: z.string().optional(),
        estimatedCostMin: z.union([z.number(), z.string(), z.null()]).optional(),
        estimatedCostMax: z.union([z.number(), z.string(), z.null()]).optional(),
        costCurrency: z.string().optional(),
        costConfidence: z.string().optional(),
        costBasis: z.string().optional(),
      }),
    )
    .default([]),
  warnings: z.array(z.string()).default([]),
  verificationRequired: z.array(z.string()).default([]),
});

const OFFICIAL_SUFFIXES = [".gov.in", ".nic.in", ".org.in", "manakonline.in", "nabl-india.org"];

function safeSource(url: string | undefined): string {
  if (!url) return "";
  try {
    const u = new URL(url.trim());
    if (u.protocol !== "https:") return "";
    const host = u.hostname.toLowerCase();
    return OFFICIAL_SUFFIXES.some((s) => host === s || host.endsWith(s)) ? u.toString() : "";
  } catch {
    return "";
  }
}

const RANK: Record<Status, number> = {
  Applicable: 0,
  "Potentially Applicable": 1,
  "Needs Verification": 2,
  "Not Applicable": 3,
};
const CONF_RANK: Record<Confidence, number> = { High: 0, Medium: 1, Low: 2 };

function slug(s: string, i: number) {
  return `${s.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}-${i}`;
}

function extractJson(raw: string): unknown {
  const cleaned = raw.replace(/^\s*```(?:json)?/i, "").replace(/```\s*$/, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end <= start) throw new Error("invalid-json");
    return JSON.parse(cleaned.slice(start, end + 1));
  }
}

export function adaptModelOutput(raw: string, assessment: Assessment): AnalysisResult {
  const parsed = ModelSchema.parse(extractJson(raw));

  const requirements: Requirement[] = parsed.requirements
    .filter((r) => r.name?.trim())
    .map((r, i) => {
      const category = (CATEGORIES.find((c) => c === r.category) ?? "Indian Standards") as Category;
      const source = safeSource(r.source);
      let status = (STATUSES.find((s) => s === r.status) ?? "Needs Verification") as Status;
      // No official source => never present as fully confirmed.
      if (!source && status === "Applicable") status = "Potentially Applicable";
      const confidence = ((["High", "Medium", "Low"] as Confidence[]).find(
        (c) => c === r.confidence,
      ) ?? "Medium") as Confidence;
      const rawMin = toAmount(r.estimatedCostMin);
      const rawMax = toAmount(r.estimatedCostMax);
      const min = status === "Not Applicable" ? null : rawMin;
      const max = status === "Not Applicable" ? null : (rawMax ?? rawMin);
      const costConf = ((["High", "Medium", "Low"] as Confidence[]).find(
        (c) => c === r.costConfidence,
      ) ?? "Low") as Confidence;
      const basis = (COST_BASES.find((b) => b === r.costBasis) ?? "Market Estimate") as CostBasis;
      return {
        id: slug(r.name, i),
        category,
        name: r.name.trim(),
        status,
        description: r.applicability?.trim() || "Applicability to be confirmed with the authority.",
        whyItMatches: r.whyItMatches?.trim() || "Matched on the product, material and intended use provided.",
        authority: r.authority?.trim() || "Authority verification required",
        sourceUrl: source,
        nextAction: r.nextAction?.trim() || "Verify applicability with the relevant authority.",
        confidence,
        estimatedCostMin: min,
        estimatedCostMax: max,
        costCurrency: "INR",
        costConfidence: costConf,
        costBasis: min === null ? "Needs Verification" : basis,
      };
    })
    .sort((a, b) => RANK[a.status] - RANK[b.status] || CONF_RANK[a.confidence] - CONF_RANK[b.confidence]);

  if (requirements.length === 0) throw new Error("empty-requirements");

  const nextSteps = requirements
    .filter((r) => r.status !== "Not Applicable")
    .slice(0, 6)
    .map((r) => `${r.name}: ${r.nextAction}`);

  return {
    assessment,
    summary: parsed.summary.trim(),
    requirements,
    nextSteps,
    warnings: parsed.warnings.filter(Boolean),
    verificationRequired: parsed.verificationRequired.filter(Boolean),
    generatedAt: new Date().toISOString(),
  };
}

export const analyzeAssessment = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => AssessmentSchema.parse(data))
  .handler(async ({ data }): Promise<AnalysisResult> => {
    const { generateComplianceJson, ComplianceAIError } = await import("./gemini.server");
    let raw: string;
    try {
      raw = await generateComplianceJson(data as Assessment);
    } catch (err) {
      if (err instanceof ComplianceAIError) throw new Error(err.message);
      console.error("Gemini call failed", err);
      throw new Error("Unable to generate recommendations right now. Please retry.");
    }

    try {
      return adaptModelOutput(raw, data as Assessment);
    } catch (err) {
      console.error("Failed to parse AI response", err, raw.slice(0, 500));
      throw new Error("The AI response could not be read. Please retry.");
    }
  });
