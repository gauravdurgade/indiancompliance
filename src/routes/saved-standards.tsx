import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { listSavedStandards, toggleSavedStandard } from "@/lib/standards/store";
import { usePraman } from "@/lib/standards/usePraman";

export const Route = createFileRoute("/saved-standards")({
  head: () => ({
    meta: [
      { title: "Saved Standards — PRAMAN" },
      { name: "description", content: "Indian Standards bookmarked by the procurement officer for future tenders." },
      { property: "og:title", content: "Saved Standards — PRAMAN" },
      { property: "og:description", content: "Indian Standards bookmarked for future tenders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SavedStandardsPage,
});

function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} className="rounded-xl border border-input bg-card px-3 py-2 text-sm">
      <option value="">All {label}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}

function SavedStandardsPage() {
  const all = usePraman(listSavedStandards, []);
  const [q, setQ] = useState("");
  const [f, setF] = useState({ category: "", product: "", status: "", certification: "", industry: "" });
  const uniq = (k: keyof typeof f) => [...new Set(all.map((s) => s[k]))];
  const shown = all.filter(
    (s) =>
      (!q || `${s.number} ${s.title} ${s.product}`.toLowerCase().includes(q.toLowerCase())) &&
      (Object.keys(f) as (keyof typeof f)[]).every((k) => !f[k] || s[k] === f[k]),
  );

  return (
    <DashboardLayout title="Saved Standards" subtitle={`${all.length} standards bookmarked for future tenders`}>
      <div className="mb-5 flex flex-wrap gap-2">
        <div className="relative min-w-60 flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search standard number, title or product" className="w-full rounded-xl border border-input bg-card py-2 pl-9 pr-3 text-sm" />
        </div>
        {(["category", "product", "status", "certification", "industry"] as const).map((k) => (
          <Select key={k} label={k} value={f[k]} options={uniq(k)} onChange={(v) => setF({ ...f, [k]: v })} />
        ))}
      </div>

      {all.length === 0 ? (
        <div className="elevated-card p-8 text-center">
          <h2 className="font-display text-lg font-semibold text-foreground">No saved standards yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">Use “Save standard” on any analysis result.</p>
          <Link to="/assessment" className="btn-primary-gradient mt-5 inline-flex rounded-xl px-5 py-2.5 text-sm font-semibold">Analyze a product</Link>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {shown.map((s) => (
            <div key={s.number + s.product} className="elevated-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="rounded-lg bg-brand/10 px-2.5 py-1 font-display text-sm font-bold text-brand">{s.version}</span>
                  <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold ${s.status === "Current" ? "bg-india-green-soft text-india-green-foreground" : "bg-danger text-danger-foreground"}`}>{s.status}</span>
                  <p className="mt-2 font-semibold text-foreground">{s.title}</p>
                </div>
                <button type="button" aria-label="Remove" onClick={() => toggleSavedStandard(s)} className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-danger">
                  <Trash2 className="size-4" />
                </button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Product: {s.product} · {s.industry} · Certification: {s.certification}
              </p>
            </div>
          ))}
          {shown.length === 0 && <p className="text-sm text-muted-foreground">No standards match these filters.</p>}
        </div>
      )}
    </DashboardLayout>
  );
}
