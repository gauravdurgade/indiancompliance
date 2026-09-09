import { Info } from "lucide-react";
import { COST_DISCLAIMER, formatINR, type Requirement } from "@/lib/compliance/types";

export function CostPanel({ requirements }: { requirements: Requirement[] }) {
  const items = requirements
    .filter(
      (r) =>
        r.status !== "Not Applicable" &&
        typeof r.estimatedCostMax === "number" &&
        (r.estimatedCostMax ?? 0) > 0,
    )
    .sort((a, b) => (b.estimatedCostMax ?? 0) - (a.estimatedCostMax ?? 0))
    .slice(0, 6);

  const totalMin = requirements.reduce(
    (a, r) => a + (r.status === "Not Applicable" ? 0 : Math.max(0, r.estimatedCostMin ?? 0)),
    0,
  );
  const totalMax = requirements.reduce(
    (a, r) => a + (r.status === "Not Applicable" ? 0 : Math.max(0, r.estimatedCostMax ?? 0)),
    0,
  );
  const peak = items[0]?.estimatedCostMax ?? 1;

  return (
    <section className="card-shadow panel-tint rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold text-foreground">
            Estimated compliance cost
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">Indicative ranges across applicable requirements</p>
        </div>
        <p className="font-display text-2xl font-bold brand-text-gradient">
          {totalMax > 0 ? `${formatINR(totalMin)} – ${formatINR(totalMax)}` : "Needs verification"}
        </p>
      </div>

      {items.length > 0 ? (
        <ul className="mt-5 space-y-3.5">
          {items.map((r) => {
            const width = Math.max(6, Math.round(((r.estimatedCostMax ?? 0) / peak) * 100));
            return (
              <li key={r.id}>
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="truncate font-medium text-foreground">{r.name}</span>
                  <span className="shrink-0 font-semibold text-muted-foreground">
                    {formatINR(r.estimatedCostMin ?? 0)} – {formatINR(r.estimatedCostMax ?? 0)}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="brand-gradient h-full rounded-full transition-all duration-700"
                    style={{ width: `${width}%` }}
                  />
                </div>
                <p className="mt-1 text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                  {r.costBasis ?? "Needs Verification"}
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-5 text-sm text-muted-foreground">
          No cost estimate could be responsibly derived for this product yet.
        </p>
      )}

      <p className="mt-5 flex items-start gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        {COST_DISCLAIMER}
      </p>
    </section>
  );
}
