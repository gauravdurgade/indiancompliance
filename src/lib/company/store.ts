import type { AnalysisResult, Requirement } from "@/lib/compliance/types";
import { totalCost } from "@/lib/compliance/types";
import {
  EMPTY_WORKSPACE,
  type Company,
  type Product,
  type TrackStatus,
  type Workspace,
} from "./types";

const KEY = "cn.workspace";

type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribeWorkspace(fn: Listener) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit() {
  listeners.forEach((l) => l());
}

/** Upgrades profiles saved before multi-select business types/industries. */
function migrate(company: Company | null): Company | null {
  if (!company) return null;
  const businessTypes = company.businessTypes?.length
    ? company.businessTypes
    : company.businessType
      ? [company.businessType]
      : [];
  const industries = company.industries?.length
    ? company.industries
    : company.industry
      ? [company.industry]
      : [];
  return { ...company, businessTypes, industries };
}

export function loadWorkspace(): Workspace {
  if (typeof window === "undefined") return EMPTY_WORKSPACE;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY_WORKSPACE;
    const parsed = JSON.parse(raw) as Workspace;
    return { company: migrate(parsed.company ?? null), products: parsed.products ?? [] };
  } catch {
    return EMPTY_WORKSPACE;
  }
}

function write(w: Workspace) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(w));
  emit();
}

export function saveCompany(input: Omit<Company, "id" | "createdAt">): Company {
  const current = loadWorkspace();
  const company: Company = {
    ...input,
    id: current.company?.id ?? `c-${Date.now()}`,
    createdAt: current.company?.createdAt ?? new Date().toISOString(),
  };
  write({ company, products: current.products });
  return company;
}

export function clearWorkspace() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
  emit();
}

export function addProduct(input: Omit<Product, "id" | "companyId" | "createdAt">): Product | null {
  const w = loadWorkspace();
  if (!w.company) return null;
  const product: Product = {
    ...input,
    id: `p-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    companyId: w.company.id,
    createdAt: new Date().toISOString(),
    tracking: {},
  };
  write({ ...w, products: [product, ...w.products] });
  return product;
}

export function getProduct(id: string): Product | null {
  return loadWorkspace().products.find((p) => p.id === id) ?? null;
}

export function updateProduct(id: string, patch: Partial<Product>) {
  const w = loadWorkspace();
  write({ ...w, products: w.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) });
}

export function deleteProduct(id: string) {
  const w = loadWorkspace();
  write({ ...w, products: w.products.filter((p) => p.id !== id) });
}

export function attachAnalysis(productId: string, analysis: AnalysisResult) {
  const w = loadWorkspace();
  write({
    ...w,
    products: w.products.map((p) => {
      if (p.id !== productId) return p;
      const tracking: Record<string, TrackStatus> = {};
      for (const r of analysis.requirements) {
        tracking[r.id] =
          p.tracking?.[r.id] ??
          (r.status === "Not Applicable"
            ? "Not Applicable"
            : r.status === "Needs Verification"
              ? "Needs Verification"
              : "Pending");
      }
      const history = [...(p.history ?? []), ...(p.analysis ? [p.analysis] : [])].slice(-10);
      return { ...p, analysis, tracking, history, updatedAt: new Date().toISOString() };
    }),
  });
}

export function setRequirementStatus(productId: string, reqId: string, status: TrackStatus) {
  const w = loadWorkspace();
  write({
    ...w,
    products: w.products.map((p) =>
      p.id === productId ? { ...p, tracking: { ...(p.tracking ?? {}), [reqId]: status } } : p,
    ),
  });
}

/* ---------------- Derived metrics ---------------- */

export type ProductMetrics = {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
  verification: number;
  progress: number;
  cost: { min: number; max: number };
  health: "Not Analysed" | "Attention Required" | "In Progress" | "Mostly Complete" | "Completed";
};

export function productMetrics(p: Product): ProductMetrics {
  const reqs: Requirement[] = p.analysis?.requirements ?? [];
  const tracked = reqs.filter((r) => (p.tracking?.[r.id] ?? "Pending") !== "Not Applicable");
  const statusOf = (r: Requirement) => p.tracking?.[r.id] ?? "Pending";
  const completed = tracked.filter((r) => statusOf(r) === "Completed").length;
  const inProgress = tracked.filter((r) => statusOf(r) === "In Progress").length;
  const verification = tracked.filter((r) => statusOf(r) === "Needs Verification").length;
  const pending = tracked.filter((r) => statusOf(r) === "Pending").length;
  const progress = tracked.length
    ? Math.round(((completed + inProgress * 0.5) / tracked.length) * 100)
    : 0;

  let health: ProductMetrics["health"] = "Not Analysed";
  if (reqs.length) {
    if (progress >= 100) health = "Completed";
    else if (progress >= 70) health = "Mostly Complete";
    else if (verification > 0 || progress < 25) health = "Attention Required";
    else health = "In Progress";
  }

  return {
    total: reqs.length,
    completed,
    inProgress,
    pending,
    verification,
    progress,
    cost: totalCost(reqs),
    health,
  };
}

export type Recommendation = {
  id: string;
  priority: "High" | "Medium" | "Completed";
  title: string;
  detail: string;
  productId: string;
};

export function recommendations(products: Product[]): Recommendation[] {
  const out: Recommendation[] = [];
  for (const p of products) {
    if (!p.analysis) {
      out.push({
        id: `${p.id}-analyse`,
        priority: "High",
        title: `Run compliance analysis for ${p.name}`,
        detail: "This product has no analysis yet, so its requirements are unknown.",
        productId: p.id,
      });
      continue;
    }
    for (const r of p.analysis.requirements) {
      const t = p.tracking?.[r.id] ?? "Pending";
      if (t === "Not Applicable") continue;
      if (t === "Completed") {
        out.push({
          id: `${p.id}-${r.id}`,
          priority: "Completed",
          title: `${r.name} completed for ${p.name}`,
          detail: r.authority,
          productId: p.id,
        });
      } else if (t === "Needs Verification" || r.status === "Applicable") {
        out.push({
          id: `${p.id}-${r.id}`,
          priority: "High",
          title: `${r.name} — ${t === "Needs Verification" ? "verification required" : "action required"} for ${p.name}`,
          detail: r.nextAction,
          productId: p.id,
        });
      } else {
        out.push({
          id: `${p.id}-${r.id}`,
          priority: "Medium",
          title: `${r.name} pending for ${p.name}`,
          detail: r.nextAction,
          productId: p.id,
        });
      }
    }
  }
  const rank = { High: 0, Medium: 1, Completed: 2 } as const;
  return out.sort((a, b) => rank[a.priority] - rank[b.priority]).slice(0, 8);
}

export function companyTotals(products: Product[]) {
  const metrics = products.map(productMetrics);
  const sum = (f: (m: ProductMetrics) => number) => metrics.reduce((a, m) => a + f(m), 0);
  const requirements = sum((m) => m.total);
  const completed = sum((m) => m.completed);
  const inProgress = sum((m) => m.inProgress);
  const pending = sum((m) => m.pending);
  const verification = sum((m) => m.verification);
  const trackable = completed + inProgress + pending + verification;
  return {
    products: products.length,
    requirements,
    completed,
    inProgress,
    pending,
    verification,
    overall: trackable ? Math.round(((completed + inProgress * 0.5) / trackable) * 100) : 0,
    cost: {
      min: sum((m) => m.cost.min),
      max: sum((m) => m.cost.max),
    },
  };
}

/* ---------------- Demo data ---------------- */

export function seedDemoWorkspace(): Workspace {
  const now = new Date().toISOString();
  const company: Company = {
    id: `c-demo`,
    name: "Bharat Industries (Sample)",
    businessTypes: ["Manufacturer", "Exporter", "Distributor"],
    industries: ["Automotive", "Metals & Minerals", "Textiles & Apparel"],
    companyStage: "Established",
    state: "Maharashtra",
    city: "Pune",
    website: "",
    description: "Sample company profile provided for demonstration purposes only.",
    createdAt: now,
    isDemo: true,
  };
  const mk = (
    name: string,
    category: string,
    material: string,
    intendedUse: string,
    quantity: string,
  ): Product => ({
    id: `p-demo-${name.toLowerCase().replace(/\W+/g, "-")}`,
    companyId: company.id,
    name,
    category,
    material,
    intendedUse,
    quantity,
    description: "Sample product — run an analysis to populate real AI results.",
    createdAt: now,
    tracking: {},
  });
  const w: Workspace = {
    company,
    products: [
      mk("Two-Wheeler Helmet", "Protective Equipment", "ABS / Polycarbonate", "Rider head protection", "5,000 units / month"),
      mk("Structural Steel Bar", "Metals & Steel", "TMT Steel", "Construction reinforcement", "200 tonnes / month"),
      mk("Cotton Apparel", "Textiles", "Cotton", "Adult casual wear", "20,000 units / month"),
    ],
  };
  write(w);
  return w;
}

/* ---------------- Product link for the analyzer flow ---------------- */

const LINK_KEY = "cn.linkedProduct";

export function setLinkedProduct(id: string) {
  if (typeof window !== "undefined") sessionStorage.setItem(LINK_KEY, id);
}

export function getLinkedProduct(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(LINK_KEY);
}

export function clearLinkedProduct() {
  if (typeof window !== "undefined") sessionStorage.removeItem(LINK_KEY);
}
