import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  IndianRupee,
  Sparkles,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { RequirementRow } from "@/components/dashboard/RequirementRow";
import { ComplianceRoadmap } from "@/components/report/ComplianceRoadmap";
import { CostSummary, categoryAccent, categoryIcon } from "@/components/report/CostSummary";
import type { TrackStatus } from "@/lib/company/types";
import {
  CATEGORIES,
  complianceScore,
  formatINR,
  totalCost,
  type AnalysisResult,
  type Category,
} from "@/lib/compliance/types";

type Tab = "Overview" | Category | "Roadmap";

const TABS: Tab[] = ["Overview", ...CATEGORIES, "Roadmap"];

const shortLabel: Record<string, string> = {
  "Indian Standards": "Standards",
  "Testing & Safety": "Testing",
  Certification: "Certification",
  "Approvals & Licences": "Approvals",
};

function healthOf(score: number): { label: string; className: string } {
  if (score >= 90) return { label: "Compliant", className: "bg-india-green-soft text-india-green-foreground" };
  if (score >= 70) return { label: "Mostly Complete", className: "bg-teal text-teal-foreground" };
  if (score >= 40) return { label: "In Progress", className: "bg-info text-info-foreground" };
  return { label: "Attention Required", className: "bg-danger text-danger-foreground" };
}

/**
 * The single result architecture used by both the standalone analyzer and
 * company product analysis, so both experiences stay identical.
 */
export function ComplianceReport({
  result,
  tracking,
  onTrackChange,
  headline,
  subline,
  actions,
  footer,
}: {
  result: AnalysisResult;
  tracking?: Record<string, TrackStatus> | undefined;
  onTrackChange?: ((requirementId: string, status: TrackStatus) => void) | undefined;
  headline: string;
  subline: string;
  actions?: ReactNode;
  footer?: ReactNode;
}) {
  const [tab, setTab] = useState<Tab>("Overview");
  const { requirements } = result;
  const score = complianceScore(requirements, tracking);
  const health = healthOf(score);
  const total = totalCost(requirements);

  const counts = CATEGORIES.map((c) => ({
    category: c,
    count: requirements.filter((r) => r.category === c).length,
  }));

  return (
    <div className="space-y-5">
      {/* Report header */}
      <section className="card-shadow panel-tint overflow-hidden rounded-2xl border border-border bg-card">
        <div className="tricolor-bar h-1 w-full" />
        <div className="p-5 sm:p-6">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:flex-wrap sm:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Compliance intelligence report
              </p>
              <h2 className="mt-1.5 truncate font-display text-xl font-bold text-foreground sm:text-2xl">
                {headline}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{subline}</p>
            </div>
            {actions && <div className="no-print flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
            <div className="rounded-xl border border-border bg-surface px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Compliance score
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-foreground">{score}%</p>
              <span
                className={`mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${health.className}`}
              >
                {health.label}
              </span>
            </div>
            {counts.map(({ category, count }) => {
              const Icon = categoryIcon[category];
              return (
                <div key={category} className="rounded-xl border border-border bg-surface px-4 py-3">
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    <Icon className="size-3.5" />
                    {shortLabel[category]}
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-foreground">{count}</p>
                </div>
              );
            })}
            <div className="rounded-xl border border-brand/20 bg-brand/6 px-4 py-3">
              <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                <IndianRupee className="size-3.5" />
                Estimated total
              </p>
              <p className="mt-1 font-display text-lg font-bold text-foreground">
                {total.max > 0 ? `${formatINR(total.min)} – ${formatINR(total.max)}` : "—"}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">Indicative only</p>
            </div>
          </div>
        </div>
      </section>

      {/* Category navigation */}
      <div className="no-print -mx-1 overflow-x-auto pb-1">
        <div
          role="tablist"
          aria-label="Report sections"
          className="inline-flex min-w-full gap-1 rounded-xl border border-border bg-card p-1"
        >
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              type="button"
              onClick={() => setTab(t)}
              className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                tab === t
                  ? "bg-navy text-navy-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {shortLabel[t] ?? t}
              {t !== "Overview" && t !== "Roadmap" && (
                <span className="ml-1.5 text-[10px] opacity-70">
                  {requirements.filter((r) => r.category === t).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Panels */}
      {tab === "Overview" && (
        <div className="fade-up grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            {result.summary && (
              <section className="card-shadow rounded-2xl border border-border bg-card p-5 sm:p-6">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-accent">
                    <Sparkles className="size-4 text-brand" />
                  </span>
                  <h3 className="font-display text-base font-semibold text-foreground">
                    Assessment summary
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{result.summary}</p>
              </section>
            )}

            {result.nextSteps.length > 0 && (
              <section className="card-shadow rounded-2xl border border-border bg-card p-5 sm:p-6">
                <div className="flex items-center gap-2.5">
                  <ClipboardCheck className="size-4 text-brand" />
                  <h3 className="font-display text-base font-semibold text-foreground">
                    Recommended next actions
                  </h3>
                </div>
                <ol className="mt-4 space-y-3">
                  {result.nextSteps.map((step, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-saffron text-[11px] font-bold text-navy">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <section className="card-shadow rounded-2xl border border-border bg-card p-5 sm:p-6">
              <h3 className="font-display text-base font-semibold text-foreground">
                Requirements at a glance
              </h3>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {CATEGORIES.map((c) => {
                  const Icon = categoryIcon[c];
                  const items = requirements.filter((r) => r.category === c);
                  return (
                    <li
                      key={c}
                      className="rounded-xl border border-border bg-surface p-3.5"
                    >
                      <span
                        className={`inline-flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] font-semibold ${categoryAccent[c]}`}
                      >
                        <Icon className="size-3.5" />
                        {c}
                      </span>
                      <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                        {items.length === 0
                          ? "None identified — verify with the relevant authority."
                          : items.map((r) => r.name).join(" · ")}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </section>

            {result.warnings.length > 0 && (
              <div className="rounded-2xl border border-saffron/40 bg-saffron-soft p-5">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="size-4 text-saffron-foreground" />
                  <h3 className="text-sm font-semibold text-saffron-foreground">
                    Warnings & important notes
                  </h3>
                </div>
                <ul className="mt-3 space-y-1.5 pl-5">
                  {result.warnings.map((w) => (
                    <li key={w} className="list-disc text-xs leading-relaxed text-saffron-foreground">
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="space-y-5">
            <CostSummary requirements={requirements} />

            {result.verificationRequired.length > 0 && (
              <section className="card-shadow rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center gap-2.5">
                  <BadgeCheck className="size-4 text-info-foreground" />
                  <h3 className="font-display text-sm font-semibold text-foreground">
                    Verification required
                  </h3>
                </div>
                <ul className="mt-3 space-y-2">
                  {result.verificationRequired.map((v) => (
                    <li key={v} className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-info-foreground" />
                      {v}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <OfficialSources result={result} />
          </div>
        </div>
      )}

      {CATEGORIES.includes(tab as Category) && (
        <CategoryPanel
          category={tab as Category}
          result={result}
          tracking={tracking}
          {...(onTrackChange ? { onTrackChange } : {})}
        />
      )}

      {tab === "Roadmap" && (
        <div className="fade-up grid gap-5 lg:grid-cols-[1fr_360px]">
          <ComplianceRoadmap requirements={requirements} {...(tracking ? { tracking } : {})} />
          <CostSummary requirements={requirements} />
        </div>
      )}

      {footer}
    </div>
  );
}

function CategoryPanel({
  category,
  result,
  tracking,
  onTrackChange,
}: {
  category: Category;
  result: AnalysisResult;
  tracking?: Record<string, TrackStatus> | undefined;
  onTrackChange?: ((requirementId: string, status: TrackStatus) => void) | undefined;
}) {
  const items = result.requirements.filter((r) => r.category === category);
  const cost = totalCost(items);
  const Icon = categoryIcon[category];

  return (
    <section className="fade-up space-y-4">
      <div className="card-shadow flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center gap-3">
          <span className={`flex size-10 items-center justify-center rounded-xl ${categoryAccent[category]}`}>
            <Icon className="size-5" />
          </span>
          <div>
            <h3 className="font-display text-base font-semibold text-foreground">{category}</h3>
            <p className="text-xs text-muted-foreground">
              {items.length} requirement{items.length === 1 ? "" : "s"} identified
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Estimated cost
          </p>
          <p className="font-display text-lg font-bold text-foreground">
            {cost.max > 0 ? `${formatINR(cost.min)} – ${formatINR(cost.max)}` : "Needs verification"}
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-card px-5 py-8 text-center text-sm text-muted-foreground">
          No {category.toLowerCase()} requirements were identified for this product. Verify with the
          relevant authority before concluding that none apply.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((r) => (
            <RequirementRow
              key={r.id}
              requirement={r}
              {...(tracking ? { track: tracking[r.id] ?? ("Pending" as TrackStatus) } : {})}
              {...(onTrackChange ? { onTrackChange: (s: TrackStatus) => onTrackChange(r.id, s) } : {})}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function OfficialSources({ result }: { result: AnalysisResult }) {
  const sources = result.requirements.filter((r) => r.sourceUrl);
  if (sources.length === 0) return null;
  return (
    <section className="card-shadow rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2.5">
        <CheckCircle2 className="size-4 text-india-green" />
        <h3 className="font-display text-sm font-semibold text-foreground">Official sources</h3>
      </div>
      <ul className="mt-3 space-y-2">
        {sources.map((r) => (
          <li key={r.id}>
            <a
              href={r.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-2 text-xs leading-relaxed text-brand transition-colors hover:underline"
            >
              <ExternalLink className="mt-0.5 size-3.5 shrink-0" />
              <span className="min-w-0">
                <span className="font-semibold">{r.name}</span>
                <span className="block text-muted-foreground">{r.authority}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
