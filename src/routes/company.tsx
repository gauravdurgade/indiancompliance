import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Building2, MapPin, Save, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { clearWorkspace, saveCompany, seedDemoWorkspace } from "@/lib/company/store";
import { BUSINESS_TYPES, COMPANY_STAGES, INDUSTRIES } from "@/lib/company/types";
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
  "w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 hover:border-brand/40 focus:border-brand focus:ring-2 focus:ring-ring/25";

type Form = {
  name: string;
  businessType: string;
  industry: string;
  companyStage: string;
  state: string;
  city: string;
  website: string;
  description: string;
};

const EMPTY: Form = {
  name: "",
  businessType: BUSINESS_TYPES[0]!,
  industry: INDUSTRIES[0]!,
  companyStage: COMPANY_STAGES[1]!,
  state: "",
  city: "",
  website: "",
  description: "",
};

function CompanyPage() {
  const navigate = useNavigate();
  const { workspace, hydrated } = useWorkspace();
  const [form, setForm] = useState<Form>(EMPTY);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const c = workspace.company;
    if (c) {
      setForm({
        name: c.name,
        businessType: c.businessType,
        industry: c.industry,
        companyStage: c.companyStage,
        state: c.state,
        city: c.city,
        website: c.website ?? "",
        description: c.description ?? "",
      });
    }
  }, [workspace.company]);

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveCompany({ ...form, isDemo: false });
    setSaved(true);
    void navigate({ to: "/dashboard" });
  };

  const exists = Boolean(workspace.company);

  return (
    <DashboardLayout
      title="My Company"
      subtitle={exists ? "Update your company compliance profile" : "Create your company compliance profile"}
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
            Demo profile — this sample data is for demonstration only. Edit it or clear the workspace to use
            your own company.
          </p>
        )}

        <form onSubmit={onSubmit} className="card-shadow panel-tint rounded-2xl border border-border bg-card p-6 sm:p-7">
          <div className="flex items-start gap-3.5">
            <span className="brand-gradient flex size-10 shrink-0 items-center justify-center rounded-xl text-brand-foreground">
              <Building2 className="size-4.5" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">Company details</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Used to personalise every product analysis, dashboard metric and licence recommendation.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-foreground">
                Company Name
              </label>
              <input id="name" required value={form.name} onChange={set("name")} placeholder="e.g. Bharat Industries Pvt Ltd" className={inputClass} />
            </div>
            <div>
              <label htmlFor="businessType" className="mb-1.5 block text-sm font-medium text-foreground">
                Business Type
              </label>
              <select id="businessType" value={form.businessType} onChange={set("businessType")} className={inputClass}>
                {BUSINESS_TYPES.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="industry" className="mb-1.5 block text-sm font-medium text-foreground">
                Industry
              </label>
              <select id="industry" value={form.industry} onChange={set("industry")} className={inputClass}>
                {INDUSTRIES.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="companyStage" className="mb-1.5 block text-sm font-medium text-foreground">
                Company Stage
              </label>
              <select id="companyStage" value={form.companyStage} onChange={set("companyStage")} className={inputClass}>
                {COMPANY_STAGES.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="website" className="mb-1.5 block text-sm font-medium text-foreground">
                Website <span className="text-muted-foreground">(optional)</span>
              </label>
              <input id="website" value={form.website} onChange={set("website")} placeholder="https://" className={inputClass} />
            </div>
            <div>
              <label htmlFor="state" className="mb-1.5 block text-sm font-medium text-foreground">
                State
              </label>
              <input id="state" required value={form.state} onChange={set("state")} placeholder="e.g. Maharashtra" className={inputClass} />
            </div>
            <div>
              <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-foreground">
                City
              </label>
              <input id="city" required value={form.city} onChange={set("city")} placeholder="e.g. Pune" className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-foreground">
                What does your company do? <span className="text-muted-foreground">(optional)</span>
              </label>
              <textarea id="description" rows={3} value={form.description} onChange={set("description")} className={inputClass} />
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="size-3.5" />
              Location drives state-level licences and pollution control requirements.
            </p>
            <button
              type="submit"
              className="brand-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-brand-foreground transition-opacity hover:opacity-90"
            >
              <Save className="size-4" />
              {exists ? "Save Changes" : "Create Profile"}
            </button>
          </div>
          {saved && <p className="mt-3 text-xs font-semibold text-success-foreground">Profile saved.</p>}
        </form>

        {exists && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5">
            <div>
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
