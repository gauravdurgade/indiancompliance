import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { AppHeader } from "@/components/AppHeader";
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

const fields: { key: keyof Assessment; label: string; placeholder: string }[] = [
  { key: "businessType", label: "Business Type", placeholder: "e.g. Manufacturing" },
  { key: "industry", label: "Industry", placeholder: "e.g. Food & Beverage" },
  { key: "product", label: "Product / Service", placeholder: "e.g. PET Water Bottle" },
  { key: "material", label: "Material", placeholder: "e.g. PET" },
  { key: "quantity", label: "Quantity", placeholder: "e.g. 1000 units" },
  { key: "intendedUse", label: "Intended Use", placeholder: "e.g. Drinking Water" },
  { key: "state", label: "State", placeholder: "e.g. Maharashtra" },
  { key: "city", label: "City", placeholder: "e.g. Pune" },
];

function AssessmentPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<Assessment>(() => loadAssessment());

  const update = (key: keyof Assessment) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveAssessment(form);
    navigate({ to: "/analysis" });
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
                <label
                  htmlFor={f.key}
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  {f.label}
                </label>
                <input
                  id={f.key}
                  required
                  value={form[f.key]}
                  onChange={update(f.key)}
                  placeholder={f.placeholder}
                  className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-ring/30"
                />
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] hover:bg-primary/90"
            >
              <Search className="size-4" />
              Find Requirements
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
