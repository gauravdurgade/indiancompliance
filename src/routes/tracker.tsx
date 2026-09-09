import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { RequirementRow } from "@/components/dashboard/RequirementRow";
import { companyTotals, setRequirementStatus } from "@/lib/company/store";
import { TRACK_STATUSES, type TrackStatus } from "@/lib/company/types";
import { useWorkspace } from "@/lib/company/useWorkspace";

export const Route = createFileRoute("/tracker")({
  head: () => ({
    meta: [
      { title: "Compliance Tracker — Compliance Navigator" },
      {
        name: "description",
        content: "Track every compliance requirement across your products and mark progress as work completes.",
      },
      { property: "og:title", content: "Compliance Tracker — Compliance Navigator" },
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
  const totals = companyTotals(workspace.products);

  const rows = workspace.products.flatMap((p) =>
    (p.analysis?.requirements ?? []).map((r) => ({
      product: p,
      requirement: r,
      status: p.tracking?.[r.id] ?? ("Pending" as TrackStatus),
    })),
  );
  const shown = filter === "All" ? rows : rows.filter((row) => row.status === filter);

  return (
    <DashboardLayout
      title="Compliance Tracker"
      subtitle={`${totals.completed} of ${totals.requirements} requirements complete across ${totals.products} products`}
    >
      <div className="no-print mb-5 flex flex-wrap gap-2">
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
        <div className="card-shadow rounded-2xl border border-border bg-card p-8 text-center">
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
                {product.name}
              </p>
              <RequirementRow
                requirement={requirement}
                track={status}
                onTrackChange={(s) => setRequirementStatus(product.id, requirement.id, s)}
              />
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
