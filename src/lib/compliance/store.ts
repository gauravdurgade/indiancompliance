import { DEFAULT_ASSESSMENT, type AnalysisResult, type Assessment } from "./types";

const A_KEY = "cn.assessment";
const R_KEY = "cn.result";

export function saveAssessment(a: Assessment) {
  if (typeof window !== "undefined") sessionStorage.setItem(A_KEY, JSON.stringify(a));
}

export function loadAssessment(): Assessment {
  if (typeof window === "undefined") return DEFAULT_ASSESSMENT;
  const raw = sessionStorage.getItem(A_KEY);
  return raw ? (JSON.parse(raw) as Assessment) : DEFAULT_ASSESSMENT;
}

export function saveResult(r: AnalysisResult) {
  if (typeof window !== "undefined") sessionStorage.setItem(R_KEY, JSON.stringify(r));
}

export function loadResult(): AnalysisResult | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(R_KEY);
  return raw ? (JSON.parse(raw) as AnalysisResult) : null;
}
