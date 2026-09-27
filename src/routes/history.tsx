import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, GitCompare, RefreshCw } from "lucide-react";
import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { setLinkedProduct } from "@/lib/company/store";
import { productAssessment, type Product } from "@/lib/company/types";
import { useWorkspace } from "@/lib/company/useWorkspace";
import { saveAssessment, saveResult } from "@/lib/compliance/store";
import type { AnalysisResult } from "@/lib/compliance/types";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Analysis History — PRAMAN" },
      { name: "description", content: "Previous product analyses, version comparison and re-analysis in PRAMAN." },
      { property: "og:title", content: "Analysis History — PRAMAN" },
      { property: "og:description", content: "Compare how standard recommendations changed across analyses." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HistoryPage,
});

function versions(p: Product): AnalysisResult[] {
  return [...(p.history ?? []), ...(p.analysis ? [p.analysis] : [])];
}

function Compare({ a, b }: { a: AnalysisResult; b: AnalysisResult }) {
  const na = new Set(a.requirements.map((r) => r.name));
  const nb = new Set(b.requirements.map((r) => r.name));
  const added = [...nb].filter((n) => !na.has(n));
  const removed = [...na].filter((n) => !nb.has(n));
  const kept = [...nb].filter((n) => na.has(n));
  const col = (title: string, items: string[], cls: string) => (
    <div className={`rounded-xl border p-3 ${cls}`}>
      <p className="text-[10px] font-bold uppercase tracking-wider">{title} ({items.length})</p>
      <ul className="mt-1.5 space-y-1 text-xs text-foreground">{items.map((i) => <li key={i}>{i}</li>)}</ul>
    </div>
  );
  return (
    <div className="mt-4 grid gap-3 md:grid-cols-3">
      {col("Added", added, "border-india-green/30 bg-india-green/6 text-india-green")}
      {col("Removed", removed, "border-danger/30 bg-danger/6 text-danger")}
      {col("Unchanged", kept, "border-border bg-surface text-muted-foreground")}
    </div>
  );
}

function ProductHistory({ p }: { p: Product }) {
  const navigate = useNavigate();
  const { workspace } = useWorkspace();
  const vs = versions(p);
  const [cmp, setCmp] = useState(false);
  const open = (r: AnalysisResult) => { saveAssessment(r.assessment); saveResult(r); void navigate({ to: "/results" }); };
  const reanalyze = () => {
    if (!workspace.company) return;
    setLinkedProduct(p.id);
    saveAssessment(productAssessment(workspace.company, p));
    void navigate({ to: "/analysis" });
  };
  return (
    <section className="elevated-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold text-foreground">{p.name}</h2>
          <p className="text-xs text-muted-foreground">{p.category} · {vs.length} analyses</p>
        </div>
        <div className="flex gap-2">
          {vs.length > 1 && (
            <button type="button" onClick={() => setCmp(!cmp)} className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-sm font-medium hover:bg-accent">
              <GitCompare className="size-4" /> Compare latest
            </button>
          )}
          <button type="button" onClick={reanalyze} className="btn-primary-gradient inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold">
            <RefreshCw className="size-4" /> Re-analyze
          </button>
        </div>
      </div>
      <ol className="mt-4 space-y-2">
        {vs.map((r, i) => (
          <li key={r.generatedAt + i} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm">
            <span><strong>Analysis #{i + 1}</strong> · {new Date(r.generatedAt).toLocaleString()} · {r.requirements.length} requirements · {r.assessment.material}</span>
            <button type="button" onClick={() => open(r)} className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
              View <ArrowRight className="size-3" />
            </button>
          </li>
        ))}
      </ol>
      {cmp && vs.length > 1 && <Compare a={vs[vs.length - 2]!} b={vs[vs.length - 1]!} />}
    </section>
  );
}

function HistoryPage() {
  const { workspace } = useWorkspace();
  const analysed = workspace.products.filter((p) => versions(p).length);
  return (
    <DashboardLayout title="Analysis History" subtitle="Every product analysis is kept so recommendations can be compared over time">
      {analysed.length === 0 ? (
        <div className="elevated-card p-8 text-center">
          <h2 className="font-display text-lg font-semibold text-foreground">No product analyses yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">Analyze a product from My Products to start its history. Standalone results live in Saved Analyses.</p>
          <div className="mt-5 flex justify-center gap-2">
            <Link to="/products" className="btn-primary-gradient rounded-xl px-5 py-2.5 text-sm font-semibold">My Products</Link>
            <Link to="/saved" className="rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-semibold">Saved Analyses</Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">{analysed.map((p) => <ProductHistory key={p.id} p={p} />)}</div>
      )}
    </DashboardLayout>
  );
}
