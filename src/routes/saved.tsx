import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Eye, FolderOpen, MapPin, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import {
  deleteSavedResult,
  listSavedResults,
  openSavedResult,
  type SavedResult,
} from "@/lib/compliance/store";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved Assessments — Compliance Navigator" },
      {
        name: "description",
        content: "Review compliance assessments you have saved, with product, location and requirement counts.",
      },
      { property: "og:title", content: "Saved Assessments — Compliance Navigator" },
      {
        property: "og:description",
        content: "Review compliance assessments you have saved, with product, location and requirement counts.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SavedPage,
});

function SavedPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<SavedResult[] | null>(null);

  useEffect(() => {
    setItems(listSavedResults());
  }, []);

  const open = (id: string) => {
    if (openSavedResult(id)) void navigate({ to: "/results" });
  };

  const remove = (id: string) => {
    deleteSavedResult(id);
    setItems(listSavedResults());
  };

  return (
    <div className="min-h-screen bg-surface">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="fade-up">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Library
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Saved Assessments
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Compliance roadmaps you saved on this device. Open one to review the full set of
            requirements again.
          </p>
        </div>

        <div className="mt-8">
          {items === null ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-xl border border-border bg-card p-5">
                  <div className="skeleton h-4 w-2/3 rounded" />
                  <div className="skeleton mt-3 h-3 w-1/2 rounded" />
                  <div className="skeleton mt-6 h-8 w-full rounded" />
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="card-shadow flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-xl bg-accent">
                <FolderOpen className="size-5 text-primary" />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-foreground">No saved assessments yet</h2>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                Run an assessment and choose “Save Result” on the results page to keep it here.
              </p>
              <Link
                to="/assessment"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Start a New Assessment
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {items.map((item, i) => {
                const a = item.result.assessment;
                const applicable = item.result.requirements.filter(
                  (r) => r.status === "Applicable",
                ).length;
                return (
                  <article
                    key={item.id}
                    className="card-shadow fade-up flex flex-col rounded-xl border border-border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                    style={{ animationDelay: `${i * 0.05}s` }}
                  >
                    <h2 className="font-display text-base font-semibold leading-snug text-foreground">
                      {a.product}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-muted-foreground">{a.industry}</p>
                    <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5" />
                      {a.city}, {a.state}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-border bg-surface p-3 text-center">
                      <div>
                        <p className="font-display text-base font-bold text-foreground">
                          {item.result.requirements.length}
                        </p>
                        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                          Requirements
                        </p>
                      </div>
                      <div>
                        <p className="font-display text-base font-bold text-success-foreground">
                          {applicable}
                        </p>
                        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                          Applicable
                        </p>
                      </div>
                      <div>
                        <p className="font-display text-base font-bold text-foreground">
                          {new Date(item.savedAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </p>
                        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
                          Saved
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <button
                        onClick={() => open(item.id)}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                      >
                        <Eye className="size-4" />
                        View
                      </button>
                      <button
                        onClick={() => remove(item.id)}
                        aria-label={`Delete saved assessment for ${a.product}`}
                        className="inline-flex size-10 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
