import { ExternalLink, Landmark, Lightbulb } from "lucide-react";
import type { Requirement } from "@/lib/compliance/types";
import { StatusBadge } from "./StatusBadge";

export function RequirementCard({ requirement }: { requirement: Requirement }) {
  return (
    <div className="card-shadow flex flex-col rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold leading-snug text-foreground">{requirement.name}</h3>
        <StatusBadge status={requirement.status} className="shrink-0" />
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{requirement.description}</p>
      <div className="mt-3 flex items-start gap-2 rounded-lg bg-accent/60 px-3 py-2">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" />
        <p className="text-xs leading-relaxed text-accent-foreground">
          <span className="font-medium">Why it matches: </span>
          {requirement.whyItMatches}
        </p>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Landmark className="size-3.5" />
          {requirement.authority}
        </span>
        <a
          href={requirement.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          View Source
          <ExternalLink className="size-3" />
        </a>
      </div>
    </div>
  );
}
