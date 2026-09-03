import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BrainCircuit, FileCheck2, ShieldCheck } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Compliance Navigator — AI Standards & Compliance Discovery" },
      {
        name: "description",
        content:
          "Find the Indian standards, testing and compliance requirements applicable to your product with AI-powered analysis.",
      },
      { property: "og:title", content: "Compliance Navigator" },
      {
        property: "og:description",
        content: "Find the standards, testing and compliance requirements applicable to your product.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HomePage,
});

const features = [
  {
    icon: BrainCircuit,
    title: "AI-Powered Analysis",
    description:
      "Describe your product and get a structured breakdown of the standards and regulations that apply to it.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Sources",
    description:
      "Every recommendation is backed by the relevant authority — BIS, FSSAI, CPCB and more — with direct source links.",
  },
  {
    icon: FileCheck2,
    title: "Explainable Recommendations",
    description:
      "Each result explains why it matches your product, material, industry and location — no black-box answers.",
  },
];

function HomePage() {
  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="hero-gradient">
        <section className="mx-auto max-w-6xl px-4 pb-20 pt-20 sm:px-6 sm:pt-28">
          <div className="fade-up mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              Smart India Hackathon Prototype
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-navy sm:text-6xl">
              Compliance Navigator
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Find the standards, testing and compliance requirements applicable to your product.
            </p>
            <div className="mt-8">
              <Link
                to="/assessment"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-7 py-3.5 text-base font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-[1.02] hover:bg-primary/90"
              >
                Start New Assessment
                <ArrowRight className="size-5" />
              </Link>
            </div>
          </div>

          <div className="mt-20 grid gap-6 sm:grid-cols-3">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="card-shadow fade-up rounded-xl border border-border bg-card p-6"
                style={{ animationDelay: `${0.15 + i * 0.1}s` }}
              >
                <span className="flex size-11 items-center justify-center rounded-lg bg-accent">
                  <f.icon className="size-5 text-primary" />
                </span>
                <h2 className="mt-4 text-base font-semibold text-foreground">{f.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        Compliance Navigator — AI-generated guidance. Verify critical requirements with the relevant
        authority.
      </footer>
    </div>
  );
}
