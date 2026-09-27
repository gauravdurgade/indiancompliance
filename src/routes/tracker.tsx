import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { RequirementRow } from "@/components/dashboard/RequirementRow";
import { companyTotals, setRequirementStatus } from "@/lib/company/store";
import { TRACK_STATUSES, type TrackStatus } from "@/lib/company/types";
import { useWorkspace } from "@/lib/company/useWorkspace";
import { loadTrackMeta, setTrackMeta, type TrackMeta } from "@/lib/standards/store";
import { usePraman } from "@/lib/standards/usePraman";

function MetaEditor({ k, m }: { k: string; m: TrackMeta }) {
  const cls = "rounded-lg border border-input bg-background px-2 py-1.5 text-xs";
  return (
    <div className="mt-2 grid gap-2 rounded-xl border border-border bg-surface p-3 sm:grid-cols-2 lg:grid-cols-5">
      <input className={cls} placeholder="Owner" maxLength={80} defaultValue={m.owner} onBlur={(e) => setTrackMeta(k, { owner: e.target.value })} />
      <input className={cls} type="date" defaultValue={m.due} onChange={(e) => setTrackMeta(k, { due: e.target.value })} aria-label="Due date" />
      <select className={cls} value={m.priority ?? "Medium"} onChange={(e) => setTrackMeta(k, { priority: e.target.value as "High" | "Medium" | "Low" })} aria-label="Priority">
        <option>High</option><option>Medium</option><option>Low</option>
      </select>
      <input className={cls} placeholder="Verification (e.g. lab report no.)" maxLength={120} defaultValue={m.verification} onBlur={(e) => setTrackMeta(k, { verification: e.target.value })} />
      <input className={cls} placeholder="Notes" maxLength={300} defaultValue={m.notes} onBlur={(e) => setTrackMeta(k, { notes: e.target.value })} />
    </div>
  );
}

export const Route = createFileRoute("/tracker")({
  head: () => ({
    meta: [
      { title: "Compliance Tracker — PRAMAN" },
      {
        name: "description",
        content: "Track every compliance requirement across your products and mark progress as work completes.",
      },
      { property: "og:title", content: "Compliance Tracker — PRAMAN" },
      {
        property: "og:description",
        content: "Track every compliance requirement across your products and mark progress.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TrackerPage,
});

function TrackerPage() {
  const { workspace } = useWorkspace();
  const [filter, setFilter] = useState<TrackStatus | "All">("All");
  const [q, setQ] = useState("");
  const meta = usePraman(loadTrackMeta, {});
  const totals = companyTotals(workspace.products);

  const rows = workspace.products.flatMap((p) =>
    (p.analysis?.requirements ?? []).map((r) => ({
      product: p,
      requirement: r,
      status: p.tracking?.[r.id] ?? ("Pending" as TrackStatus),
    })),
  );
  const shown = (filter === "All" ? rows : rows.filter((row) => row.status === filter)).filter(
    (row) => !q || `${row.product.name} ${row.requirement.name} ${row.requirement.category}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <DashboardLayout
      title="Compliance Tracker"
      subtitle={`${totals.completed} of ${totals.requirements} requirements complete across ${totals.products} products`}
    >
      <div className="no-print mb-5 flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search requirement, product or category" className="min-w-56 flex-1 rounded-full border border-input bg-card px-4 py-1.5 text-sm" />
        {(["All", ...TRACK_STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filter === s
                ? "border-brand/40 bg-brand/10 text-brand"
                : "border-border bg-card text-muted-foreground hover:bg-accent"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="elevated-card p-8 text-center">
          <h2 className="font-display text-lg font-semibold text-foreground">Nothing to track yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Analyse a product to populate your compliance tracker with requirements.
          </p>
          <Link
            to="/products"
            className="brand-gradient mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-brand-foreground"
          >
            Go to Products
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map(({ product, requirement, status }) => (
            <div key={`${product.id}-${requirement.id}`}>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {product.name} · {requirement.category}
                {meta[`${product.id}:${requirement.id}`]?.priority === "High" && <span className="ml-2 rounded-full bg-danger px-2 py-0.5 text-[10px] text-danger-foreground">High priority</span>}
              </p>
              <RequirementRow
                requirement={requirement}
                track={status}
                onTrackChange={(s) => setRequirementStatus(product.id, requirement.id, s)}
              />
              <MetaEditor k={`${product.id}:${requirement.id}`} m={meta[`${product.id}:${requirement.id}`] ?? {}} />
            </div>
          ))}
          {shown.length === 0 && (
            <p className="text-sm text-muted-foreground">No requirements with this status.</p>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
