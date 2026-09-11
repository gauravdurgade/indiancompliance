import { ArrowRight, ExternalLink, Landmark, Lightbulb, ShieldAlert } from "lucide-react";
import type { Requirement } from "@/lib/compliance/types";
import { StatusBadge } from "./StatusBadge";

const confidenceStyles: Record<string, string> = {
  High: "bg-success text-success-foreground",
  Medium: "bg-warning text-warning-foreground",
  Low: "bg-neutral-status text-neutral-status-foreground",
};

const categoryEdge: Record<string, string> = {
  "Indian Standards": "before:bg-chakra",
  "Testing & Safety": "before:bg-violet",
  Certification: "before:bg-india-green",
  "Approvals & Licences": "before:bg-saffron",
};

export function RequirementCard({ requirement }: { requirement: Requirement }) {
  return (
    <article
      className={`elevated-card group relative flex flex-col overflow-hidden p-5 pl-6 before:absolute before:inset-y-0 before:left-0 before:w-1 ${
        categoryEdge[requirement.category] ?? "before:bg-brand"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-[15px] font-semibold leading-snug text-foreground">
          {requirement.name}
        </h3>
        <StatusBadge status={requirement.status} className="shrink-0" />
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        <span
          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
            confidenceStyles[requirement.confidence] ?? confidenceStyles["Low"]
          }`}
        >
          {requirement.confidence} relevance
        </span>
        <span className="text-[11px] text-muted-foreground">{requirement.category}</span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{requirement.description}</p>

      <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-border/70 bg-surface px-3 py-2.5">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" />
        <p className="text-xs leading-relaxed text-surface-foreground">
          <span className="font-semibold">Why it matches: </span>
          {requirement.whyItMatches}
        </p>
      </div>

      <div className="mt-3 flex items-start gap-2.5 px-0.5">
        <ArrowRight className="mt-0.5 size-3.5 shrink-0 text-primary" />
        <p className="text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">Next action: </span>
          {requirement.nextAction}
        </p>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5 text-xs">
        <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
          <Landmark className="size-3.5" />
          {requirement.authority}
        </span>
        {requirement.sourceUrl ? (
          <a
            href={requirement.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-primary/25 bg-primary/5 px-2.5 py-1 text-[11px] font-semibold text-primary transition-colors hover:bg-primary/10"
          >
            View Official Source
            <ExternalLink className="size-3" />
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldAlert className="size-3.5" />
            Source verification required
          </span>
        )}
      </div>
    </article>
  );
}
