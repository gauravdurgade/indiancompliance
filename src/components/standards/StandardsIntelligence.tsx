import { AlertTriangle, BadgeCheck, Bookmark, BookmarkCheck, ExternalLink, GitBranch, History, ShieldCheck, Sparkles } from "lucide-react";
import type { AnalysisResult } from "@/lib/compliance/types";
import { BIS_CERT_SOURCE, BIS_SOURCE, RELATION_KINDS, type PrimaryStandard } from "@/lib/standards/dataset";
import { matchProfiles, relevanceOf, versionWarnings, type MatchedProfile } from "@/lib/standards/engine";
import { listSavedStandards, toggleSavedStandard } from "@/lib/standards/store";
import { usePraman } from "@/lib/standards/usePraman";

const relTone: Record<string, string> = {
  "Normative References": "border-brand/30 bg-brand/6 text-brand",
  "Allied Standards": "border-violet/30 bg-violet/8 text-violet",
  "Test Methods": "border-chakra/30 bg-chakra/8 text-chakra",
  "Terminology Standards": "border-border bg-surface text-muted-foreground",
  "Safety Standards": "border-danger/30 bg-danger/8 text-danger",
  "Installation Standards": "border-saffron/35 bg-saffron/10 text-saffron",
  "Related Product Standards": "border-india-green/30 bg-india-green/8 text-india-green",
};

function DemoTag() {
  return (
    <span className="rounded-full border border-saffron/40 bg-saffron/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-saffron">
      Demo / prototype data
    </span>
  );
}

function RelationshipMap({ p }: { p: PrimaryStandard }) {
  const kinds = RELATION_KINDS.filter((k) => p.relations[k]?.length);
  return (
    <div className="mt-5">
      <p className="mb-3 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <GitBranch className="size-3.5" /> Standards relationship
      </p>
      <div className="flex justify-center">
        <div className="rounded-xl bg-navy px-4 py-2.5 text-center text-navy-foreground shadow-lg">
          <p className="text-[10px] font-semibold uppercase tracking-widest opacity-70">Primary standard</p>
          <p className="font-display text-sm font-bold">{p.version}</p>
        </div>
      </div>
      <div className="mx-auto h-5 w-px bg-border" />
      <div className="relative grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-3">
        {kinds.map((k) => (
          <div key={k} className={`relative rounded-xl border p-3 ${relTone[k]}`}>
            <span className="absolute -top-4 left-1/2 h-4 w-px bg-border" aria-hidden="true" />
            <p className="text-[10px] font-bold uppercase tracking-wider">{k}</p>
            <ul className="mt-1.5 space-y-1">
              {p.relations[k]!.map((s) => (
                <li key={s.number + s.title} className="text-xs text-foreground">
                  <span className="font-semibold">{s.number}</span>{" "}
                  <span className="text-muted-foreground">— {s.title}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function PrimaryCard({ p, m, product }: { p: PrimaryStandard; m: MatchedProfile; product: string }) {
  const saved = usePraman(() => listSavedStandards(), []);
  const isSaved = saved.some((s) => s.number === p.number && s.product === product);
  const rel = relevanceOf(p, m);
  const cert = m.profile.certifications.find((c) => c.relatedStandard === p.number);
  return (
    <article className="elevated-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-brand/10 px-2.5 py-1 font-display text-sm font-bold text-brand">{p.number}</span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${p.status === "Current" ? "bg-india-green-soft text-india-green-foreground" : "bg-danger text-danger-foreground"}`}>
              {p.status}
            </span>
            <DemoTag />
          </div>
          <h3 className="mt-2 font-display text-base font-semibold text-foreground">{p.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{p.scope}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Relevance</p>
          <p className="font-display text-2xl font-bold text-foreground">{rel}%</p>
          <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gradient-to-r from-saffron to-india-green" style={{ width: `${rel}%` }} />
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-violet/25 bg-violet/6 p-4">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-violet"><Sparkles className="size-3.5" /> Why PRAMAN recommends it</p>
        <p className="mt-1.5 text-sm text-foreground">
          Your specification describes a product matching “{m.profile.label}”. {p.number} is the primary Indian Standard
          defining the quality and safety requirements procurement should specify for this item.
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="text-[11px] font-semibold text-muted-foreground">Triggered by:</span>
          {m.triggers.map((t) => (
            <span key={t} className="rounded-full bg-card px-2 py-0.5 text-[11px] font-medium text-foreground ring-1 ring-border">{t}</span>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-3">
          <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"><BadgeCheck className="size-3" /> Current version</p>
          <p className="mt-1 text-sm font-bold text-foreground">{p.version}</p>
          <p className="text-[11px] text-muted-foreground">{p.lastUpdated}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-3">
          <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"><History className="size-3" /> Previous version</p>
          <p className="mt-1 text-sm font-bold text-foreground">{p.previous ?? "—"}</p>
          {p.previous && <p className="text-[11px] text-danger">Superseded</p>}
        </div>
        <div className="rounded-xl border border-border bg-surface p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Amendments</p>
          <p className="mt-1 text-sm font-bold text-foreground">{p.amendments.length ? p.amendments.join(", ") : "None recorded"}</p>
        </div>
      </div>

      <RelationshipMap p={p} />

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() =>
            toggleSavedStandard({
              number: p.number, title: p.title, version: p.version, status: p.status, product,
              industry: m.profile.industry, category: m.profile.label,
              certification: cert ? `${cert.scheme}${cert.mandatory ? " (Mandatory)" : ""}` : "None",
              savedAt: new Date().toISOString(),
            })
          }
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${isSaved ? "bg-india-green text-india-green-soft" : "btn-primary-gradient"}`}
        >
          {isSaved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
          {isSaved ? "Saved" : "Save standard"}
        </button>
        <a href={BIS_SOURCE} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-accent">
          Official BIS source <ExternalLink className="size-3.5" />
        </a>
      </div>
    </article>
  );
}

export function StandardsIntelligence({ result }: { result: AnalysisResult }) {
  const matches = matchProfiles(result.assessment);
  const warnings = versionWarnings(result);
  const product = result.assessment.product;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-saffron">Standards intelligence</p>
          <h2 className="font-display text-lg font-bold text-foreground">Recommended Indian Standards & relationships</h2>
        </div>
        <p className="text-xs text-muted-foreground">Requirement → semantic understanding → relevant standards</p>
      </div>

      {warnings.map((w) => (
        <div key={w.cited} className="flex items-start gap-3 rounded-xl border border-danger/35 bg-danger/8 p-4 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-danger" />
          <p className="text-foreground">
            <strong>Outdated version detected:</strong> the specification cites <strong>{w.cited}</strong>, which is superseded.
            Specify <strong>{w.current}</strong> (with amendments) in the procurement document.
          </p>
        </div>
      ))}

      {matches.length === 0 ? (
        <p className="elevated-card p-5 text-sm text-muted-foreground">
          No demo standards profile matched this product. See the AI-identified requirements below and verify on the official BIS portal.
        </p>
      ) : (
        matches.map((m) => m.profile.primaries.map((p) => <PrimaryCard key={p.number} p={p} m={m} product={product} />))
      )}

      {matches.some((m) => m.profile.certifications.length) && (
        <div className="elevated-card p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 font-display text-base font-semibold text-foreground">
              <ShieldCheck className="size-4.5 text-india-green" /> Certification & compliance
            </h3>
            <DemoTag />
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {matches.flatMap((m) => m.profile.certifications).map((c) => (
              <div key={c.name + c.relatedStandard} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-foreground">{c.name}</p>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${c.mandatory ? "bg-danger text-danger-foreground" : "bg-info text-info-foreground"}`}>
                    {c.mandatory ? "Mandatory" : "Recommended"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{c.authority} · Related: {c.relatedStandard}</p>
                <p className="mt-2 text-sm text-foreground">{c.reason}</p>
              </div>
            ))}
          </div>
          <a href={BIS_CERT_SOURCE} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline">
            BIS list of products under compulsory certification <ExternalLink className="size-3" />
          </a>
        </div>
      )}
    </section>
  );
}
