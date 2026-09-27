import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  IndianRupee,
  ListChecks,
  Package,
  Sparkles,
} from "lucide-react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { ProgressBar, ProgressRing } from "@/components/dashboard/ProgressRing";
import { StatCard } from "@/components/dashboard/StatCard";
import { ProcurementOverview } from "@/components/dashboard/ProcurementOverview";
import { HealthBadge } from "@/components/dashboard/TrackBadge";
import { companyTotals, productMetrics, recommendations, seedDemoWorkspace } from "@/lib/company/store";
import { industriesOf } from "@/lib/company/types";
import { useWorkspace } from "@/lib/company/useWorkspace";
import { formatINR } from "@/lib/compliance/types";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Compliance Dashboard — PRAMAN" },
      {
        name: "description",
        content:
          "Track compliance health, requirement progress and estimated costs across every product in your company.",
      },
      { property: "og:title", content: "Compliance Dashboard — PRAMAN" },
      {
        property: "og:description",
        content: "Track compliance health, progress and estimated costs across your products.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { workspace, hydrated } = useWorkspace();
  const { company, products } = workspace;

  if (hydrated && !company) {
    return (
      <DashboardLayout title="Dashboard" subtitle="Set up your company to unlock the dashboard">
        <div className="card-shadow mx-auto max-w-xl rounded-2xl border border-border bg-card p-8 text-center">
          <span className="brand-gradient mx-auto flex size-12 items-center justify-center rounded-xl text-brand-foreground">
            <Building2 className="size-5" />
          </span>
          <h2 className="mt-5 font-display text-lg font-semibold text-foreground">
            Create your company profile
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Your dashboard tracks compliance health across every product. Start by telling us about your
            company, or explore with clearly marked demo data.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/company"
              className="brand-gradient inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-brand-foreground transition-opacity hover:opacity-90"
            >
              Create Company Profile
              <ArrowRight className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => seedDemoWorkspace()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
            >
              <Sparkles className="size-4 text-violet" />
              Load Demo Data
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const t = companyTotals(products);
  const recs = recommendations(products);

  return (
    <DashboardLayout
      title={company ? company.name : "Dashboard"}
      subtitle={
        company
          ? [industriesOf(company).join(", "), [company.city, company.state].filter(Boolean).join(", ")]
              .filter(Boolean)
              .join(" · ")
          : undefined
      }
      actions={
        <Link
          to="/products"
          className="brand-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-brand-foreground transition-opacity hover:opacity-90"
        >
          <Package className="size-4" />
          Manage Products
        </Link>
      }
    >
      <ProcurementOverview products={products} />
      {company?.isDemo && (
        <p className="mb-5 rounded-xl border border-violet/30 bg-violet/10 px-4 py-3 text-sm font-medium text-violet">
          Demo workspace — sample company and products loaded for demonstration.
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <section className="card-shadow panel-tint flex flex-col items-center rounded-2xl border border-border bg-card p-6 text-center">
          <ProgressRing value={t.overall} />
          <p className="mt-5 text-sm font-semibold text-foreground">Company compliance health</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Based on {t.requirements} tracked requirements across {t.products} product
            {t.products === 1 ? "" : "s"}.
          </p>
          <dl className="mt-5 grid w-full grid-cols-2 gap-2.5 text-left">
            {[
              ["Completed", t.completed, "text-success-foreground"],
              ["In progress", t.inProgress, "text-info-foreground"],
              ["Pending", t.pending, "text-warning-foreground"],
              ["Verification", t.verification, "text-violet"],
            ].map(([label, value, cls]) => (
              <div key={label as string} className="rounded-lg border border-border bg-surface px-3 py-2">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  {label}
                </dt>
                <dd className={`mt-0.5 font-display text-lg font-bold ${cls}`}>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid gap-5 sm:grid-cols-2">
          <StatCard label="Products" value={String(t.products)} icon={Package} hint="In your workspace" />
          <StatCard
            label="Requirements"
            value={String(t.requirements)}
            icon={ListChecks}
            tone="violet"
            hint="Identified by AI analysis"
          />
          <StatCard
            label="Completed"
            value={String(t.completed)}
            icon={CheckCircle2}
            tone="success"
            hint="Marked done by your team"
          />
          <StatCard
            label="Estimated cost"
            value={t.cost.max > 0 ? formatINR(t.cost.max) : "—"}
            icon={IndianRupee}
            tone="warning"
            hint={t.cost.max > 0 ? `From ${formatINR(t.cost.min)} — indicative only` : "Run an analysis to estimate"}
          />
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="elevated-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-semibold text-foreground">Product compliance</h2>
            <Link to="/products" className="text-xs font-semibold text-brand hover:underline">
              View all
            </Link>
          </div>
          {products.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No products yet. Add your first product to start tracking compliance.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {products.slice(0, 5).map((p) => {
                const m = productMetrics(p);
                return (
                  <li key={p.id}>
                    <Link
                      to="/products/$productId"
                      params={{ productId: p.id }}
                      className="block rounded-xl border border-border bg-surface p-3.5 transition-colors hover:border-brand/30 hover:bg-accent"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground">{p.name}</span>
                        <HealthBadge health={m.health} />
                      </div>
                      <div className="mt-2.5 flex items-center gap-3">
                        <ProgressBar value={m.progress} />
                        <span className="shrink-0 text-xs font-semibold text-muted-foreground">
                          {m.progress}%
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="elevated-card p-5 sm:p-6">
          <h2 className="font-display text-base font-semibold text-foreground">Recommended actions</h2>
          {recs.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Nothing to act on yet — add a product and run an analysis.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {recs.map((r) => (
                <li
                  key={r.id}
                  className="flex items-start gap-3 rounded-xl border border-border bg-surface p-3.5"
                >
                  <span
                    className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg ${
                      r.priority === "High"
                        ? "bg-danger text-danger-foreground"
                        : r.priority === "Medium"
                          ? "bg-warning text-warning-foreground"
                          : "bg-success text-success-foreground"
                    }`}
                  >
                    {r.priority === "Completed" ? (
                      <CheckCircle2 className="size-4" />
                    ) : (
                      <AlertTriangle className="size-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-snug text-foreground">{r.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{r.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
