import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FileUp, Loader2, Search, X } from "lucide-react";
import { useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { extractDocumentText } from "@/lib/compliance/document";
import { loadAssessment, saveAssessment } from "@/lib/compliance/store";
import type { Assessment } from "@/lib/compliance/types";

export const Route = createFileRoute("/assessment")({
  head: () => ({
    meta: [
      { title: "New Assessment — Compliance Navigator" },
      { name: "description", content: "Tell us about your product to discover applicable compliance requirements." },
      { property: "og:title", content: "New Assessment — Compliance Navigator" },
      { property: "og:description", content: "Tell us about your product to discover applicable compliance requirements." },
    ],
  }),
  component: AssessmentPage,
});

type Field = {
  key: keyof Assessment;
  label: string;
  placeholder: string;
  options?: string[];
};

const fields: Field[] = [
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
  { key: "product", label: "Product / Service", placeholder: "e.g. PET Water Bottle" },
  { key: "material", label: "Material", placeholder: "e.g. PET" },
  { key: "quantity", label: "Quantity", placeholder: "e.g. 1000 units" },
  { key: "intendedUse", label: "Intended Use", placeholder: "e.g. Drinking Water" },
  { key: "state", label: "State", placeholder: "e.g. Maharashtra" },
  { key: "city", label: "City", placeholder: "e.g. Pune" },
  {
    key: "businessStage",
    label: "Business Stage",
    placeholder: "e.g. Early Stage",
    options: ["Idea Stage", "Early Stage", "Growth Stage", "Established"],
  },
];

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-ring/30";

function AssessmentPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<Assessment>(() => loadAssessment());
  const [docStatus, setDocStatus] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const update =
    (key: keyof Assessment) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const doc = await extractDocumentText(file);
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
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    saveAssessment(form);
    void navigate({ to: "/analysis" });
  };

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="fade-up">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            New Assessment
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Describe your product and we will identify the applicable Indian standards and
            compliance requirements.
          </p>
        </div>

        <form
          onSubmit={onSubmit}
          className="card-shadow fade-up mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8"
          style={{ animationDelay: "0.1s" }}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            {fields.map((f) => (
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
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-dashed border-border p-4">
            <label className="flex cursor-pointer items-center gap-3 text-sm text-foreground">
              {uploading ? (
                <Loader2 className="size-4 animate-spin text-primary" />
              ) : (
                <FileUp className="size-4 text-primary" />
              )}
              <span className="font-medium">Upload specification document</span>
              <span className="text-xs text-muted-foreground">(optional — PDF or text)</span>
              <input type="file" accept=".pdf,.txt,.md,.csv" className="hidden" onChange={onFile} />
            </label>
            {docStatus && (
              <div className="mt-3 flex items-start justify-between gap-3 rounded-lg bg-accent/60 px-3 py-2">
                <p className="text-xs leading-relaxed text-accent-foreground">{docStatus}</p>
                <button
                  type="button"
                  onClick={clearFile}
                  className="shrink-0 text-muted-foreground hover:text-foreground"
                  aria-label="Remove document"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-end">
            <button
              type="submit"
              disabled={submitting || uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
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
