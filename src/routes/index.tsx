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
        <section className="hero-mesh relative overflow-hidden">
          <div className="tricolor-bar h-1 w-full" />
          <div className="grid-lines">
            <div className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-24">
              <div className="fade-up mx-auto max-w-3xl text-center">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-foreground backdrop-blur">
                  <span className="size-1.5 animate-pulse rounded-full bg-saffron" />
                  Indian Standards Discovery
                </span>
                <h1 className="mt-6 text-[2.1rem] font-bold leading-[1.1] text-navy-foreground sm:text-5xl lg:text-[3.4rem]">
                  Navigate Indian Compliance
                  <br className="hidden sm:block" />{" "}
                  <span className="bg-gradient-to-r from-saffron via-navy-foreground to-india-green bg-clip-text text-transparent">
                    With Confidence
                  </span>
                </h1>
                <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-navy-foreground/75 sm:text-lg">
                  Compliance Navigator helps businesses discover the Indian standards, testing
                  requirements, certifications, approvals and licences that apply to their product —
                  explained, prioritised and linked to official sources.
                </p>
                <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Link
                    to="/assessment"
                    className="btn-accent-gradient inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron focus-visible:ring-offset-2 sm:w-auto"
                  >
                    Start a New Assessment
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    to="/dashboard"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-7 py-3.5 text-sm font-semibold text-navy-foreground backdrop-blur transition-colors hover:bg-white/20 sm:w-auto"
                  >
                    Open Dashboard
                  </Link>
                </div>
              </div>

              {/* Compliance journey */}
              <div
                className="fade-up glass-panel mx-auto mt-16 max-w-5xl rounded-2xl border border-white/15 p-5 shadow-2xl sm:p-7"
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
                            ? "border-saffron/40 bg-saffron-soft text-saffron-foreground"
                            : i === journey.length - 1
                              ? "border-india-green/40 bg-india-green-soft text-india-green-foreground"
                              : "border-brand/25 bg-brand/8 text-brand"
                        }`}
                      >
                        {stage}
                      </span>
                      {i < journey.length - 1 && (
                        <ArrowRight className="size-3.5 shrink-0 text-brand/50" />
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Pillars */}
        <section className="app-canvas">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="max-w-2xl">
              <span className="section-eyebrow">Four layers</span>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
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
                  className={`elevated-card fade-up bg-gradient-to-b ${p.tint} to-transparent p-6 ${p.edge}`}
                  style={{ animationDelay: `${0.06 * i}s` }}
                >
                  <span className={`flex size-11 items-center justify-center rounded-xl ${p.chip}`}>
                    <p.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-foreground">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 border-y border-border bg-background">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="max-w-2xl">
              <span className="section-eyebrow">How it works</span>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                From product details to a defensible roadmap
              </h2>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {steps.map((s, i) => (
                <div key={s.title} className="elevated-card accent-top relative p-6 pt-7">
                  <div className="flex items-center gap-3">
                    <span className="btn-primary-gradient flex size-10 items-center justify-center rounded-xl font-display text-sm font-bold">
                      {i + 1}
                    </span>
                    <span className="flex size-9 items-center justify-center rounded-lg bg-violet/12 text-violet">
                      <s.icon className="size-4" />
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                </div>
              ))}
            </div>

            <div className="hero-mesh card-shadow-lg mt-12 flex flex-col items-start justify-between gap-5 overflow-hidden rounded-2xl p-7 sm:flex-row sm:items-center sm:p-9">
              <div className="flex items-start gap-4">
                <CompassMark className="bg-white/12 text-navy-foreground" />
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
                className="btn-accent-gradient inline-flex shrink-0 items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
              >
                Start Assessment
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-background">
        <div className="tricolor-bar h-1 w-full" />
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
