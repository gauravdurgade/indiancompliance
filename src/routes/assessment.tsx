import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Briefcase, CheckCircle2, FileUp, Loader2, MapPin, Package, Paperclip, Search, X } from "lucide-react";
import { useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { extractDocumentText, isImageFile, readImageDataUrl } from "@/lib/compliance/document";
import { analyzeProductImage } from "@/lib/compliance/vision.functions";
import { loadAssessment, saveAssessment } from "@/lib/compliance/store";
import type { Assessment } from "@/lib/compliance/types";
import { loadOfficer } from "@/lib/standards/store";

type SpecKey = "category" | "dimensions" | "capacity" | "operating" | "performance" | "safety";
const SPEC_FIELDS: [SpecKey, string][] = [
  ["category", "Product category"],
  ["dimensions", "Dimensions"],
  ["capacity", "Capacity"],
  ["operating", "Operating conditions"],
  ["performance", "Performance requirements"],
  ["safety", "Safety requirements"],
];

export const Route = createFileRoute("/assessment")({
  head: () => ({
    meta: [
      { title: "New Assessment — PRAMAN" },
      { name: "description", content: "Tell us about your product to discover applicable compliance requirements." },
      { property: "og:title", content: "New Assessment — PRAMAN" },
      { property: "og:description", content: "Tell us about your product to discover applicable compliance requirements." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AssessmentPage,
});

type Field = {
  key: keyof Assessment;
  label: string;
  placeholder: string;
  helper?: string;
  options?: string[];
};

type Section = {
  id: string;
  title: string;
  description: string;
  icon: typeof Briefcase;
  fields: Field[];
};

const sections: Section[] = [
  {
    id: "business",
    title: "Business Information",
    description: "How you operate determines which licences and approvals apply.",
    icon: Briefcase,
    fields: [
      {
        key: "businessType",
        label: "Business Type",
        placeholder: "e.g. Manufacturing",
        options: ["Manufacturing", "Trading / Distribution", "Importer", "Service Provider", "E-commerce Seller"],
      },
      {
        key: "industry",
        label: "Industry",
        placeholder: "e.g. Food & Beverage",
        options: [
          "Food & Beverage",
          "Packaging",
          "Electronics",
          "Textiles",
          "Chemicals",
          "Pharmaceuticals",
          "Automotive",
          "Construction Materials",
        ],
      },
      {
        key: "businessStage",
        label: "Business Stage",
        placeholder: "e.g. Early Stage",
        helper: "Used to prioritise the order of your next actions.",
        options: ["Idea Stage", "Early Stage", "Growth Stage", "Established"],
      },
    ],
  },
  {
    id: "product",
    title: "Product Information",
    description: "Product, material and intended use drive the applicable standards and testing.",
    icon: Package,
    fields: [
      { key: "product", label: "Product / Service", placeholder: "e.g. PET Water Bottle" },
      { key: "material", label: "Material", placeholder: "e.g. PET" },
      {
        key: "intendedUse",
        label: "Intended Use",
        placeholder: "e.g. Drinking Water",
        helper: "Food contact, medical or child use changes the requirements significantly.",
      },
      { key: "quantity", label: "Quantity", placeholder: "e.g. 1000 units" },
    ],
  },
  {
    id: "location",
    title: "Location",
    description: "State and city determine local approvals and pollution control requirements.",
    icon: MapPin,
    fields: [
      { key: "state", label: "State", placeholder: "e.g. Maharashtra" },
      { key: "city", label: "City", placeholder: "e.g. Pune" },
    ],
  },
];

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 hover:border-primary/40 focus:border-primary focus:ring-2 focus:ring-ring/25";

function AssessmentPage() {
  const navigate = useNavigate();
  const [spec, setSpec] = useState<Record<SpecKey | "free", string>>({
    category: "", dimensions: "", capacity: "", operating: "", performance: "", safety: "", free: "",
  });
  const [form, setForm] = useState<Assessment>(() => loadAssessment());
  const [docStatus, setDocStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageNote, setImageNote] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [inputLang, setInputLang] = useState<"English" | "Hindi">(() => (loadOfficer().language === "Hindi" ? "Hindi" : "English"));

  const update =
    (key: keyof Assessment) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const sectionComplete = (s: Section) =>
    s.fields.every((f) => String(form[f.key] ?? "").trim().length > 0);

  const completed = sections.filter(sectionComplete).length + (form.documentName ? 1 : 0);
  const total = sections.length + 1;
  const progress = Math.round((completed / total) * 100);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setImageError(null);

    if (isImageFile(file)) {
      // 4th input option: IMAGE. The extracted description feeds the SAME
      // assessment fields / document context used by PDF, TXT and CSV.
      try {
        const dataUrl = await readImageDataUrl(file);
        setImagePreview(dataUrl);
        const base64 = dataUrl.split(",")[1] ?? "";
        const mime = /\.png$/i.test(file.name) || file.type === "image/png" ? "image/png" : "image/jpeg";
        const info = await analyzeProductImage({ data: { base64, mime, name: file.name } });
        setForm((f) => ({
          ...f,
          product: f.product?.trim() ? f.product : info.product || f.product,
          material: f.material?.trim() ? f.material : info.material || f.material,
          intendedUse: f.intendedUse?.trim() ? f.intendedUse : info.intendedUse || f.intendedUse,
          quantity: f.quantity?.trim() ? f.quantity : info.quantity || f.quantity,
          documentName: file.name,
          documentText: info.description || undefined,
        }));
        const missing = [
          !info.product && "product name",
          !info.material && "material",
          !info.intendedUse && "intended use",
        ].filter(Boolean);
        setDocStatus(`${file.name} — image analysed and used as extra context.`);
        setImageNote(
          missing.length
            ? `The image did not clearly show the ${missing.join(", ")}. Please enter or confirm those fields below.`
            : "Extracted details were filled in below — please review and confirm them before continuing.",
        );
      } catch (err) {
        setImagePreview((p) => p);
        setDocStatus(null);
        setImageNote(null);
        setImageError(
          err instanceof Error
            ? `${err.message} You can still fill the fields manually and continue.`
            : "The image could not be analysed. Please fill the fields manually and continue.",
        );
      }
      setUploading(false);
      e.target.value = "";
      return;
    }

    const doc = await extractDocumentText(file);
    setImagePreview(null);
    setImageNote(null);
    setForm((f) => ({ ...f, documentName: doc.name, documentText: doc.text || undefined }));
    setDocStatus(
      doc.extracted
        ? `${doc.name} — text extracted and will be used as extra context.`
        : `${doc.name} — attached. Text could not be extracted, analysis will continue without it.`,
    );
    setUploading(false);
  };

  const clearFile = () => {
    setForm((f) => ({ ...f, documentName: undefined, documentText: undefined }));
    setDocStatus(null);
    setImagePreview(null);
    setImageNote(null);
    setImageError(null);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const lines = SPEC_FIELDS.filter(([k]) => spec[k].trim()).map(([k, l]) => `${l}: ${spec[k].trim()}`);
    if (spec.free.trim()) lines.push(`Requirement: ${spec.free.trim()}`);
    if (lines.length && inputLang === "Hindi") lines.push("Input language: Hindi. Understand the Hindi text semantically as procurement requirements and respond entirely in English.");
    const specText = lines.length ? `TECHNICAL SPECIFICATION\n${lines.join("\n")}` : "";
    saveAssessment(
      specText
        ? { ...form, documentText: [specText, form.documentText].filter(Boolean).join("\n\n").slice(0, 8000) }
        : form,
    );
    void navigate({ to: "/analysis" });
  };

  return (
    <div className="app-canvas min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="fade-up">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Step 1 of 3 — Product profile
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            New Assessment
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Describe your product and operations. The more precise the details, the more accurately we
            can identify the Indian standards and compliance requirements that apply.
          </p>

          <div className="mt-6 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span>Form completeness</span>
              <span className="text-foreground">{progress}%</span>
            </div>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          {sections.map((s, si) => (
            <section
              key={s.id}
              className="card-shadow fade-up rounded-2xl border border-border bg-card p-6 sm:p-7"
              style={{ animationDelay: `${0.06 * si}s` }}
            >
              <div className="flex items-start gap-3.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent">
                  <s.icon className="size-4.5 text-primary" />
                </span>
                <div className="min-w-0">
                  <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                    {s.title}
                    {sectionComplete(s) && (
                      <CheckCircle2 className="size-4 text-success-foreground" aria-label="Section complete" />
                    )}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{s.description}</p>
                </div>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {s.fields.map((f) => (
                  <div key={f.key}>
                    <label htmlFor={f.key} className="mb-1.5 block text-sm font-medium text-foreground">
                      {f.label}
                    </label>
                    {f.options ? (
                      <select
                        id={f.key}
                        required
                        value={(form[f.key] as string) ?? ""}
                        onChange={update(f.key)}
                        className={inputClass}
                      >
                        <option value="" disabled>
                          Select {f.label.toLowerCase()}
                        </option>
                        {[...new Set([...(f.options ?? []), (form[f.key] as string) || ""])]
                          .filter(Boolean)
                          .map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                      </select>
                    ) : (
                      <input
                        id={f.key}
                        required
                        value={(form[f.key] as string) ?? ""}
                        onChange={update(f.key)}
                        placeholder={f.placeholder}
                        className={inputClass}
                      />
                    )}
                    {f.helper && (
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{f.helper}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}

          <section
            className="card-shadow fade-up rounded-2xl border border-border bg-card p-6 sm:p-7"
            style={{ animationDelay: "0.18s" }}
          >
            <div className="flex items-start gap-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent">
                <Paperclip className="size-4.5 text-primary" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-foreground">Documentation</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Optional. A specification sheet or product datasheet gives the analysis extra context.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-dashed border-input bg-surface p-5 transition-colors hover:border-primary/40">
              <label className="flex cursor-pointer flex-wrap items-center gap-3 text-sm text-foreground">
                {uploading ? (
                  <Loader2 className="size-4 animate-spin text-primary" />
                ) : (
                  <FileUp className="size-4 text-primary" />
                )}
                <span className="font-semibold">Upload specification document or product image</span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md,.csv,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={onFile}
                />
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  { icon: "📄", label: "PDF" },
                  { icon: "📝", label: "TXT" },
                  { icon: "📊", label: "CSV" },
                  { icon: "🖼️", label: "IMAGE" },
                ].map((t) => (
                  <span
                    key={t.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-muted-foreground"
                  >
                    <span aria-hidden="true">{t.icon}</span>
                    {t.label}
                  </span>
                ))}
              </div>
              {imagePreview && (
                <div className="mt-3 flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                  <img
                    src={imagePreview}
                    alt="Uploaded product image preview"
                    className="size-20 rounded-lg border border-border object-cover"
                  />
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Image preview — JPG, JPEG and PNG are analysed with AI vision to pre-fill the product
                    details above.
                  </p>
                </div>
              )}
              {imageNote && (
                <p className="mt-3 rounded-lg border border-border bg-card px-3 py-2.5 text-xs leading-relaxed text-foreground">
                  {imageNote}
                </p>
              )}
              {imageError && (
                <p className="mt-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs leading-relaxed text-destructive">
                  {imageError}
                </p>
              )}
              {docStatus && (
                <div className="mt-3 flex items-start justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2.5">
                  <p className="text-xs leading-relaxed text-foreground">{docStatus}</p>
                  <button
                    type="button"
                    onClick={clearFile}
                    className="shrink-0 rounded p-0.5 text-muted-foreground transition-colors hover:text-destructive"
                    aria-label="Remove document"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          </section>

          <section className="elevated-card p-5 sm:p-6">
            <h2 className="font-display text-base font-semibold text-foreground">Technical specifications</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Optional. Structured fields and free-text requirements — you can write in English or Hindi.
            </p>
            <label className="mt-3 inline-flex items-center gap-2 text-sm text-foreground">
              Input Language:
              <select value={inputLang} onChange={(e) => setInputLang(e.target.value as "English" | "Hindi")} className="rounded-lg border border-input bg-background px-2 py-1 text-sm">
                <option>English</option>
                <option>Hindi</option>
              </select>
            </label>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {SPEC_FIELDS.map(([k, label]) => (
                <label key={k} className="block text-sm">
                  <span className="font-medium text-foreground">{label}</span>
                  <input
                    value={spec[k]}
                    maxLength={200}
                    onChange={(e) => setSpec({ ...spec, [k]: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
                  />
                </label>
              ))}
            </div>
            <label className="mt-3 block text-sm">
              <span className="font-medium text-foreground">Free-text technical specification / procurement requirement</span>
              <textarea
                value={spec.free}
                maxLength={2000}
                rows={3}
                onChange={(e) => setSpec({ ...spec, free: e.target.value })}
                placeholder="e.g. Industrial electrical safety helmet for construction workers, must resist impact…"
                className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
              />
            </label>
          </section>

          <div className="flex flex-col-reverse items-stretch justify-between gap-3 pt-2 sm:flex-row sm:items-center">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Results are AI-assisted guidance for discovery — verify with the relevant authority.
            </p>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
              Find Requirements
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
