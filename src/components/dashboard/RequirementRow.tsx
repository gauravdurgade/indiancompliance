import { ChevronDown, ExternalLink, IndianRupee, Landmark, Lightbulb, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { TrackBadge } from "@/components/dashboard/TrackBadge";
import { TRACK_STATUSES, type TrackStatus } from "@/lib/company/types";
import { costRange, type Requirement } from "@/lib/compliance/types";

export function RequirementRow({
  requirement,
  track,
  onTrackChange,
}: {
  requirement: Requirement;
  track?: TrackStatus;
  onTrackChange?: (status: TrackStatus) => void;
}) {
  const [open, setOpen] = useState(false);
  const cost = costRange(requirement);

  const edge: Record<string, string> = {
    "Indian Standards": "before:bg-chakra",
    "Testing & Safety": "before:bg-violet",
    Certification: "before:bg-india-green",
    "Approvals & Licences": "before:bg-saffron",
  };

  return (
    <article
      className={`elevated-card relative overflow-hidden before:absolute before:inset-y-0 before:left-0 before:w-1 ${
        edge[requirement.category] ?? "before:bg-brand"
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-start gap-3 py-4 pl-5 pr-4 text-left sm:pl-6 sm:pr-5"
      >
        <ChevronDown
          className={`mt-1 size-4 shrink-0 text-brand transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-[15px] font-semibold leading-snug text-foreground">
              {requirement.name}
            </h3>
            <StatusBadge status={requirement.status} />
            {track && <TrackBadge status={track} />}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            <span className="font-medium">{requirement.category}</span>
            <span className="inline-flex items-center gap-1.5">
              <Landmark className="size-3.5" />
              {requirement.authority}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-foreground">
              <IndianRupee className="size-3.5 text-brand" />
              {cost ?? "Estimate unavailable"}
            </span>
          </div>
        </div>
      </button>

      {open && (
        <div className="fade-up space-y-3.5 border-t border-border bg-surface/60 px-4 py-4 sm:px-5">
          <p className="text-sm leading-relaxed text-muted-foreground">{requirement.description}</p>

          <div className="flex items-start gap-2.5 rounded-lg border border-border/70 bg-card px-3 py-2.5">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-brand" />
            <p className="text-xs leading-relaxed text-foreground">
              <span className="font-semibold">Why it matches: </span>
              {requirement.whyItMatches}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-card p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Estimated cost
              </p>
              <p className="mt-1.5 font-display text-lg font-bold text-foreground">
                {cost ?? "Needs verification"}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {requirement.costBasis ?? "Needs Verification"} · {requirement.costConfidence ?? "Low"}{" "}
                cost confidence
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Next action
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-foreground">{requirement.nextAction}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {requirement.sourceUrl ? (
              <a
                href={requirement.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-brand/25 bg-brand/5 px-2.5 py-1.5 text-[11px] font-semibold text-brand transition-colors hover:bg-brand/10"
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

            {onTrackChange && (
              <label className="flex items-center gap-2 text-[11px] font-semibold text-muted-foreground">
                Mark as
                <select
                  value={track ?? "Pending"}
                  onChange={(e) => onTrackChange(e.target.value as TrackStatus)}
                  className="rounded-md border border-input bg-card px-2.5 py-1.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {TRACK_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
