import { CheckCircle2, CircleDashed, Clock, HelpCircle, MinusCircle } from "lucide-react";
import type { TrackStatus } from "@/lib/company/types";
import { cn } from "@/lib/utils";

const styles: Record<TrackStatus, string> = {
  Completed: "bg-success text-success-foreground border-success-foreground/25",
  "In Progress": "bg-info text-info-foreground border-info-foreground/25",
  Pending: "bg-warning text-warning-foreground border-warning-foreground/25",
  "Needs Verification": "bg-violet/12 text-violet border-violet/30",
  "Not Applicable": "bg-neutral-status text-neutral-status-foreground border-border",
};

const icons: Record<TrackStatus, typeof CheckCircle2> = {
  Completed: CheckCircle2,
  "In Progress": Clock,
  Pending: CircleDashed,
  "Needs Verification": HelpCircle,
  "Not Applicable": MinusCircle,
};

export function TrackBadge({ status, className }: { status: TrackStatus; className?: string }) {
  const Icon = icons[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none",
        styles[status],
        className,
      )}
    >
      <Icon className="size-3.5" />
      {status}
    </span>
  );
}

const healthStyles: Record<string, string> = {
  Completed: "bg-success text-success-foreground border-success-foreground/25",
  "Mostly Complete": "bg-teal text-teal-foreground border-teal-foreground/25",
  "In Progress": "bg-info text-info-foreground border-info-foreground/25",
  "Attention Required": "bg-danger text-danger-foreground border-danger-foreground/25",
  "Not Analysed": "bg-neutral-status text-neutral-status-foreground border-border",
};

export function HealthBadge({ health }: { health: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none",
        healthStyles[health] ?? healthStyles["Not Analysed"],
      )}
    >
      {health}
    </span>
  );
}
