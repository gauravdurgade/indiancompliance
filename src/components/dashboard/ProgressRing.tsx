export function ProgressRing({
  value,
  size = 148,
  label = "Overall Compliance",
}: {
  value: number;
  size?: number;
  label?: string;
}) {
  const pct = Math.max(0, Math.min(100, value));
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  // Colour communicates readiness at a glance: red → amber → blue → green.
  const stops =
    pct >= 80
      ? ["var(--color-india-green)", "var(--color-teal-foreground)"]
      : pct >= 50
        ? ["var(--color-brand)", "var(--color-india-green)"]
        : pct >= 25
          ? ["var(--color-saffron)", "var(--color-brand)"]
          : ["var(--color-destructive)", "var(--color-saffron)"];

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={stops[0]} />
            <stop offset="100%" stopColor={stops[1]} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth={stroke}
        />

        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * pct) / 100}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-3xl font-bold text-foreground">{pct}%</span>
        <span className="mt-1 max-w-[90px] text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {label}
        </span>
      </div>
      <span className="sr-only">{`${label}: ${pct} percent`}</span>
    </div>
  );
}

export function ProgressBar({ value, className = "" }: { value: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  const fill =
    pct >= 80
      ? "bg-gradient-to-r from-india-green to-teal-foreground"
      : pct >= 50
        ? "bg-gradient-to-r from-brand to-india-green"
        : pct >= 25
          ? "bg-gradient-to-r from-saffron to-brand"
          : "bg-gradient-to-r from-destructive to-saffron";
  return (
    <div className={`h-2.5 w-full overflow-hidden rounded-full bg-muted ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-700 ease-out ${fill}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
