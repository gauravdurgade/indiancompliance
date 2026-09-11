import type { LucideIcon } from "lucide-react";

const tones = {
  brand: {
    chip: "bg-brand text-brand-foreground shadow-[0_8px_18px_-10px_var(--color-brand)]",
    tint: "from-brand/10 via-brand/4",
    edge: "hover:border-brand/35",
  },
  success: {
    chip: "bg-india-green text-india-green-soft shadow-[0_8px_18px_-10px_var(--color-india-green)]",
    tint: "from-india-green/12 via-india-green/4",
    edge: "hover:border-india-green/35",
  },
  warning: {
    chip: "bg-saffron text-saffron-soft shadow-[0_8px_18px_-10px_var(--color-saffron)]",
    tint: "from-saffron/14 via-saffron/4",
    edge: "hover:border-saffron/35",
  },
  info: {
    chip: "bg-chakra text-background shadow-[0_8px_18px_-10px_var(--color-chakra)]",
    tint: "from-chakra/12 via-chakra/4",
    edge: "hover:border-chakra/35",
  },
  violet: {
    chip: "bg-violet text-violet-foreground shadow-[0_8px_18px_-10px_var(--color-violet)]",
    tint: "from-violet/12 via-violet/4",
    edge: "hover:border-violet/35",
  },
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
  const t = tones[tone];
  return (
    <div
      className={`elevated-card relative overflow-hidden bg-gradient-to-br ${t.tint} to-transparent p-5 ${t.edge}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </p>
        <span className={`flex size-10 items-center justify-center rounded-xl ${t.chip}`}>
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-4 font-display text-3xl font-bold leading-none text-foreground sm:text-[2rem]">
        {value}
      </p>
      {hint && <p className="mt-2 text-xs font-medium text-muted-foreground">{hint}</p>}
    </div>
  );
}
