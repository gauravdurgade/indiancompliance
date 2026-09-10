import { BadgeCheck, FileText, FlaskConical, Info, Landmark } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  COST_DISCLAIMER,
  costByCategory,
  formatINR,
  totalCost,
  type Category,
  type Requirement,
} from "@/lib/compliance/types";

export const categoryIcon: Record<Category, LucideIcon> = {
  "Indian Standards": FileText,
  "Testing & Safety": FlaskConical,
  Certification: BadgeCheck,
  "Approvals & Licences": Landmark,
};

export const categoryAccent: Record<Category, string> = {
  "Indian Standards": "bg-info text-info-foreground",
  "Testing & Safety": "bg-violet/12 text-violet",
  Certification: "bg-india-green-soft text-india-green-foreground",
  "Approvals & Licences": "bg-saffron-soft text-saffron-foreground",
};

const barColor: Record<Category, string> = {
  "Indian Standards": "bg-brand",
  "Testing & Safety": "bg-violet",
  Certification: "bg-india-green",
  "Approvals & Licences": "bg-saffron",
};

function range(min: number, max: number): string {
  if (max <= 0) return "Needs verification";
  return min === max ? formatINR(min) : `${formatINR(min)} – ${formatINR(max)}`;
}

/** Category-wise indicative compliance cost with an overall total. */
export function CostSummary({ requirements }: { requirements: Requirement[] }) {
  const rows = costByCategory(requirements).filter((r) => r.count > 0);
  const total = totalCost(requirements);
  const peak = Math.max(1, ...rows.map((r) => r.max));

  return (
    <section className="card-shadow rounded-2xl border border-border bg-card p-5 sm:p-6">
      <h2 className="font-display text-base font-semibold text-foreground">
        Estimated compliance cost
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">Indicative ranges by category</p>

      <ul className="mt-5 space-y-4">
        {rows.map((row) => {
          const Icon = categoryIcon[row.category];
          const width = row.max > 0 ? Math.max(6, Math.round((row.max / peak) * 100)) : 0;
          return (
            <li key={row.category}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
                  <Icon className="size-3.5 text-muted-foreground" />
                  {row.category}
                </span>
                <span className="text-xs font-semibold text-muted-foreground">
                  {range(row.min, row.max)}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${barColor[row.category]}`}
                  style={{ width: `${width}%` }}
                />
              </div>
            </li>
          );
        })}
        {rows.length === 0 && (
          <li className="text-sm text-muted-foreground">No cost estimates available yet.</li>
        )}
      </ul>

      <div className="mt-5 rounded-xl border border-brand/20 bg-brand/6 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Estimated total compliance cost
        </p>
        <p className="brand-text-gradient mt-1 font-display text-2xl font-bold">
          {range(total.min, total.max)}
        </p>
      </div>

      <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        {COST_DISCLAIMER} Actual amounts vary with the authority, laboratory, product specification,
        testing scope and location.
      </p>
    </section>
  );
}
