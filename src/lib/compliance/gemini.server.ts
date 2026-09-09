import type { Assessment } from "./types";

/**
 * Server-only Gemini access layer.
 *
 * Two supported configurations:
 *  1. GEMINI_API_KEY  — calls Google Generative Language API directly.
 *  2. LOVABLE_API_KEY — calls Gemini through the Lovable AI Gateway (default).
 *
 * The API key never leaves the server.
 */

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const GOOGLE_MODEL = "gemini-2.5-flash";
const GATEWAY_MODEL = "google/gemini-3.7-flash";

export class ComplianceAIError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

export function buildPrompt(a: Assessment): string {
  const doc = a.documentText?.trim()
    ? `\nExtracted text from the uploaded specification document "${a.documentName ?? "specification"}" (may be partial, treat as supporting context only):\n"""\n${a.documentText.slice(0, 6000)}\n"""\n`
    : "";

  return `Analyse the following Indian business/product profile and identify compliance requirements.

Business type: ${a.businessType}
Industry: ${a.industry}
Product / service: ${a.product}
Material: ${a.material}
Intended use: ${a.intendedUse}
Quantity / scale: ${a.quantity}
State: ${a.state}
City: ${a.city}
Business stage: ${a.businessStage}
${doc}
Reason step by step internally: extract product attributes, connect Product -> Material -> Standards -> Testing -> Certification -> Approvals, then rank the requirements by relevance to THIS profile.

Return between 8 and 14 requirements spread across the four categories where relevant.`;
}

export const SYSTEM_PROMPT = `You are Compliance Navigator, an Indian standards and regulatory-discovery assistant used for preliminary compliance discovery.

CRITICAL ACCURACY RULES:
- Never invent BIS/IS numbers, licences, certifications, authorities, regulations or URLs.
- Only state an IS number or scheme name when you are confident it genuinely exists; otherwise describe the requirement generically (e.g. "BIS product standard for <material> food-contact containers") and set status "Needs Verification".
- Only give a "source" URL when it is an official government/authority domain you are confident about (bis.gov.in, manakonline.in, fssai.gov.in, foscos.fssai.gov.in, cpcb.nic.in, eprplastic.cpcb.gov.in, nsws.gov.in, consumeraffairs.nic.in, cgwa-noc.gov.in, state pollution control board sites, other *.gov.in / *.nic.in portals). Never use blogs, aggregators or invented deep links. If unsure, return an empty string "" for source.
- Distinguish source-backed facts from AI interpretation in "whyItMatches".
- Confidence is a RELEVANCE indicator, never legal certainty.

COST RULES:
- Give an INDICATIVE cost RANGE in Indian Rupees (plain numbers, no symbols or commas) for every requirement that is Applicable or Potentially Applicable.
- estimatedCostMin/estimatedCostMax must be a realistic range, never a single exact figure presented as an official price.
- costBasis must honestly reflect where the figure comes from. Use "Official Fee" or "Published Fee" ONLY when you are confident of a genuinely published authority fee; otherwise use "Estimated Testing Cost" or "Market Estimate".
- If you cannot estimate responsibly, set estimatedCostMin and estimatedCostMax to null and costBasis to "Needs Verification".
- costConfidence reflects confidence in the cost figure only.

Respond with STRICT JSON only (no markdown fences), matching exactly:
{
  "summary": string,
  "requirements": [
    {
      "category": "Indian Standards" | "Testing & Safety" | "Certification" | "Approvals & Licences",
      "name": string,
      "status": "Applicable" | "Potentially Applicable" | "Needs Verification" | "Not Applicable",
      "applicability": string,
      "whyItMatches": string,
      "authority": string,
      "source": string,
      "nextAction": string,
      "confidence": "High" | "Medium" | "Low",
      "estimatedCostMin": number | null,
      "estimatedCostMax": number | null,
      "costCurrency": "INR",
      "costConfidence": "High" | "Medium" | "Low",
      "costBasis": "Official Fee" | "Published Fee" | "Estimated Testing Cost" | "Market Estimate" | "Needs Verification"
    }
  ],
  "warnings": string[],
  "verificationRequired": string[]
}`;

async function callGoogleDirect(key: string, prompt: string): Promise<string> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GOOGLE_MODEL}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
      }),
    },
  );
  if (!res.ok) {
    const body = await res.text();
    console.error(`Gemini request failed [${res.status}]: ${body}`);
    throw new ComplianceAIError(geminiMessage(res.status), res.status);
  }
  const json = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  return json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
}

async function callGateway(key: string, prompt: string): Promise<string> {
  const res = await fetch(GATEWAY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
    body: JSON.stringify({
      model: GATEWAY_MODEL,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    console.error(`Gemini gateway request failed [${res.status}]: ${body}`);
    throw new ComplianceAIError(geminiMessage(res.status), res.status);
  }
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return json.choices?.[0]?.message?.content ?? "";
}

function geminiMessage(status: number): string {
  if (status === 429) return "The AI service is busy right now. Please retry in a few seconds.";
  if (status === 402)
    return "AI credits for this workspace are exhausted. Add credits to continue generating recommendations.";
  if (status === 401 || status === 403)
    return "The AI service is not configured correctly. Please check the API key configuration.";
  return "Unable to generate recommendations right now. Please retry.";
}

/** Returns the raw model text (expected to be JSON). */
export async function generateComplianceJson(assessment: Assessment): Promise<string> {
  const prompt = buildPrompt(assessment);
  const googleKey = process.env["GEMINI_API_KEY"];
  if (googleKey) return callGoogleDirect(googleKey, prompt);

  const lovableKey = process.env["LOVABLE_API_KEY"];
  if (lovableKey) return callGateway(lovableKey, prompt);

  throw new ComplianceAIError(
    "AI is not configured. Add a GEMINI_API_KEY to the environment to enable analysis.",
    401,
  );
}
