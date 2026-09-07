import { cn } from "@/lib/utils";

/** Refined compass mark used across the app. */
export function CompassMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy text-navy-foreground",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-5" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.4" opacity="0.55" />
        <path
          d="M15.4 8.6 13.6 13.6 8.6 15.4 10.4 10.4z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex flex-col leading-none">
      <span className="font-display text-[15px] font-semibold tracking-tight text-foreground sm:text-base">
        Compliance Navigator
      </span>
      {!compact && (
        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Indian Standards Discovery
        </span>
      )}
    </span>
  );
}
