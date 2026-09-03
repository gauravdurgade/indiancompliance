/**
 * Optional prototype-level specification document handling.
 *
 * Text files are read directly. For PDFs we attempt a lightweight text scrape of
 * uncompressed content streams; when that is not possible the analysis simply
 * continues with the file name as context. Upload failures never block the flow.
 */
export type ExtractedDocument = { name: string; text: string; extracted: boolean };

export async function extractDocumentText(file: File): Promise<ExtractedDocument> {
  const base = { name: file.name, text: "", extracted: false };
  try {
    if (file.type.startsWith("text/") || /\.(txt|md|csv)$/i.test(file.name)) {
      const text = (await file.text()).slice(0, 8000);
      return { name: file.name, text, extracted: text.trim().length > 0 };
    }

    const buf = new Uint8Array(await file.arrayBuffer());
    const raw = new TextDecoder("latin1").decode(buf);
    const chunks = [...raw.matchAll(/\(([^()\\]{2,})\)\s*Tj/g)].map((m) => m[1]);
    const text = chunks.join(" ").replace(/\s+/g, " ").trim().slice(0, 8000);
    if (text.length > 40) return { name: file.name, text, extracted: true };
    return base;
  } catch {
    return base;
  }
}
