import { CheckCircle2, AlertTriangle, HelpCircle, MinusCircle } from "lucide-react";
import type { Status } from "@/lib/compliance/types";
import { cn } from "@/lib/utils";

const styles: Record<Status, string> = {
  Applicable: "bg-success text-success-foreground",
  "Potentially Applicable": "bg-warning text-warning-foreground",
  "Needs Verification": "bg-warning text-warning-foreground",
  "Not Applicable": "bg-neutral-status text-neutral-status-foreground",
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
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        styles[status],
        className,
      )}
    >
      <Icon className="size-3.5" />
      {status}
    </span>
  );
}
