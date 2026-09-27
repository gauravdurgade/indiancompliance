import { createFileRoute } from "@tanstack/react-router";
import { Globe, PlugZap, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { DEMO_OFFICER, LANGUAGES, loadOfficer, saveOfficer, type Officer } from "@/lib/standards/store";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Officer Profile & Settings — PRAMAN" },
      { name: "description", content: "Procurement officer profile, preferred language and workspace settings in PRAMAN." },
      { property: "og:title", content: "Officer Profile & Settings — PRAMAN" },
      { property: "og:description", content: "Procurement officer profile, preferred language and workspace settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

const FIELDS: { key: keyof Officer; label: string }[] = [
  { key: "name", label: "Officer name" },
  { key: "designation", label: "Designation" },
  { key: "organization", label: "Organisation" },
  { key: "department", label: "Department" },
  { key: "email", label: "Official email" },
  { key: "phone", label: "Contact number" },
  { key: "location", label: "Location" },
  { key: "categories", label: "Procurement categories / preferences" },
];

function ProfilePage() {
  const [o, setO] = useState<Officer>(DEMO_OFFICER);
  const [saved, setSaved] = useState(false);
  useEffect(() => setO(loadOfficer()), []);
  const set = (k: keyof Officer, v: string) => { setO({ ...o, [k]: v }); setSaved(false); };

  const onAvatar = (f?: File) => {
    if (!f) return;
    const r = new FileReader();
    r.onload = () => set("avatar", String(r.result));
    r.readAsDataURL(f);
  };

  return (
    <DashboardLayout title="Profile & Settings" subtitle="Local prototype profile — no login required">
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <form
          className="elevated-card space-y-5 p-5 sm:p-6"
          onSubmit={(e) => { e.preventDefault(); saveOfficer(o); setSaved(true); }}
        >
          {o.isDemo && (
            <p className="rounded-xl border border-saffron/35 bg-saffron/10 px-4 py-2.5 text-sm font-medium text-foreground">
              Demo officer profile — edit and save to personalise your workspace.
            </p>
          )}
          <div className="flex items-center gap-4">
            {o.avatar ? (
              <img src={o.avatar} alt="Avatar" className="size-16 rounded-2xl object-cover" />
            ) : (
              <span className="flex size-16 items-center justify-center rounded-2xl bg-saffron font-display text-xl font-bold text-saffron-soft">
                {o.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
              </span>
            )}
            <label className="cursor-pointer rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-accent">
              Change avatar
              <input type="file" accept="image/png,image/jpeg" className="hidden" onChange={(e) => onAvatar(e.target.files?.[0])} />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <label key={f.key} className="block text-sm">
                <span className="font-medium text-foreground">{f.label}</span>
                <input
                  value={String(o[f.key] ?? "")}
                  maxLength={160}
                  onChange={(e) => set(f.key, e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
              </label>
            ))}
            <label className="block text-sm">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground"><Globe className="size-3.5" /> Preferred language</span>
              <select
                value={o.language}
                onChange={(e) => set("language", e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm"
              >
                {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
              </select>
            </label>
          </div>
          <button type="submit" className="btn-primary-gradient inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold">
            <Save className="size-4" /> {saved ? "Saved" : "Save profile"}
          </button>
        </form>

        <aside className="space-y-4">
          <div className="elevated-card p-5">
            <h3 className="font-display text-sm font-semibold text-foreground">Multilingual input</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Enter requirements in {o.language}. PRAMAN interprets them and returns recommendations in English
              (BHASHINI-style integration concept).
            </p>
          </div>
          <div className="elevated-card border-dashed p-5">
            <h3 className="inline-flex items-center gap-2 font-display text-sm font-semibold text-foreground">
              <PlugZap className="size-4 text-india-green" /> Ready for Procurement Portal Integration
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Future API concept: push recommended standards into GeM / GePNIC tender specifications. Not connected in this prototype.
            </p>
            <div className="mt-3 flex gap-2">
              {["GeM", "GePNIC", "REST API"].map((x) => (
                <span key={x} className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">{x}</span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </DashboardLayout>
  );
}
