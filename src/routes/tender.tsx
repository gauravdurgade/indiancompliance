import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FileText, Loader2, Plus, Sparkles, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { clearLinkedProduct } from "@/lib/company/store";
import { extractDocumentText, isImageFile, readImageDataUrl } from "@/lib/compliance/document";
import { saveAssessment } from "@/lib/compliance/store";
import { DEFAULT_ASSESSMENT } from "@/lib/compliance/types";
import { analyzeProductImage } from "@/lib/compliance/vision.functions";
import { SAMPLE_TENDERS } from "@/lib/standards/dataset";
import { matchProfiles } from "@/lib/standards/engine";
import { loadOfficer, recordTender } from "@/lib/standards/store";

export const Route = createFileRoute("/tender")({
  head: () => ({
    meta: [
      { title: "Tender Specification Analysis — PRAMAN" },
      { name: "description", content: "Upload tender documents, extract procurement requirements and get applicable Indian Standards." },
      { property: "og:title", content: "Tender Specification Analysis — PRAMAN" },
      { property: "og:description", content: "Extract tender requirements and map them to Indian Standards." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TenderPage,
});

const GROUPS = ["Product", "Technical", "Performance", "Safety", "Testing", "Certification", "Other"] as const;
type Group = (typeof GROUPS)[number];
type Req = { id: number; group: Group; text: string };

const RULES: [Group, RegExp][] = [
  ["Product", /^(product|item|material)\s*:/i],
  ["Certification", /\b(bis|isi|licen[cs]e|certif|fssai|hallmark|crs|conform to is|is \d+)|प्रमाण|लाइसेंस|बीआईएस/i],
  ["Testing", /\b(test|tested|nabl|laborator|sample|inspection|assay)|परीक्षण|जांच|जाँच/i],
  ["Safety", /\b(safe|flame|insulat|impact|penetration|hazard|pathogen|tamper)|सुरक्षा|सुरक्षित/i],
  ["Performance", /\b(strength|withstand|shelf life|setting time|efficien|capacity|performance|mpa|shall meet|lumen|life\b|hours)|क्षमता|प्रदर्शन|दक्षता/i],
  ["Technical", /\b(material|weight|dimension|size|grade|colour|color|temperature|hdpe|pet|mm|kg|litre|ph|dissolved|\d+\s*(w|v|k|hz)\b|base|b22|e27|voltage|watt)|वाट|तापमान|वोल्ट|बेस|आकार/i],
  ["Product", /\b(item|product|supply|nos|units|bottles|bags|mt\b|bulb|led|lamp|helmet)|बल्ब|उत्पाद|चाहिए/i],
];

function classify(text: string): Req[] {
  let id = 0;
  return text
    .split(/\n|(?<=[.।])\s+(?=\S)/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2)
    .slice(0, 40)
    .map((s) => ({ id: id++, text: s, group: (RULES.find(([, r]) => r.test(s))?.[0] ?? "Other") as Group }));
}

function TenderPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [reqs, setReqs] = useState<Req[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [lang, setLang] = useState<"English" | "Hindi">(() => (loadOfficer().language === "Hindi" ? "Hindi" : "English"));

  const load = (t: string, text: string, n: string) => { setTitle(t); setReqs(classify(text)); setNote(n); };

  const onFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      if (isImageFile(file)) {
        const dataUrl = await readImageDataUrl(file);
        const mime = /png/i.test(file.type) || /\.png$/i.test(file.name) ? "image/png" : "image/jpeg";
        const info = await analyzeProductImage({ data: { base64: dataUrl.split(",")[1] ?? "", mime, name: file.name } });
        const text = [
          info.product && `Product: ${info.product}`,
          info.material && `Material: ${info.material}`,
          info.intendedUse && `Intended use: ${info.intendedUse}`,
          info.quantity && `Quantity: ${info.quantity}`,
          info.description,
        ].filter(Boolean).join("\n");
        load(file.name, text, "Requirements extracted from the image by AI — please review.");
      } else if (/\.(docx?|rtf)$/i.test(file.name)) {
        setFailed(file.name);
      } else {
        const doc = await extractDocumentText(file);
        if (doc.extracted) { setFailed(null); load(file.name, doc.text, "Requirements extracted from your document — please review and edit."); }
        else setFailed(file.name);
      }
    } catch {
      setFailed(file.name);
    } finally {
      setBusy(false);
    }
  };

  const update = (id: number, patch: Partial<Req>) => setReqs((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const analyze = () => {
    const byGroup = (g: Group) => reqs.filter((r) => r.group === g).map((r) => r.text);
    const all = reqs.map((r) => `[${r.group}] ${r.text}`).join("\n");
    const product = byGroup("Product")[0] ?? title;
    const base = { ...DEFAULT_ASSESSMENT, industry: "", businessType: "", product: product.slice(0, 120), material: byGroup("Technical")[0]?.slice(0, 120) ?? "As per tender", intendedUse: "Government procurement", quantity: "As per tender" };
    const industry = matchProfiles(base, all)[0]?.profile.industry ?? "General";
    const langNote = lang === "Hindi" ? `\nInput language: Hindi. Understand the Hindi text semantically as procurement requirements and respond entirely in English.` : "";
    saveAssessment({ ...base, industry, businessType: "Procurement (tender)", documentName: title, documentText: `TENDER REQUIREMENTS\n${all}${langNote}`.slice(0, 8000) });
    recordTender({ title, analyzedAt: new Date().toISOString(), requirements: reqs.length });
    clearLinkedProduct();
    void navigate({ to: "/analysis" });
  };

  return (
    <DashboardLayout title="Tender Analysis" subtitle="Tender document → requirement extraction → Indian Standards">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="elevated-card flex cursor-pointer flex-col items-center justify-center gap-2 border-dashed p-6 text-center hover:border-saffron/50">
          {busy ? <Loader2 className="size-6 animate-spin text-saffron" /> : <Upload className="size-6 text-saffron" />}
          <span className="font-semibold text-foreground">Upload tender / specification</span>
          <span className="text-xs text-muted-foreground">PDF · DOC/DOCX · TXT · CSV · JPG/PNG</span>
          <input type="file" className="hidden" accept=".pdf,.doc,.docx,.txt,.csv,.jpg,.jpeg,.png" onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }} />
          <span className="mt-2 flex items-center gap-2 text-xs text-foreground" onClick={(e) => e.preventDefault()}>
            Input Language:
            <select aria-label="Input language" value={lang} onChange={(e) => setLang(e.target.value as "English" | "Hindi")} className="rounded-lg border border-input bg-background px-2 py-1 text-xs">
              <option>English</option>
              <option>Hindi</option>
            </select>
          </span>
        </label>
        {failed && (
          <div role="alert" className="md:col-span-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <p className="font-semibold">Unable to extract text from this document.</p>
            <p className="mt-0.5 text-xs">{failed} — try a text-based PDF, TXT or CSV, or use a demo sample.</p>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => setFailed(null)} className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground">Retry</button>
              <button type="button" onClick={() => { const s = SAMPLE_TENDERS[0]!; setFailed(null); load(s.title, s.text, `DEMO sample tender — ${s.department}.`); }} className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground">Use demo sample</button>
            </div>
          </div>
        )}
        <div className="elevated-card p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Or pick a sample tender (demo)</p>
          <div className="mt-3 space-y-2">
            {SAMPLE_TENDERS.map((t) => (
              <button key={t.id} type="button" onClick={() => load(t.title, t.text, `DEMO sample tender — ${t.department}.`)} className="flex w-full items-start gap-2 rounded-xl border border-border bg-surface px-3 py-2.5 text-left text-sm hover:border-brand/40">
                <FileText className="mt-0.5 size-4 shrink-0 text-brand" />
                <span className="font-medium text-foreground">{t.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {reqs.length > 0 && (
        <section className="mt-6 space-y-4">
          {note && <p className="rounded-xl border border-saffron/35 bg-saffron/10 px-4 py-2.5 text-sm text-foreground">{note}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-foreground">Extracted requirements — {title}</h2>
            <button type="button" onClick={() => setReqs((r) => [...r, { id: Date.now(), group: "Other", text: "" }])} className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium hover:bg-accent">
              <Plus className="size-4" /> Add requirement
            </button>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {GROUPS.map((g) => {
              const items = reqs.filter((r) => r.group === g);
              if (!items.length) return null;
              return (
                <div key={g} className="elevated-card p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand">{g} ({items.length})</p>
                  <div className="mt-2 space-y-2">
                    {items.map((r) => (
                      <div key={r.id} className="flex gap-2">
                        <input value={r.text} maxLength={300} onChange={(e) => update(r.id, { text: e.target.value })} className="min-w-0 flex-1 rounded-lg border border-input bg-background px-2.5 py-1.5 text-sm" />
                        <select value={r.group} onChange={(e) => update(r.id, { group: e.target.value as Group })} className="rounded-lg border border-input bg-background px-1.5 text-xs" aria-label="Group">
                          {GROUPS.map((x) => <option key={x}>{x}</option>)}
                        </select>
                        <button type="button" aria-label="Remove" onClick={() => setReqs((all) => all.filter((x) => x.id !== r.id))} className="rounded-lg p-1.5 text-muted-foreground hover:text-danger">
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          <button type="button" onClick={analyze} disabled={!reqs.some((r) => r.text.trim())} className="btn-primary-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60">
            <Sparkles className="size-4" /> Analyze Tender Requirements
          </button>
        </section>
      )}
    </DashboardLayout>
  );
}
