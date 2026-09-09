import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { FileUp, Loader2, Package, Plus, Sparkles, Trash2, X } from "lucide-react";
import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { ProgressBar } from "@/components/dashboard/ProgressRing";
import { HealthBadge } from "@/components/dashboard/TrackBadge";
import { addProduct, deleteProduct, productMetrics, setLinkedProduct } from "@/lib/company/store";
import { productAssessment } from "@/lib/company/types";
import { useWorkspace } from "@/lib/company/useWorkspace";
import { extractDocumentText } from "@/lib/compliance/document";
import { saveAssessment } from "@/lib/compliance/store";

export const Route = createFileRoute("/products/")({
  head: () => ({
    meta: [
      { title: "My Products — Compliance Navigator" },
      {
        name: "description",
        content: "Manage your product portfolio and run company-linked compliance analysis for each product.",
      },
      { property: "og:title", content: "My Products — Compliance Navigator" },
      {
        property: "og:description",
        content: "Manage your product portfolio and run compliance analysis for each product.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProductsPage,
});

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 hover:border-brand/40 focus:border-brand focus:ring-2 focus:ring-ring/25";

const EMPTY = {
  name: "",
  category: "",
  material: "",
  intendedUse: "",
  quantity: "",
  description: "",
};

function ProductsPage() {
  const navigate = useNavigate();
  const { workspace, hydrated } = useWorkspace();
  const { company, products } = workspace;
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [doc, setDoc] = useState<{ name: string; text?: string } | null>(null);
  const [uploading, setUploading] = useState(false);

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const d = await extractDocumentText(file);
    setDoc({ name: d.name, ...(d.text ? { text: d.text } : {}) });
    setUploading(false);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addProduct({
      ...form,
      ...(doc ? { documentName: doc.name, ...(doc.text ? { documentText: doc.text } : {}) } : {}),
    });
    setForm(EMPTY);
    setDoc(null);
    setOpen(false);
  };

  const analyse = (productId: string) => {
    const p = products.find((x) => x.id === productId);
    if (!company || !p) return;
    saveAssessment(productAssessment(company, p));
    setLinkedProduct(p.id);
    void navigate({ to: "/analysis" });
  };

  if (hydrated && !company) {
    return (
      <DashboardLayout title="My Products" subtitle="Company profile required">
        <div className="card-shadow mx-auto max-w-lg rounded-2xl border border-border bg-card p-8 text-center">
          <h2 className="font-display text-lg font-semibold text-foreground">Create a company first</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Products belong to a company profile so their analysis reflects your business and location.
          </p>
          <Link
            to="/company"
            className="brand-gradient mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-brand-foreground"
          >
            Create Company Profile
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="My Products"
      subtitle={`${products.length} product${products.length === 1 ? "" : "s"} in your portfolio`}
      actions={
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="brand-gradient inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-brand-foreground transition-opacity hover:opacity-90"
        >
          {open ? <X className="size-4" /> : <Plus className="size-4" />}
          {open ? "Cancel" : "Add Product"}
        </button>
      }
    >
      {open && (
        <form
          onSubmit={onSubmit}
          className="card-shadow fade-up panel-tint mb-6 rounded-2xl border border-border bg-card p-6"
        >
          <h2 className="font-display text-base font-semibold text-foreground">New product</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="p-name" className="mb-1.5 block text-sm font-medium text-foreground">Product Name</label>
              <input id="p-name" required value={form.name} onChange={set("name")} placeholder="e.g. PET Water Bottle" className={inputClass} />
            </div>
            <div>
              <label htmlFor="p-cat" className="mb-1.5 block text-sm font-medium text-foreground">Category</label>
              <input id="p-cat" required value={form.category} onChange={set("category")} placeholder="e.g. Packaging" className={inputClass} />
            </div>
            <div>
              <label htmlFor="p-mat" className="mb-1.5 block text-sm font-medium text-foreground">Material</label>
              <input id="p-mat" required value={form.material} onChange={set("material")} placeholder="e.g. PET" className={inputClass} />
            </div>
            <div>
              <label htmlFor="p-use" className="mb-1.5 block text-sm font-medium text-foreground">Intended Use</label>
              <input id="p-use" required value={form.intendedUse} onChange={set("intendedUse")} placeholder="e.g. Drinking water" className={inputClass} />
            </div>
            <div>
              <label htmlFor="p-qty" className="mb-1.5 block text-sm font-medium text-foreground">Quantity / Scale</label>
              <input id="p-qty" required value={form.quantity} onChange={set("quantity")} placeholder="e.g. 1000 units / month" className={inputClass} />
            </div>
            <div>
              <label htmlFor="p-desc" className="mb-1.5 block text-sm font-medium text-foreground">
                Description <span className="text-muted-foreground">(optional)</span>
              </label>
              <input id="p-desc" value={form.description} onChange={set("description")} className={inputClass} />
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer flex-wrap items-center gap-3 rounded-xl border border-dashed border-input bg-surface p-4 text-sm">
            {uploading ? <Loader2 className="size-4 animate-spin text-brand" /> : <FileUp className="size-4 text-brand" />}
            <span className="font-semibold text-foreground">
              {doc ? doc.name : "Attach specification document (optional)"}
            </span>
            <span className="text-xs text-muted-foreground">PDF, TXT, MD or CSV</span>
            <input type="file" accept=".pdf,.txt,.md,.csv" className="hidden" onChange={onFile} />
          </label>

          <button
            type="submit"
            disabled={uploading}
            className="brand-gradient mt-5 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-brand-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <Plus className="size-4" />
            Save Product
          </button>
        </form>
      )}

      {products.length === 0 ? (
        <div className="card-shadow rounded-2xl border border-border bg-card p-8 text-center">
          <span className="brand-gradient mx-auto flex size-12 items-center justify-center rounded-xl text-brand-foreground">
            <Package className="size-5" />
          </span>
          <h2 className="mt-5 font-display text-lg font-semibold text-foreground">No products yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Add a product to run a company-linked compliance analysis and start tracking requirements.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {products.map((p) => {
            const m = productMetrics(p);
            return (
              <article key={p.id} className="card-shadow panel-tint flex flex-col rounded-2xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-[15px] font-semibold text-foreground">{p.name}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {p.category} · {p.material}
                    </p>
                  </div>
                  <HealthBadge health={m.health} />
                </div>

                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{p.intendedUse}</p>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                    <span>{m.completed}/{m.total} requirements complete</span>
                    <span>{m.progress}%</span>
                  </div>
                  <ProgressBar value={m.progress} className="mt-2" />
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-border pt-4">
                  <Link
                    to="/products/$productId"
                    params={{ productId: p.id }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
                  >
                    View details
                  </Link>
                  <button
                    type="button"
                    onClick={() => analyse(p.id)}
                    className="brand-gradient inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-brand-foreground transition-opacity hover:opacity-90"
                  >
                    <Sparkles className="size-3.5" />
                    {p.analysis ? "Re-analyse" : "Analyse"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProduct(p.id)}
                    aria-label={`Delete ${p.name}`}
                    className="ml-auto rounded-lg p-2 text-muted-foreground transition-colors hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
