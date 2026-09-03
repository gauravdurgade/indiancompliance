import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, FileText, FlaskConical, Landmark, ScrollText, ShieldCheck } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { RequirementCard } from "@/components/RequirementCard";
import { loadResult } from "@/lib/compliance/store";
import type { Category } from "@/lib/compliance/types";

export const Route = createFileRoute("/results")({
  head: () => ({
    meta: [
      { title: "Compliance Results — Compliance Navigator" },
      { name: "description", content: "Standards, testing, certification and approval requirements for your product." },
      { property: "og:title", content: "Compliance Results — Compliance Navigator" },
      { property: "og:description", content: "Standards, testing, certification and approval requirements for your product." },
    ],
  }),
  component: ResultsPage,
});

const categories: { name: Category; icon: typeof FileText }[] = [
  { name: "Indian Standards", icon: FileText },
  { name: "Testing & Safety", icon: FlaskConical },
  { name: "Certification", icon: ShieldCheck },
  { name: "Approvals & Licences", icon: Landmark },
];

const explanations = [
  "Product category match",
  "Material match",
  "Intended-use match",
  "Industry match",
  "Location considered",
  "Source-backed recommendation",
];

function ResultsPage() {
  const result = loadResult();

  if (!result) {
    return (
      <div className="min-h-screen">
        <AppHeader />
        <main className="mx-auto max-w-xl px-4 py-24 text-center">
          <h1 className="text-xl font-semibold text-foreground">No assessment found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Run a new assessment to see compliance results.
          </p>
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

  const { assessment, requirements } = result;

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="fade-up flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Compliance Results
            </h1>
            <div className="mt-3 flex flex-wrap gap-2">
              {[assessment.product, assessment.quantity, `${assessment.state}, India`].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
          <Link
            to="/summary"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] hover:bg-primary/90"
          >
            <ScrollText className="size-4" />
            Generate Compliance Summary
          </Link>
        </div>

        <div className="mt-10 space-y-12">
          {categories.map((cat, ci) => {
            const items = requirements.filter((r) => r.category === cat.name);
            return (
              <section key={cat.name} className="fade-up" style={{ animationDelay: `${ci * 0.08}s` }}>
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-accent">
                    <cat.icon className="size-4 text-primary" />
                  </span>
                  <h2 className="text-lg font-semibold text-foreground">{cat.name}</h2>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {items.length}
                  </span>
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {items.map((r) => (
                    <RequirementCard key={r.id} requirement={r} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <section className="card-shadow fade-up mt-14 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-foreground">Why these results?</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {explanations.map((e) => (
              <li key={e} className="flex items-center gap-2.5 text-sm text-foreground">
                <CheckCircle2 className="size-4 shrink-0 text-success-foreground" />
                {e}
              </li>
            ))}
          </ul>
          <p className="mt-6 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
            AI-generated guidance. Verify critical requirements with the relevant authority before
            making compliance decisions.
          </p>
        </section>
      </main>
    </div>
  );
}
