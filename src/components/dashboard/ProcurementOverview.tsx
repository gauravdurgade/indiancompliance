import { Link } from "@tanstack/react-router";
import { Bookmark, FileSearch, GitBranch, ListTodo, Package, ShieldCheck, Sparkles, Target } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import type { Product } from "@/lib/company/types";
import { RELATION_KINDS } from "@/lib/standards/dataset";
import { matchProfiles } from "@/lib/standards/engine";
import { listSavedStandards, listTenders } from "@/lib/standards/store";
import { usePraman } from "@/lib/standards/usePraman";

export function ProcurementOverview({ products }: { products: Product[] }) {
  const saved = usePraman(listSavedStandards, []);
  const tenders = usePraman(listTenders, []);
  const analysed = products.filter((p) => p.analysis);
  const matches = analysed.flatMap((p) => matchProfiles(p.analysis!.assessment));
  const primaries = matches.flatMap((m) => m.profile.primaries);
  const related = primaries.reduce((n, p) => n + RELATION_KINDS.reduce((k, r) => k + (p.relations[r]?.length ?? 0), 0), 0);
  const certs = matches.reduce((n, m) => n + m.profile.certifications.length, 0);
  const pending = products.reduce(
    (n, p) => n + Object.values(p.tracking ?? {}).filter((s) => s === "Pending" || s === "Needs Verification").length,
    0,
  );
  const recent = analysed
    .map((p) => ({ name: p.name, id: p.id, at: p.analysis!.generatedAt }))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 4);

  return (
    <section className="mb-6">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-saffron">Procurement Intelligence Overview</p>
          <h2 className="font-display text-lg font-bold text-foreground">Your standards workspace at a glance</h2>
        </div>
        <div className="flex gap-2">
          <Link to="/assessment" className="btn-primary-gradient inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold"><Sparkles className="size-4" /> Analyze Product</Link>
          <Link to="/tender" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-sm font-semibold hover:bg-accent"><FileSearch className="size-4" /> Tender Analysis</Link>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Products analyzed" value={String(analysed.length)} icon={Package} hint={`of ${products.length} products`} />
        <StatCard label="Tenders analyzed" value={String(tenders.length)} icon={FileSearch} tone="warning" />
        <StatCard label="Standards recommended" value={String(primaries.length)} icon={Target} tone="info" />
        <StatCard label="Allied / normative identified" value={String(related)} icon={GitBranch} tone="violet" />
        <StatCard label="Certifications identified" value={String(certs)} icon={ShieldCheck} tone="success" />
        <StatCard label="Pending actions" value={String(pending)} icon={ListTodo} tone="warning" />
        <StatCard label="Saved standards" value={String(saved.length)} icon={Bookmark} tone="brand" />
        <div className="elevated-card p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Recent analyses</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            {recent.length ? recent.map((r) => (
              <li key={r.id}>
                <Link to="/products/$productId" params={{ productId: r.id }} className="font-medium text-foreground hover:text-brand">{r.name}</Link>
                <span className="ml-1 text-xs text-muted-foreground">{new Date(r.at).toLocaleDateString()}</span>
              </li>
            )) : <li className="text-muted-foreground">None yet</li>}
          </ul>
        </div>
      </div>
    </section>
  );
}
