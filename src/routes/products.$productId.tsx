import { createFileRoute, Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Sparkles } from "lucide-react";
import { CostPanel } from "@/components/dashboard/CostPanel";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { ProgressBar } from "@/components/dashboard/ProgressRing";
import { RequirementRow } from "@/components/dashboard/RequirementRow";
import { Roadmap } from "@/components/dashboard/Roadmap";
import { HealthBadge } from "@/components/dashboard/TrackBadge";
import { productMetrics, setLinkedProduct, setRequirementStatus } from "@/lib/company/store";
import { productAssessment } from "@/lib/company/types";
import { useWorkspace } from "@/lib/company/useWorkspace";
import { saveAssessment } from "@/lib/compliance/store";

export const Route = createFileRoute("/products/$productId")({
  head: () => ({
    meta: [
      { title: "Product Compliance — Compliance Navigator" },
      {
        name: "description",
        content: "Requirements, estimated costs and compliance progress for a single product.",
      },
      { property: "og:title", content: "Product Compliance — Compliance Navigator" },
      {
        property: "og:description",
        content: "Requirements, estimated costs and compliance progress for a single product.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { productId } = useParams({ from: "/products/$productId" });
  const navigate = useNavigate();
  const { workspace, hydrated } = useWorkspace();
  const product = workspace.products.find((p) => p.id === productId);

  if (!product) {
    return (
      <DashboardLayout title="Product" subtitle={hydrated ? "Not found" : "Loading…"}>
        {hydrated && (
          <div className="card-shadow mx-auto max-w-lg rounded-2xl border border-border bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">This product is no longer in your workspace.</p>
            <Link to="/products" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand">
              <ArrowLeft className="size-4" />
              Back to products
            </Link>
          </div>
        )}
      </DashboardLayout>
    );
  }

  const m = productMetrics(product);
  const analysis = product.analysis;

  const analyse = () => {
    if (!workspace.company) return;
    saveAssessment(productAssessment(workspace.company, product));
    setLinkedProduct(product.id);
    void navigate({ to: "/analysis" });
  };

  return (
    <DashboardLayout
      title={product.name}
      subtitle={`${product.category} · ${product.material} · ${product.intendedUse}`}
      actions={
        <button
          type="button"
          onClick={analyse}
          className="brand-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-brand-foreground transition-opacity hover:opacity-90"
        >
          <Sparkles className="size-4" />
          {analysis ? "Re-analyse" : "Analyse Product"}
        </button>
      }
    >
      <div className="card-shadow panel-tint mb-5 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <HealthBadge health={m.health} />
          <span className="text-xs font-semibold text-muted-foreground">
            {m.completed} of {m.total} requirements complete · {m.progress}%
          </span>
        </div>
        <ProgressBar value={m.progress} className="mt-3" />
        {analysis && (
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{analysis.summary}</p>
        )}
      </div>

      {!analysis ? (
        <div className="card-shadow rounded-2xl border border-border bg-card p-8 text-center">
          <h2 className="font-display text-lg font-semibold text-foreground">No analysis yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Run an AI compliance analysis to discover applicable standards, testing, certification and
            licences for this product.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-3">
            {analysis.requirements.map((r) => (
              <RequirementRow
                key={r.id}
                requirement={r}
                track={product.tracking?.[r.id] ?? "Pending"}
                onTrackChange={(s) => setRequirementStatus(product.id, r.id, s)}
              />
            ))}
          </div>
          <div className="space-y-5">
            <CostPanel requirements={analysis.requirements} />
            <Roadmap requirements={analysis.requirements} tracking={product.tracking ?? {}} />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
