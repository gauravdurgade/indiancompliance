import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Factory,
  MapPin,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { MultiSelect } from "@/components/ui-kit/MultiSelect";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { clearWorkspace, saveCompany, seedDemoWorkspace } from "@/lib/company/store";
import {
  BUSINESS_TYPES,
  COMPANY_STAGES,
  INDIAN_STATES,
  INDUSTRIES,
  businessTypesOf,
  industriesOf,
} from "@/lib/company/types";
import { useWorkspace } from "@/lib/company/useWorkspace";

export const Route = createFileRoute("/company")({
  head: () => ({
    meta: [
      { title: "My Company — Compliance Navigator" },
      {
        name: "description",
        content:
          "Create and manage your company compliance profile so every product analysis is tailored to your business.",
      },
      { property: "og:title", content: "My Company — Compliance Navigator" },
      {
        property: "og:description",
        content: "Create and manage your company compliance profile.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CompanyPage,
});

const inputClass =
  "w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 hover:border-brand/40 focus:border-brand focus:ring-2 focus:ring-ring/25";

type Form = {
  name: string;
  businessTypes: string[];
  industries: string[];
  companyStage: string;
  state: string;
  city: string;
  website: string;
  description: string;
};

const EMPTY: Form = {
  name: "",
  businessTypes: [],
  industries: [],
  companyStage: COMPANY_STAGES[1]!,
  state: "",
  city: "",
  website: "",
  description: "",
};

const STEPS = [
  { title: "Company details", blurb: "Who you are", icon: Building2 },
  { title: "Business type", blurb: "How you operate", icon: Factory },
  { title: "Industries", blurb: "What you make", icon: Sparkles },
  { title: "Review", blurb: "Confirm & save", icon: Check },
] as const;

function CompanyPage() {
  const navigate = useNavigate();
  const { workspace, hydrated } = useWorkspace();
  const [form, setForm] = useState<Form>(EMPTY);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const c = workspace.company;
    if (c) {
      setForm({
        name: c.name,
        businessTypes: businessTypesOf(c),
        industries: industriesOf(c),
        companyStage: c.companyStage,
        state: c.state,
        city: c.city,
        website: c.website ?? "",
        description: c.description ?? "",
      });
    }
  }, [workspace.company]);

  const set =
    (k: keyof Form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = (s: number): string | null => {
    if (s === 0 && !form.name.trim()) return "Please enter your company name.";
    if (s === 1 && form.businessTypes.length === 0) return "Select at least one business type.";
    if (s === 2 && form.industries.length === 0) return "Select at least one industry.";
    if (s === 2 && (!form.state.trim() || !form.city.trim())) return "State and city are required.";
    return null;
  };

  const next = () => {
    const err = validate(step);
    setError(err);
    if (!err) setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const save = () => {
    for (let s = 0; s < 3; s += 1) {
      const err = validate(s);
      if (err) {
        setError(err);
        setStep(s);
        return;
      }
    }
    saveCompany({ ...form, isDemo: false });
    void navigate({ to: "/dashboard" });
  };

  const exists = Boolean(workspace.company);

  return (
    <DashboardLayout
      title="My Company"
      subtitle={
        exists ? "Update your company compliance profile" : "Set up your company compliance profile"
      }
      actions={
        !exists && hydrated ? (
          <button
            type="button"
            onClick={() => {
              seedDemoWorkspace();
              void navigate({ to: "/dashboard" });
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
          >
            <Sparkles className="size-4 text-violet" />
            Load Demo Data
          </button>
        ) : null
      }
    >
      <div className="mx-auto max-w-3xl space-y-5">
        {workspace.company?.isDemo && (
          <p className="rounded-xl border border-violet/30 bg-violet/10 px-4 py-3 text-sm font-medium text-violet">
            Demo profile — sample data for demonstration only. Edit it or clear the workspace to use
            your own company.
          </p>
        )}

        {/* Stepper */}
        <ol className="card-shadow grid grid-cols-2 gap-2 rounded-2xl border border-border bg-card p-3 sm:grid-cols-4">
          {STEPS.map((s, i) => {
            const active = i === step;
            const done = i < step;
            return (
              <li key={s.title}>
                <button
                  type="button"
                  onClick={() => i <= step && setStep(i)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    active ? "bg-navy text-navy-foreground" : done ? "bg-accent" : ""
                  }`}
                >
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                      active
                        ? "bg-saffron text-navy"
                        : done
                          ? "bg-india-green-soft text-india-green-foreground"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {done ? <Check className="size-3.5" /> : i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold">{s.title}</span>
                    <span
                      className={`block truncate text-[11px] ${active ? "text-navy-foreground/70" : "text-muted-foreground"}`}
                    >
                      {s.blurb}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="card-shadow panel-tint fade-up rounded-2xl border border-border bg-card p-6 sm:p-7">
          {step === 0 && (
            <div className="space-y-5">
              <SectionHead
                title="Company details"
                blurb="Your identity on every report generated by Compliance Navigator."
              />
              <div>
                <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-foreground">
                  Company name <span className="text-saffron-foreground">*</span>
                </label>
                <input
                  id="name"
                  value={form.name}
                  onChange={set("name")}
                  placeholder="e.g. Bharat Industries Pvt Ltd"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="website" className="mb-1.5 block text-sm font-medium text-foreground">
                  Website <span className="text-muted-foreground">(optional)</span>
                </label>
                <input
                  id="website"
                  value={form.website}
                  onChange={set("website")}
                  placeholder="https://"
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="description"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  What does your company do?{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </label>
                <textarea
                  id="description"
                  rows={3}
                  value={form.description}
                  onChange={set("description")}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <SectionHead
                title="Business information"
                blurb="Select every role your business plays — a manufacturer who also exports faces both sets of requirements."
              />
              <MultiSelect
                required
                label="Business types"
                options={BUSINESS_TYPES}
                value={form.businessTypes}
                onChange={(businessTypes) => setForm((f) => ({ ...f, businessTypes }))}
                helper="Choose all that apply. Each adds its own compliance obligations."
              />
              <div>
                <label
                  htmlFor="companyStage"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Company stage
                </label>
                <select
                  id="companyStage"
                  value={form.companyStage}
                  onChange={set("companyStage")}
                  className={inputClass}
                >
                  {COMPANY_STAGES.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <SectionHead
                title="Industries & location"
                blurb="Industries shape which standards apply; location drives state licences and pollution control."
              />
              <MultiSelect
                required
                label="Industries"
                options={INDUSTRIES}
                value={form.industries}
                onChange={(industries) => setForm((f) => ({ ...f, industries }))}
                helper="Search and pick one or more. You can add your own too."
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="state" className="mb-1.5 block text-sm font-medium text-foreground">
                    State <span className="text-saffron-foreground">*</span>
                  </label>
                  <select id="state" value={form.state} onChange={set("state")} className={inputClass}>
                    <option value="">Select a state</option>
                    {INDIAN_STATES.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-foreground">
                    City <span className="text-saffron-foreground">*</span>
                  </label>
                  <input
                    id="city"
                    value={form.city}
                    onChange={set("city")}
                    placeholder="e.g. Pune"
                    className={inputClass}
                  />
                </div>
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="size-3.5" />
                State-level requirements differ significantly across India.
              </p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <SectionHead title="Review & save" blurb="Confirm your profile before saving." />
              <dl className="grid gap-3 sm:grid-cols-2">
                <Review label="Company" value={form.name || "—"} />
                <Review label="Stage" value={form.companyStage} />
                <Review label="Business types" value={form.businessTypes.join(", ") || "—"} />
                <Review label="Industries" value={form.industries.join(", ") || "—"} />
                <Review label="Location" value={[form.city, form.state].filter(Boolean).join(", ") || "—"} />
                <Review label="Website" value={form.website || "—"} />
                {form.description && (
                  <div className="sm:col-span-2">
                    <Review label="About" value={form.description} />
                  </div>
                )}
              </dl>
            </div>
          )}

          {error && (
            <p className="mt-5 rounded-lg border border-destructive/30 bg-destructive/8 px-3.5 py-2.5 text-xs font-semibold text-destructive">
              {error}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-40"
            >
              <ArrowLeft className="size-4" />
              Back
            </button>
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={next}
                className="brand-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-brand-foreground transition-opacity hover:opacity-90"
              >
                Continue
                <ArrowRight className="size-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={save}
                className="brand-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-brand-foreground transition-opacity hover:opacity-90"
              >
                <Save className="size-4" />
                {exists ? "Save Changes" : "Create Profile"}
              </button>
            )}
          </div>
        </div>

        {exists && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">Clear workspace</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Removes the company profile, products and tracked requirements stored on this device.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clearWorkspace();
                setForm(EMPTY);
                setStep(0);
              }}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-destructive/30 px-4 py-2.5 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10"
            >
              <Trash2 className="size-4" />
              Clear
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function SectionHead({ title, blurb }: { title: string; blurb: string }) {
  return (
    <div>
      <h2 className="font-display text-lg font-semibold text-foreground">{title}</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{blurb}</p>
    </div>
  );
}

function Review({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface px-4 py-3">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-foreground">{value}</dd>
    </div>
  );
}
