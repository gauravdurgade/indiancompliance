import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, Download, ExternalLink } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { loadResult } from "@/lib/compliance/store";
import { DISCLAIMER } from "@/lib/compliance/types";

export const Route = createFileRoute("/summary")({
  head: () => ({
    meta: [
      { title: "Compliance Summary — Compliance Navigator" },
      { name: "description", content: "Full compliance report with standards, testing, certification, approvals and next steps." },
      { property: "og:title", content: "Compliance Summary — Compliance Navigator" },
      { property: "og:description", content: "Full compliance report with standards, testing, certification, approvals and next steps." },
    ],
  }),
  component: SummaryPage,
});

function SummaryPage() {
  const result = loadResult();

  if (!result) {
    return (
      <div className="min-h-screen">
        <AppHeader />
        <main className="mx-auto max-w-xl px-4 py-24 text-center">
          <h1 className="text-xl font-semibold text-foreground">No assessment found</h1>
          <Link
            to="/assessment"
            className="mt-6 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Start New Assessment
          </Link>
        </main>
      </div>
    );
  }

  const { assessment, requirements, nextSteps } = result;
  const byCategory = (c: string) => requirements.filter((r) => r.category === c);
  const sources = [
    ...new Map(
      requirements.filter((r) => r.sourceUrl).map((r) => [r.authority, r.sourceUrl] as const),
    ).entries(),
  ];


  const details: [string, string][] = [
    ["Product", assessment.product],
    ["Quantity", assessment.quantity],
    ["Industry", assessment.industry],
    ["Location", `${assessment.city}, ${assessment.state}, India`],
  ];

  const sections: { title: string; category: string }[] = [
    { title: "Applicable Standards", category: "Indian Standards" },
    { title: "Testing Requirements", category: "Testing & Safety" },
    { title: "Certification", category: "Certification" },
    { title: "Approvals", category: "Approvals & Licences" },
  ];

  return (
    <div className="app-canvas min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="fade-up flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Compliance Summary
          </h1>
          <button
            onClick={() => window.print()}
            className="no-print inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
          >
            <Download className="size-4" />
            Download Report
          </button>
        </div>

        <div className="card-shadow fade-up mt-8 rounded-2xl border border-border bg-card" style={{ animationDelay: "0.08s" }}>
          <div className="border-b border-border bg-navy px-6 py-5 sm:px-8 rounded-t-2xl">
            <p className="text-xs font-medium uppercase tracking-wider text-navy-foreground/70">
              Compliance Report
            </p>
            <h2 className="mt-1 text-xl font-semibold text-navy-foreground">{assessment.product}</h2>
          </div>

          <div className="grid gap-px bg-border sm:grid-cols-2">
            {details.map(([label, value]) => (
              <div key={label} className="bg-card px-6 py-4 sm:px-8">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {label}
                </p>
                <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
              </div>
            ))}
          </div>

          {result.summary && (
            <div className="border-t border-border px-6 py-5 sm:px-8">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">Overview</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{result.summary}</p>
            </div>
          )}

          {sections.map((s) => {
            const items = byCategory(s.category);
            return (
              <div key={s.title} className="border-t border-border px-6 py-5 sm:px-8">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                  {s.title}
                </h3>
                <ul className="mt-3 space-y-2">
                  {items.length === 0 ? (
                    <li className="text-sm text-muted-foreground">
                      None identified — verify with the relevant authority.
                    </li>
                  ) : (
                    items.map((r) => (
                      <li key={r.id} className="flex items-start justify-between gap-4 text-sm">
                        <span className="text-foreground">
                          {r.name}
                          <span className="ml-2 text-xs text-muted-foreground">({r.status})</span>
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">{r.authority}</span>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            );
          })}

          <div className="border-t border-border px-6 py-5 sm:px-8">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
              Recommended Next Steps
            </h3>
            <ol className="mt-3 space-y-2.5">
              {nextSteps.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-foreground">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <div className="border-t border-border px-6 py-5 sm:px-8">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">Sources</h3>
            <ul className="mt-3 space-y-1.5">
              {sources.length === 0 ? (
                <li className="text-sm text-muted-foreground">
                  No official source links could be confirmed. Check the authority websites directly.
                </li>
              ) : (
                sources.map(([authority, url]) => (
                  <li key={authority}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                    >
                      {authority}
                      <ExternalLink className="size-3" />
                    </a>
                  </li>
                ))
              )}
            </ul>
          </div>

          <div className="flex items-start gap-3 border-t border-border bg-gold/12 px-6 py-4 sm:px-8 rounded-b-2xl">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-gold-foreground" />
            <p className="text-xs leading-relaxed text-gold-foreground">{DISCLAIMER}</p>

          </div>
        </div>

        <div className="no-print mt-8 flex justify-between">
          <Link
            to="/results"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-medium text-foreground hover:bg-accent"
          >
            Back to Results
          </Link>
          <Link
            to="/assessment"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            New Assessment
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
