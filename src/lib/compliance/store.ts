import { DEFAULT_ASSESSMENT, type AnalysisResult, type Assessment } from "./types";

const A_KEY = "cn.assessment";
const R_KEY = "cn.result";
const SAVED_KEY = "cn.saved";

export function saveAssessment(a: Assessment) {
  if (typeof window !== "undefined") sessionStorage.setItem(A_KEY, JSON.stringify(a));
}

export function loadAssessment(): Assessment {
  if (typeof window === "undefined") return DEFAULT_ASSESSMENT;
  const raw = sessionStorage.getItem(A_KEY);
  if (!raw) return DEFAULT_ASSESSMENT;
  try {
    return { ...DEFAULT_ASSESSMENT, ...(JSON.parse(raw) as Assessment) };
  } catch {
    return DEFAULT_ASSESSMENT;
  }
}

export function saveResult(r: AnalysisResult) {
  if (typeof window !== "undefined") sessionStorage.setItem(R_KEY, JSON.stringify(r));
}

export function loadResult(): AnalysisResult | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(R_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AnalysisResult;
  } catch {
    return null;
  }
}

/* ---------- Saved results (lightweight local library) ---------- */

export type SavedResult = { id: string; title: string; savedAt: string; result: AnalysisResult };

export function listSavedResults(): SavedResult[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) ?? "[]") as SavedResult[];
  } catch {
    return [];
  }
}

export function saveToLibrary(result: AnalysisResult): SavedResult {
  const entry: SavedResult = {
    id: `${Date.now()}`,
    title: `${result.assessment.product} — ${result.assessment.city}, ${result.assessment.state}`,
    savedAt: new Date().toISOString(),
    result,
  };
  if (typeof window !== "undefined") {
    const next = [entry, ...listSavedResults()].slice(0, 20);
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  }
  return entry;
}

export function openSavedResult(id: string): boolean {
  const entry = listSavedResults().find((s) => s.id === id);
  if (!entry) return false;
  saveAssessment(entry.result.assessment);
  saveResult(entry.result);
  return true;
}

export function deleteSavedResult(id: string) {
  if (typeof window === "undefined") return;
  const next = listSavedResults().filter((s) => s.id !== id);
  localStorage.setItem(SAVED_KEY, JSON.stringify(next));
}
