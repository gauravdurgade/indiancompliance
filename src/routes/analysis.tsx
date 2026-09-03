import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Loader2, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { analyzeCompliance } from "@/lib/compliance/engine";
import { loadAssessment, saveResult } from "@/lib/compliance/store";
import type { Assessment } from "@/lib/compliance/types";

export const Route = createFileRoute("/analysis")({
  head: () => ({
    meta: [
      { title: "AI Analysis — Compliance Navigator" },
      { name: "description", content: "Analyzing your product against Indian standards and compliance requirements." },
      { property: "og:title", content: "AI Analysis — Compliance Navigator" },
      { property: "og:description", content: "Analyzing your product against Indian standards and compliance requirements." },
    ],
  }),
  component: AnalysisPage,
});

function buildSteps(a: Assessment): string[] {
  return [
    `Product information received — ${a.product}`,
    `Product attributes extracted — ${a.businessType}, ${a.industry}`,
    `Material and intended use identified — ${a.material}, ${a.intendedUse}`,
    `Location requirements considered — ${a.city}, ${a.state}`,
    "Relevant standards searched",
    "Requirements ranked by relevance",
    "Compliance recommendations generated",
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
      timers.current.push(setTimeout(() => void navigate({ to: "/results" }), 400));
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
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl flex-col items-center justify-center px-4 py-10">
        <div className="card-shadow w-full rounded-2xl border border-border bg-card p-8 sm:p-10">
          {error ? (
            <>
              <div className="flex items-center gap-3">
                <AlertTriangle className="size-6 text-warning-foreground" />
                <h1 className="text-xl font-semibold text-foreground">Analysis could not complete</h1>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{error}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => void run()}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  <RotateCcw className="size-4" />
                  Retry
                </button>
                <button
                  onClick={() => void navigate({ to: "/assessment" })}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-medium text-foreground hover:bg-accent"
                >
                  Edit Assessment
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <Loader2 className="size-6 animate-spin text-primary" />
                <h1 className="text-xl font-semibold text-foreground">Analyzing your requirements...</h1>
              </div>
              <ul className="mt-8 space-y-4">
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
                        className={`size-5 shrink-0 transition-colors ${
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
            </>
          )}
        </div>
      </main>
    </div>
  );
}
