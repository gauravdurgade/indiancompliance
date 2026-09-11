import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  FileText,
  FlaskConical,
  Landmark,
  ListChecks,
  Sparkles,
} from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { CompassMark } from "@/components/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Compliance Navigator — Indian Standards Discovery" },
      {
        name: "description",
        content:
          "Discover the Indian standards, testing, certification and licensing requirements that apply to your product, with AI-assisted analysis and official sources.",
      },
      { property: "og:title", content: "Compliance Navigator — Indian Standards Discovery" },
      {
        property: "og:description",
        content:
          "Discover the Indian standards, testing, certification and licensing requirements that apply to your product.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HomePage,
});

const pillars = [
  {
    icon: FileText,
    title: "Indian Standards",
    description: "Identify the IS specifications and technical standards relevant to your product and material.",
    chip: "bg-chakra text-background",
    tint: "from-chakra/12",
    edge: "hover:border-chakra/40",
  },
  {
    icon: FlaskConical,
    title: "Testing & Safety",
    description: "Understand the safety, performance and laboratory testing expectations before you go to market.",
    chip: "bg-violet text-violet-foreground",
    tint: "from-violet/12",
    edge: "hover:border-violet/40",
  },
  {
    icon: BadgeCheck,
    title: "Certification",
    description: "See which certification schemes and marks your product category is likely to require.",
    chip: "bg-india-green text-india-green-soft",
    tint: "from-india-green/12",
    edge: "hover:border-india-green/40",
  },
  {
    icon: Landmark,
    title: "Approvals & Licences",
    description: "Surface the regulatory approvals and state-level licences tied to your operations and location.",
    chip: "bg-saffron text-saffron-soft",
    tint: "from-saffron/14",
    edge: "hover:border-saffron/40",
  },
];

const journey = ["Product Profile", "Standards", "Testing", "Certification", "Approvals", "Action Plan"];

const steps = [
  {
    icon: ClipboardList,
    title: "Tell us about your product",
    description:
      "Share your business type, industry, material, intended use and location — plus a specification document if you have one.",
  },
  {
    icon: Sparkles,
    title: "AI analyses applicable requirements",
    description:
      "Your profile is matched against Indian standards, testing regimes, certification schemes and licensing authorities.",
  },
  {
    icon: ListChecks,
    title: "Get a prioritized compliance roadmap",
    description:
      "Requirements arrive grouped, status-tagged and explained, each with the responsible authority and next action.",
  },
];

function HomePage() {
  return (
    <div className="min-h-screen">
      <AppHeader />
      <main>
        {/* Hero */}
        <section className="hero-gradient border-b border-border">
          <div className="grid-lines">
            <div className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-24">
              <div className="fade-up mx-auto max-w-3xl text-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-gold" />
                  Indian Standards Discovery
                </span>
                <h1 className="mt-6 text-[2.1rem] font-bold leading-[1.1] text-navy sm:text-5xl lg:text-[3.4rem]">
                  Navigate Indian Compliance
                  <br className="hidden sm:block" /> With Confidence
                </h1>
                <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Compliance Navigator helps businesses discover the Indian standards, testing
                  requirements, certifications, approvals and licences that apply to their product —
                  explained, prioritised and linked to official sources.
                </p>
                <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link
                    to="/assessment"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto"
                  >
                    Start a New Assessment
                    <ArrowRight className="size-4" />
                  </Link>
                  <a
                    href="#how-it-works"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-7 py-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent sm:w-auto"
                  >
                    Explore How It Works
                  </a>
                </div>
              </div>

              {/* Compliance journey */}
              <div
                className="card-shadow fade-up mx-auto mt-16 max-w-5xl rounded-2xl border border-border bg-card p-5 sm:p-7"
                style={{ animationDelay: "0.12s" }}
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  The compliance journey
                </p>
                <ol className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-3">
                  {journey.map((stage, i) => (
                    <li key={stage} className="flex items-center gap-2">
                      <span
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                          i === 0
                            ? "border-primary/25 bg-primary/5 text-primary"
                            : i === journey.length - 1
                              ? "border-gold/40 bg-gold/15 text-gold-foreground"
                              : "border-border bg-surface text-foreground"
                        }`}
                      >
                        {stage}
                      </span>
                      {i < journey.length - 1 && (
                        <ArrowRight className="size-3.5 shrink-0 text-muted-foreground/60" />
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Pillars */}
        <section className="bg-background">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Four layers of compliance, one assessment
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Every result is grouped into the categories regulators actually work in, so nothing
                important sits hidden in a long undifferentiated list.
              </p>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {pillars.map((p, i) => (
                <div
                  key={p.title}
                  className="card-shadow fade-up rounded-xl border border-border bg-card p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lg"
                  style={{ animationDelay: `${0.06 * i}s` }}
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-accent">
                    <p.icon className="size-5 text-primary" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-foreground">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 border-y border-border bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                How it works
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                From product details to a defensible roadmap
              </h2>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {steps.map((s, i) => (
                <div
                  key={s.title}
                  className="relative rounded-xl border border-border bg-card p-6 transition-shadow duration-200 hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-navy font-display text-sm font-bold text-navy-foreground">
                      {i + 1}
                    </span>
                    <s.icon className="size-4 text-primary" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                </div>
              ))}
            </div>

            <div className="card-shadow mt-12 flex flex-col items-start justify-between gap-5 rounded-2xl border border-border bg-navy p-7 sm:flex-row sm:items-center sm:p-9">
              <div className="flex items-start gap-4">
                <CompassMark className="bg-navy-foreground/10" />
                <div>
                  <h2 className="text-lg font-semibold text-navy-foreground">
                    Ready to map your requirements?
                  </h2>
                  <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-navy-foreground/70">
                    An assessment takes a couple of minutes and returns a categorised roadmap you can
                    save, print and verify against official sources.
                  </p>
                </div>
              </div>
              <Link
                to="/assessment"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-navy-foreground px-6 py-3 text-sm font-semibold text-navy transition-opacity hover:opacity-90"
              >
                Start Assessment
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-background">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-10 text-center sm:px-6">
          <CompassMark className="size-9 rounded-lg" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Compliance Navigator — AI-assisted guidance for discovery and preliminary assessment.
            Verify critical requirements with the relevant authority.
          </p>
        </div>
      </footer>
    </div>
  );
}
