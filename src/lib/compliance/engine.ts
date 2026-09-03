import { analyzeAssessment } from "./analyze.functions";
import type { AnalysisResult, Assessment } from "./types";

/**
 * Single entry point for compliance analysis.
 *
 * The browser never talks to Gemini directly — this calls a server function
 * which holds the API key and returns a validated `AnalysisResult`.
 */
export async function analyzeCompliance(assessment: Assessment): Promise<AnalysisResult> {
  try {
    return await analyzeAssessment({ data: assessment });
  } catch (err) {
    throw new Error(friendlyMessage(err));
  }
}

function friendlyMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : "";
  if (!raw || /fetch|network|failed to fetch/i.test(raw))
    return "Network problem while contacting the analysis service. Please retry.";
  if (raw.length > 200) return "Unable to generate recommendations right now. Please retry.";
  return raw;
}

/** Explainability signals shown on the Results page. */
export function matchingSignals(a: Assessment): string[] {
  return [
    `Product category considered — ${a.product}`,
    `Material considered — ${a.material}`,
    `Intended use considered — ${a.intendedUse}`,
    `Industry considered — ${a.industry}`,
    `Location considered — ${a.city}, ${a.state}`,
    `Business stage considered — ${a.businessStage}`,
    a.documentName
      ? `Uploaded specification considered — ${a.documentName}`
      : "Official source references considered",
  ];
}
