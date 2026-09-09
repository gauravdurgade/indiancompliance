import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Loader2, MapPin, Package, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { attachAnalysis, clearLinkedProduct, getLinkedProduct } from "@/lib/company/store";
import { analyzeCompliance } from "@/lib/compliance/engine";
import { loadAssessment, saveResult } from "@/lib/compliance/store";
import type { Assessment } from "@/lib/compliance/types";

export const Route = createFileRoute("/analysis")({
  head: () => ({
    meta: [
      { title: "AI Analysis — Compliance Navigator" },
      { name: "description", content: "Analysing your product against Indian standards and compliance requirements." },
      { property: "og:title", content: "AI Analysis — Compliance Navigator" },
      { property: "og:description", content: "Analysing your product against Indian standards and compliance requirements." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AnalysisPage,
});

function buildSteps(a: Assessment): string[] {
  return [
    `Product information received — ${a.product}`,
    `Business profile assessed — ${a.businessType}, ${a.industry}`,
    `Material and intended use identified — ${a.material}, ${a.intendedUse}`,
    `Location requirements considered — ${a.city}, ${a.state}`,
    "Relevant Indian standards searched",
    "Requirements ranked by relevance",
    "Compliance roadmap generated",
  ];
}

function AnalysisPage() {
  const navigate = useNavigate();
  const [assessment] = useState<Assessment>(() => loadAssessment());
  const [steps] = useState<string[]>(() => buildSteps(loadAssessment()));
  const [done, setDone] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const started = useRef(false);

  const run = useCallback(async () => {
    setError(null);
    setDone(0);
    timers.current.forEach(clearTimeout);
    // Progress the checklist while the real request is in flight; the last
    // step only completes once the AI response arrives.
    timers.current = steps.slice(0, -1).map((_, i) => setTimeout(() => setDone(i + 1), 350 * (i + 1)));

    try {
      const result = await analyzeCompliance(assessment);
      saveResult(result);
      setDone(steps.length);
      const linked = getLinkedProduct();
      if (linked) {
        attachAnalysis(linked, result);
        clearLinkedProduct();
        timers.current.push(
          setTimeout(
            () => void navigate({ to: "/products/$productId", params: { productId: linked } }),
            400,
          ),
        );
      } else {
        timers.current.push(setTimeout(() => void navigate({ to: "/results" }), 400));
      }
    } catch (err) {
      timers.current.forEach(clearTimeout);
      setError(err instanceof Error ? err.message : "Unable to generate recommendations right now. Please retry.");
    }
  }, [assessment, navigate, steps]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void run();
    return () => timers.current.forEach(clearTimeout);
  }, [run]);

  return (
    <div className="min-h-screen bg-surface">
      <AppHeader />
      <main className="mx-auto flex min-h-[calc(100vh-68px)] max-w-xl flex-col items-center justify-center px-4 py-12">
        <div className="card-shadow-lg fade-up w-full rounded-2xl border border-border bg-card p-7 sm:p-9">
          {error ? (
            <>
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-warning">
                  <AlertTriangle className="size-5 text-warning-foreground" />
                </span>
                <h1 className="text-lg font-semibold text-foreground">Analysis could not complete</h1>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{error}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => void run()}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <RotateCcw className="size-4" />
                  Retry
                </button>
                <button
                  onClick={() => void navigate({ to: "/assessment" })}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                >
                  Edit Assessment
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3">
                <Loader2 className="mt-0.5 size-5 animate-spin text-primary" />
                <div>
                  <h1 className="text-lg font-semibold text-foreground">
                    Analysing Your Compliance Profile
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Package className="size-3.5" />
                      {assessment.product}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="size-3.5" />
                      {assessment.city}, {assessment.state}
                    </span>
                  </div>
                </div>
              </div>

              <ul className="mt-8 space-y-3.5">
                {steps.map((step, i) => {
                  const complete = i < done;
                  const active = i === done;
                  return (
                    <li
                      key={step}
                      className={`flex items-center gap-3 text-sm transition-all duration-500 ${
                        complete
                          ? "text-foreground"
                          : active
                            ? "pulse-soft text-muted-foreground"
                            : "text-muted-foreground/40"
                      }`}
                    >
                      <CheckCircle2
                        className={`size-4.5 shrink-0 transition-colors ${
                          complete ? "text-success-foreground" : "text-muted-foreground/30"
                        }`}
                      />
                      {step}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                  style={{ width: `${(done / steps.length) * 100}%` }}
                />
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                This usually takes a few seconds. Please keep this page open.
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
