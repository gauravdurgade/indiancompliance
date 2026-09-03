import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { analyzeCompliance } from "@/lib/compliance/engine";
import { loadAssessment, saveResult } from "@/lib/compliance/store";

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

const steps = [
  "Product identified",
  "Material identified",
  "Industry identified",
  "Location considered",
  "Compliance information analyzed",
];

function AnalysisPage() {
  const navigate = useNavigate();
  const [done, setDone] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const assessment = loadAssessment();
    const timers = steps.map((_, i) => setTimeout(() => setDone(i + 1), 500 * (i + 1)));

    const finish = async () => {
      const result = await analyzeCompliance(assessment);
      saveResult(result);
      setTimeout(() => navigate({ to: "/results" }), 500 * (steps.length + 1));
    };
    void finish();

    return () => timers.forEach(clearTimeout);
  }, [navigate]);

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl flex-col items-center justify-center px-4">
        <div className="card-shadow w-full rounded-2xl border border-border bg-card p-8 sm:p-10">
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
                    className={`size-5 transition-colors ${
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
        </div>
      </main>
    </div>
  );
}
