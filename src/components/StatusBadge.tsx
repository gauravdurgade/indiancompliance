import { CheckCircle2, AlertTriangle, HelpCircle, MinusCircle } from "lucide-react";
import type { Status } from "@/lib/compliance/types";
import { cn } from "@/lib/utils";

const styles: Record<Status, string> = {
  Applicable: "bg-success text-success-foreground border-success-foreground/20",
  "Potentially Applicable": "bg-warning text-warning-foreground border-warning-foreground/20",
  "Needs Verification": "bg-info text-info-foreground border-info-foreground/20",
  "Not Applicable": "bg-neutral-status text-neutral-status-foreground border-border",
};

const icons: Record<Status, typeof CheckCircle2> = {
  Applicable: CheckCircle2,
  "Potentially Applicable": AlertTriangle,
  "Needs Verification": HelpCircle,
  "Not Applicable": MinusCircle,
};

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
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

export const statusDotClass: Record<Status, string> = {
  Applicable: "bg-success-foreground",
  "Potentially Applicable": "bg-warning-foreground",
  "Needs Verification": "bg-info-foreground",
  "Not Applicable": "bg-neutral-status-foreground",
};
