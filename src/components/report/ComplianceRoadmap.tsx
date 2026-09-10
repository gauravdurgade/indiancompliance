import { Check } from "lucide-react";
import type { TrackStatus } from "@/lib/company/types";
import { formatINR, totalCost, type Category, type Requirement } from "@/lib/compliance/types";

type Phase = {
  title: string;
  blurb: string;
  dependency: string;
  category?: Category;
};

const phases: Phase[] = [
  {
    title: "Identify relevant standards",
    blurb: "Confirm the Indian Standards your product is measured against.",
    dependency: "Starts immediately",
    category: "Indian Standards",
  },
  {
    title: "Conduct testing",
    blurb: "Complete laboratory testing and safety validation.",
    dependency: "Depends on standards being identified",
    category: "Testing & Safety",
  },
  {
    title: "Obtain certification",
    blurb: "Apply for the certification marks your category requires.",
    dependency: "Depends on successful test reports",
    category: "Certification",
  },
  {
    title: "Complete approvals & licences",
    blurb: "Secure regulatory approvals and state-level licences.",
    dependency: "Runs alongside certification",
    category: "Approvals & Licences",
  },
  {
    title: "Maintain compliance",
    blurb: "Track renewals, surveillance audits and specification changes.",
    dependency: "Ongoing once certified",
  },
];

const priorityStyle: Record<string, string> = {
  High: "bg-danger text-danger-foreground",
  Medium: "bg-warning text-warning-foreground",
  Ongoing: "bg-info text-info-foreground",
  Complete: "bg-india-green-soft text-india-green-foreground",
};

/** Step-by-step compliance journey with status, cost and priority per phase. */
export function ComplianceRoadmap({
  requirements,
  tracking,
}: {
  requirements: Requirement[];
  tracking?: Record<string, TrackStatus> | undefined;
}) {
  return (
    <section className="card-shadow rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-base font-semibold text-foreground">Compliance roadmap</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Discover → Understand → Estimate → Act → Track
      </p>

      <ol className="mt-6 space-y-5">
        {phases.map((phase, i) => {
          const items = phase.category
            ? requirements.filter((r) => r.category === phase.category && r.status !== "Not Applicable")
            : [];
          const done = items.filter((r) => (tracking?.[r.id] ?? "Pending") === "Completed").length;
          const complete = items.length > 0 && done === items.length;
          const cost = totalCost(items);
          const priority = phase.category
            ? complete
              ? "Complete"
              : items.length === 0
                ? "Medium"
                : phase.category === "Indian Standards" || phase.category === "Testing & Safety"
                  ? "High"
                  : "Medium"
            : "Ongoing";

          return (
            <li key={phase.title} className="relative pl-11">
              <span
                className={`absolute left-0 top-0 flex size-8 items-center justify-center rounded-full font-display text-xs font-bold ${
                  complete
                    ? "bg-india-green text-india-green-soft"
                    : "brand-gradient text-brand-foreground"
                }`}
              >
                {complete ? <Check className="size-4" /> : String(i + 1).padStart(2, "0")}
              </span>
              {i < phases.length - 1 && (
                <span className="absolute left-[15px] top-9 h-[calc(100%+0.5rem)] w-px bg-border" />
              )}

              <div className="rounded-xl border border-border bg-surface p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">{phase.title}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${priorityStyle[priority]}`}
                  >
                    {priority === "Complete" ? "Completed" : `${priority} priority`}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{phase.blurb}</p>

                <dl className="mt-3 grid gap-2 text-[11px] sm:grid-cols-3">
                  <div className="rounded-lg bg-card px-2.5 py-2">
                    <dt className="text-muted-foreground">Status</dt>
                    <dd className="mt-0.5 font-semibold text-foreground">
                      {phase.category ? `${done}/${items.length} complete` : "Continuous"}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-card px-2.5 py-2">
                    <dt className="text-muted-foreground">Estimated cost</dt>
                    <dd className="mt-0.5 font-semibold text-foreground">
                      {cost.max > 0 ? `${formatINR(cost.min)} – ${formatINR(cost.max)}` : "—"}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-card px-2.5 py-2">
                    <dt className="text-muted-foreground">Dependencies</dt>
                    <dd className="mt-0.5 font-medium text-foreground">{phase.dependency}</dd>
                  </div>
                </dl>

                {items.length > 0 && (
                  <ul className="mt-2.5 flex flex-wrap gap-1.5">
                    {items.map((r) => (
                      <li
                        key={r.id}
                        className="rounded-md border border-border bg-card px-2 py-1 text-[11px] font-medium text-muted-foreground"
                      >
                        {r.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
