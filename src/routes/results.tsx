import { createFileRoute, Link } from "@tanstack/react-router";
import { BookmarkCheck, CheckCircle2, ScrollText } from "lucide-react";
import { useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { ComplianceReport } from "@/components/report/ComplianceReport";
import { matchingSignals } from "@/lib/compliance/engine";
import { loadResult, saveToLibrary } from "@/lib/compliance/store";
import { DISCLAIMER } from "@/lib/compliance/types";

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

function ResultsPage() {
  const result = loadResult();
  const [saved, setSaved] = useState(false);

  if (!result) {
    return (
      <div className="app-canvas min-h-screen">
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

  const { assessment } = result;
  const signals = matchingSignals(assessment);
  const chips = [
    assessment.industry,
    `${assessment.city}, ${assessment.state}`,
    assessment.businessStage,
  ].filter(Boolean);

  return (
    <div className="app-canvas min-h-screen">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="fade-up mb-5 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <span
              key={chip}
              className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground"
            >
              {chip}
            </span>
          ))}
        </div>

        <ComplianceReport
          result={result}
          headline={assessment.product}
          subline="Standards, testing, certification and licences identified for this product."
          actions={
            <>
              <button
                onClick={() => {
                  saveToLibrary(result);
                  setSaved(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
              >
                <BookmarkCheck className="size-4" />
                {saved ? "Saved" : "Save Result"}
              </button>
              <Link
                to="/summary"
                className="brand-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-brand-foreground transition-opacity hover:opacity-90"
              >
                <ScrollText className="size-4" />
                Compliance Summary
              </Link>
            </>
          }
          footer={
            <section className="card-shadow fade-up rounded-2xl border border-border bg-card p-6 sm:p-8">
              <h2 className="font-display text-lg font-semibold text-foreground">Why these results?</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                These signals from your assessment shaped the requirements above.
              </p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {signals.map((e) => (
                  <li
                    key={e}
                    className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground"
                  >
                    <CheckCircle2 className="size-4 shrink-0 text-india-green" />
                    {e}
                  </li>
                ))}
              </ul>
              <p className="mt-7 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
                {DISCLAIMER}
              </p>
            </section>
          }
        />
      </main>
    </div>
  );
}
