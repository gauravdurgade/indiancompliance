import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  BadgeCheck,
  BookmarkCheck,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  FlaskConical,
  Landmark,
  ScrollText,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { RequirementCard } from "@/components/RequirementCard";
import { matchingSignals } from "@/lib/compliance/engine";
import { loadResult, saveToLibrary } from "@/lib/compliance/store";
import { DISCLAIMER, type Category, type Status } from "@/lib/compliance/types";

export const Route = createFileRoute("/results")({
  head: () => ({
    meta: [
      { title: "Your Compliance Roadmap — Compliance Navigator" },
      { name: "description", content: "Standards, testing, certification and approval requirements identified for your product." },
      { property: "og:title", content: "Your Compliance Roadmap — Compliance Navigator" },
      { property: "og:description", content: "Standards, testing, certification and approval requirements identified for your product." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResultsPage,
});

const categories: { name: Category; icon: typeof FileText }[] = [
  { name: "Indian Standards", icon: FileText },
  { name: "Testing & Safety", icon: FlaskConical },
  { name: "Certification", icon: BadgeCheck },
  { name: "Approvals & Licences", icon: Landmark },
];

const countStyles: Record<Status, string> = {
  Applicable: "border-success-foreground/20 bg-success text-success-foreground",
  "Potentially Applicable": "border-warning-foreground/20 bg-warning text-warning-foreground",
  "Needs Verification": "border-info-foreground/20 bg-info text-info-foreground",
  "Not Applicable": "border-border bg-neutral-status text-neutral-status-foreground",
};

const allStatuses: Status[] = [
  "Applicable",
  "Potentially Applicable",
  "Needs Verification",
  "Not Applicable",
];

function ResultsPage() {
  const result = loadResult();
  const [saved, setSaved] = useState(false);

  if (!result) {
    return (
      <div className="min-h-screen bg-surface">
        <AppHeader />
        <main className="mx-auto max-w-xl px-4 py-24 text-center">
          <h1 className="text-xl font-semibold text-foreground">No assessment found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Run a new assessment to see your compliance roadmap.
          </p>
          <Link
            to="/assessment"
            className="mt-6 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Start New Assessment
          </Link>
        </main>
      </div>
    );
  }

  const { assessment, requirements } = result;
  const signals = matchingSignals(assessment);
  const chips = [
    assessment.product,
    assessment.industry,
    `${assessment.city}, ${assessment.state}`,
    assessment.businessStage,
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-surface">
      <AppHeader />

      {/* Roadmap header */}
      <section className="border-b border-border bg-navy">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
          <div className="fade-up flex flex-wrap items-start justify-between gap-6">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-navy-foreground/60">
                Assessment complete
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-navy-foreground sm:text-4xl">
                Your Compliance Roadmap
              </h1>
              <div className="mt-4 flex flex-wrap gap-2">
                {chips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-navy-foreground/20 bg-navy-foreground/10 px-3 py-1 text-xs font-medium text-navy-foreground"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
            <div className="no-print flex flex-wrap gap-3">
              <button
                onClick={() => {
                  saveToLibrary(result);
                  setSaved(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-navy-foreground/25 px-5 py-3 text-sm font-medium text-navy-foreground transition-colors hover:bg-navy-foreground/10"
              >
                <BookmarkCheck className="size-4" />
                {saved ? "Saved" : "Save Result"}
              </button>
              <Link
                to="/summary"
                className="inline-flex items-center gap-2 rounded-xl bg-navy-foreground px-5 py-3 text-sm font-semibold text-navy transition-opacity hover:opacity-90"
              >
                <ScrollText className="size-4" />
                Generate Compliance Summary
              </Link>
            </div>
          </div>

          {/* Status counts */}
          <div className="fade-up mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {allStatuses.map((status) => {
              const count = requirements.filter((r) => r.status === status).length;
              return (
                <div
                  key={status}
                  className={`rounded-xl border px-4 py-3.5 ${countStyles[status]}`}
                >
                  <p className="font-display text-2xl font-bold leading-none">{count}</p>
                  <p className="mt-1.5 text-xs font-semibold">{status}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* AI summary */}
        {result.summary && (
          <div className="card-shadow fade-up rounded-2xl border border-border bg-card p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-accent">
                <Sparkles className="size-4 text-primary" />
              </span>
              <h2 className="text-base font-semibold text-foreground">Assessment Summary</h2>
            </div>
            <p className="mt-3 max-w-4xl text-sm leading-relaxed text-muted-foreground">
              {result.summary}
            </p>
          </div>
        )}

        {/* Priority actions + verification */}
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {result.nextSteps.length > 0 && (
            <section className="card-shadow fade-up rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center gap-2.5">
                <ClipboardCheck className="size-4 text-primary" />
                <h2 className="text-base font-semibold text-foreground">Priority Actions</h2>
              </div>
              <ol className="mt-4 space-y-3">
                {result.nextSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </section>
          )}

          {result.verificationRequired.length > 0 && (
            <section className="card-shadow fade-up rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center gap-2.5">
                <BadgeCheck className="size-4 text-info-foreground" />
                <h2 className="text-base font-semibold text-foreground">Verification Required</h2>
              </div>
              <ul className="mt-4 space-y-2.5">
                {result.verificationRequired.map((v) => (
                  <li key={v} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-info-foreground" />
                    {v}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Warnings */}
        {result.warnings.length > 0 && (
          <div className="fade-up mt-6 rounded-2xl border border-gold/50 bg-gold/12 p-5">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="size-4 text-gold-foreground" />
              <h2 className="text-sm font-semibold text-gold-foreground">
                Warnings & Important Notes
              </h2>
            </div>
            <ul className="mt-3 space-y-1.5 pl-6">
              {result.warnings.map((w) => (
                <li key={w} className="list-disc text-xs leading-relaxed text-gold-foreground">
                  {w}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Categories */}
        <div className="mt-12 space-y-12">
          {categories.map((cat, ci) => {
            const items = requirements.filter((r) => r.category === cat.name);
            return (
              <section key={cat.name} className="fade-up" style={{ animationDelay: `${ci * 0.06}s` }}>
                <div className="mb-5 flex items-center gap-2.5 border-b border-border pb-3">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-accent">
                    <cat.icon className="size-4 text-primary" />
                  </span>
                  <h2 className="text-lg font-semibold text-foreground">{cat.name}</h2>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                    {items.length}
                  </span>
                </div>
                {items.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border bg-card px-5 py-6 text-sm text-muted-foreground">
                    No {cat.name.toLowerCase()} requirements were identified for this product. Verify
                    with the relevant authority before concluding that none apply.
                  </p>
                ) : (
                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {items.map((r) => (
                      <RequirementCard key={r.id} requirement={r} />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Explainability */}
        <section className="card-shadow fade-up mt-14 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-foreground">Why these results?</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            These signals from your assessment shaped the requirements above.
          </p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {signals.map((e) => (
              <li
                key={e}
                className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground"
              >
                <CheckCircle2 className="size-4 shrink-0 text-success-foreground" />
                {e}
              </li>
            ))}
          </ul>
          <p className="mt-7 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
            {DISCLAIMER}
          </p>
        </section>
      </main>
    </div>
  );
}
