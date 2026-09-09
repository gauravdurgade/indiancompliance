import type { TrackStatus } from "@/lib/company/types";
import type { Requirement } from "@/lib/compliance/types";
import { TrackBadge } from "./TrackBadge";

const phases: { title: string; blurb: string; match: (r: Requirement) => boolean }[] = [
  {
    title: "Discover standards",
    blurb: "Identify the Indian standards your product is measured against.",
    match: (r) => r.category === "Indian Standards",
  },
  {
    title: "Test & validate",
    blurb: "Complete laboratory testing and safety validation.",
    match: (r) => r.category === "Testing & Safety",
  },
  {
    title: "Certify",
    blurb: "Obtain the certification marks required for your category.",
    match: (r) => r.category === "Certification",
  },
  {
    title: "Approvals & licences",
    blurb: "Secure regulatory approvals and state-level licences.",
    match: (r) => r.category === "Approvals & Licences",
  },
];

export function Roadmap({
  requirements,
  tracking,
}: {
  requirements: Requirement[];
  tracking?: Record<string, TrackStatus>;
}) {
  return (
    <section className="card-shadow rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-base font-semibold text-foreground">Compliance roadmap</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Discover → Understand → Estimate → Act → Track
      </p>

      <ol className="mt-6 space-y-6">
        {phases.map((phase, i) => {
          const items = requirements.filter(phase.match);
          const done = items.filter((r) => (tracking?.[r.id] ?? "Pending") === "Completed").length;
          return (
            <li key={phase.title} className="relative pl-10">
              <span className="brand-gradient absolute left-0 top-0 flex size-7 items-center justify-center rounded-full font-display text-xs font-bold text-brand-foreground">
                {i + 1}
              </span>
              {i < phases.length - 1 && (
                <span className="absolute left-[13px] top-8 h-[calc(100%+0.6rem)] w-px bg-border" />
              )}
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-foreground">{phase.title}</h3>
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  {done}/{items.length} complete
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{phase.blurb}</p>
              {items.length > 0 && (
                <ul className="mt-2.5 space-y-1.5">
                  {items.map((r) => (
                    <li
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2"
                    >
                      <span className="text-xs font-medium text-foreground">{r.name}</span>
                      <TrackBadge status={tracking?.[r.id] ?? "Pending"} />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
