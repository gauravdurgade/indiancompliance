import type { LucideIcon } from "lucide-react";

const tones = {
  brand: "bg-brand/10 text-brand ring-brand/20",
  success: "bg-success text-success-foreground ring-success-foreground/20",
  warning: "bg-warning text-warning-foreground ring-warning-foreground/20",
  info: "bg-info text-info-foreground ring-info-foreground/20",
  violet: "bg-violet/10 text-violet ring-violet/20",
} as const;

export type Tone = keyof typeof tones;

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "brand",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
}) {
  return (
    <div className="card-shadow panel-tint rounded-2xl border border-border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </p>
        <span className={`flex size-9 items-center justify-center rounded-lg ring-1 ${tones[tone]}`}>
          <Icon className="size-4.5" />
        </span>
      </div>
      <p className="mt-4 font-display text-3xl font-bold leading-none text-foreground sm:text-[2rem]">
        {value}
      </p>
      {hint && <p className="mt-2 text-xs font-medium text-muted-foreground">{hint}</p>}
    </div>
  );
}
