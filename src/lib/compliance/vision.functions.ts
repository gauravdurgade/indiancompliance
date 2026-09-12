import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export type ImageExtraction = {
  description: string;
  product: string;
  material: string;
  intendedUse: string;
  industry: string;
  quantity: string;
};

const InputSchema = z.object({
  base64: z.string().min(32),
  mime: z.enum(["image/jpeg", "image/jpg", "image/png"]),
  name: z.string().optional(),
});

const OutSchema = z.object({
  description: z.string().default(""),
  product: z.string().default(""),
  material: z.string().default(""),
  intendedUse: z.string().default(""),
  industry: z.string().default(""),
  quantity: z.string().default(""),
});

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

export const analyzeProductImage = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => InputSchema.parse(data))
  .handler(async ({ data }): Promise<ImageExtraction> => {
    const { describeProductImage } = await import("./vision.server");
    const { ComplianceAIError } = await import("./gemini.server");
    let raw: string;
    try {
      raw = await describeProductImage(data.base64, data.mime === "image/jpg" ? "image/jpeg" : data.mime);
    } catch (err) {
      if (err instanceof ComplianceAIError) throw new Error(err.message);
      console.error("Vision call failed", err);
      throw new Error("Unable to read the image right now. Please retry or enter details manually.");
    }

    try {
      const parsed = OutSchema.parse(extractJson(raw));
      return {
        description: parsed.description.trim(),
        product: parsed.product.trim(),
        material: parsed.material.trim(),
        intendedUse: parsed.intendedUse.trim(),
        industry: parsed.industry.trim(),
        quantity: parsed.quantity.trim(),
      };
    } catch (err) {
      console.error("Failed to parse vision response", err, raw.slice(0, 300));
      throw new Error("The image could not be understood. Please enter the product details manually.");
    }
  });
