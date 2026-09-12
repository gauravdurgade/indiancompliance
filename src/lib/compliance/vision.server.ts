/**
 * Server-only image understanding for the optional IMAGE upload option.
 *
 * Uses the same Gemini configuration as the compliance engine
 * (GEMINI_API_KEY direct, otherwise LOVABLE_API_KEY gateway).
 * The API key never leaves the server.
 */
import { ComplianceAIError } from "./gemini.server";

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const GOOGLE_MODEL = "gemini-2.5-flash";
const GATEWAY_MODEL = "google/gemini-3.7-flash";

export type VisionExtraction = {
  description: string;
  product?: string;
  material?: string;
  intendedUse?: string;
  industry?: string;
  quantity?: string;
};

const VISION_PROMPT = `You are helping a compliance-discovery tool understand a product from a photo or a photographed/scanned specification sheet.

Look at the image and extract only what you can genuinely observe or read. Never invent details.

Respond with STRICT JSON only (no markdown fences):
{
  "description": string,   // 2-5 sentences describing the product, visible materials, labelling, markings, standards or text read from the image
  "product": string,       // short product name, or "" if unclear
  "material": string,      // primary material, or "" if unclear
  "intendedUse": string,   // likely intended use, or "" if unclear
  "industry": string,      // best-fit industry, or "" if unclear
  "quantity": string       // any quantity/pack size visible, or ""
}`;

function messageFor(status: number): string {
  if (status === 429) return "The AI service is busy right now. Please retry in a few seconds.";
  if (status === 402) return "AI credits for this workspace are exhausted.";
  if (status === 401 || status === 403)
    return "The AI service is not configured correctly. Please check the API key configuration.";
  return "Unable to read the image right now. Please retry or enter the details manually.";
}

async function callGoogleDirect(key: string, base64: string, mime: string): Promise<string> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GOOGLE_MODEL}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: VISION_PROMPT }, { inlineData: { mimeType: mime, data: base64 } }],
          },
        ],
        generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
      }),
    },
  );
  if (!res.ok) {
    console.error(`Vision request failed [${res.status}]: ${await res.text()}`);
    throw new ComplianceAIError(messageFor(res.status), res.status);
  }
  const json = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  return json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
}

async function callGateway(key: string, base64: string, mime: string): Promise<string> {
  const res = await fetch(GATEWAY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
    body: JSON.stringify({
      model: GATEWAY_MODEL,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: VISION_PROMPT },
            { type: "image_url", image_url: { url: `data:${mime};base64,${base64}` } },
          ],
        },
      ],
    }),
  });
  if (!res.ok) {
    console.error(`Vision gateway request failed [${res.status}]: ${await res.text()}`);
    throw new ComplianceAIError(messageFor(res.status), res.status);
  }
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return json.choices?.[0]?.message?.content ?? "";
}

export async function describeProductImage(base64: string, mime: string): Promise<string> {
  const googleKey = process.env["GEMINI_API_KEY"];
  if (googleKey) return callGoogleDirect(googleKey, base64, mime);

  const lovableKey = process.env["LOVABLE_API_KEY"];
  if (lovableKey) return callGateway(lovableKey, base64, mime);

  throw new ComplianceAIError(
    "AI is not configured. Add a GEMINI_API_KEY to the environment to enable image analysis.",
    401,
  );
}
