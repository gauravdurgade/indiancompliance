import type { AnalysisResult, Assessment } from "@/lib/compliance/types";
import { STANDARD_PROFILES, type PrimaryStandard, type StandardProfile } from "./dataset";

export type MatchedProfile = {
  profile: StandardProfile;
  triggers: string[];
  score: number;
};

export type VersionWarning = { cited: string; current: string; number: string };

function haystack(a: Assessment, extra = ""): string {
  return [a.product, a.material, a.intendedUse, a.industry, a.businessType, a.documentText, extra]
    .filter(Boolean)
    .join(" \n ")
    .toLowerCase();
}

/**
 * Semantic-style matching (prototype): scores each demo profile by weighted
 * concept hits across product, material, use, industry and requirement text.
 */
export function matchProfiles(a: Assessment, extra = ""): MatchedProfile[] {
  const text = haystack(a, extra);
  const out: MatchedProfile[] = [];
  for (const profile of STANDARD_PROFILES) {
    const triggers = profile.keywords.filter((k) => new RegExp(`\\b${k}\\b`).test(text));
    if (triggers.length && a.industry?.toLowerCase().includes(profile.industry.toLowerCase())) triggers.push(profile.industry);
    if (!triggers.length) continue;
    const score = Math.min(99, 55 + triggers.length * 12);
    out.push({ profile, triggers: [...new Set(triggers)], score });
  }
  return out.sort((x, y) => y.score - x.score).slice(0, 2);
}

export function relevanceOf(p: PrimaryStandard, m: MatchedProfile): number {
  return Math.round(Math.min(99, (p.relevance + m.score) / 2 + 4));
}

/** Detects older versions cited in AI output or tender text (e.g. IS 14543:2004). */
export function versionWarnings(result: AnalysisResult | null, extra = ""): VersionWarning[] {
  const text = [
    extra,
    result?.assessment.documentText ?? "",
    ...(result?.requirements ?? []).map((r) => `${r.name} ${r.description}`),
  ].join(" ");
  const warnings: VersionWarning[] = [];
  for (const prof of STANDARD_PROFILES) {
    for (const p of prof.primaries) {
      if (!p.previous) continue;
      const prevEsc = p.previous.replace(/[()]/g, "\\$&").replace(/\s+/g, "\\s*");
      if (new RegExp(prevEsc, "i").test(text)) {
        warnings.push({ cited: p.previous, current: p.version, number: p.number });
      }
    }
  }
  return warnings;
}
