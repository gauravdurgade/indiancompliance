/**
 * Optional prototype-level specification document handling.
 *
 * Text files are read directly. For PDFs we attempt a lightweight text scrape of
 * uncompressed content streams; when that is not possible the analysis simply
 * continues with the file name as context. Upload failures never block the flow.
 */
export type ExtractedDocument = { name: string; text: string; extracted: boolean };

/** True for the optional IMAGE upload option (JPG / JPEG / PNG only). */
export function isImageFile(file: File): boolean {
  return /^image\/(jpeg|jpg|png)$/i.test(file.type) || /\.(jpe?g|png)$/i.test(file.name);
}

/** Reads an image file as a base64 data URL (used for preview + AI vision). */
export function readImageDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("read-failed"));
    reader.readAsDataURL(file);
  });
}

export async function extractDocumentText(file: File): Promise<ExtractedDocument> {
  const base = { name: file.name, text: "", extracted: false };
  try {
    if (file.type.startsWith("text/") || /\.(txt|md|csv)$/i.test(file.name)) {
      const text = (await file.text()).slice(0, 8000);
      return { name: file.name, text, extracted: text.trim().length > 0 };
    }

    const buf = new Uint8Array(await file.arrayBuffer());
    if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
      try {
        const pdfjs = await import("pdfjs-dist");
        const workerUrl = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
        const pdf = await pdfjs.getDocument({ data: buf.slice() }).promise;
        const lines: string[] = [];
        for (let p = 1; p <= Math.min(pdf.numPages, 30); p++) {
          const content = await (await pdf.getPage(p)).getTextContent();
          let line = "";
          for (const item of content.items as { str?: string; hasEOL?: boolean }[]) {
            line += item.str ?? "";
            if (item.hasEOL) { lines.push(line); line = ""; }
          }
          if (line) lines.push(line);
        }
        const text = lines.map((l) => l.trim()).filter(Boolean).join("\n").slice(0, 8000);
        if (text.length > 0) return { name: file.name, text, extracted: true };
      } catch (err) {
        console.warn("PDF extraction failed", err);
      }
    }
    const raw = new TextDecoder("latin1").decode(buf);
    const chunks = [...raw.matchAll(/\(([^()\\]{2,})\)\s*Tj/g)].map((m) => m[1]);
    const text = chunks.join(" ").replace(/\s+/g, " ").trim().slice(0, 8000);
    if (text.length > 20) return { name: file.name, text, extracted: true };
    return base;
  } catch {
    return base;
  }
}
