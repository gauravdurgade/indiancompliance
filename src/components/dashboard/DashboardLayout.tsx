import { Link } from "@tanstack/react-router";
import {
  Bookmark,
  Building2,
  FileSearch,
  History,
  LayoutDashboard,
  ListChecks,
  Menu,
  Package,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { CompassMark } from "@/components/Logo";
import { DEMO_OFFICER, loadOfficer } from "@/lib/standards/store";
import { usePraman } from "@/lib/standards/usePraman";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/products", label: "My Products", icon: Package },
  { to: "/assessment", label: "Analyze Product", icon: Sparkles },
  { to: "/tender", label: "Tender Analysis", icon: FileSearch },
  { to: "/saved-standards", label: "Saved Standards", icon: Bookmark },
  { to: "/history", label: "Analysis History", icon: History },
  { to: "/tracker", label: "Compliance Tracker", icon: ListChecks },
  { to: "/company", label: "Organisation", icon: Building2 },
  { to: "/profile", label: "Profile & Settings", icon: UserRound },
] as const;

export function DashboardLayout({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string | undefined;
  actions?: ReactNode | undefined;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const officer = usePraman(loadOfficer, DEMO_OFFICER);

  const sidebar = (
    <div className="sidebar-gradient flex h-full flex-col text-sidebar-foreground">
      <Link to="/" className="flex items-center gap-3 px-5 py-5" onClick={() => setOpen(false)}>
        <CompassMark className="brand-gradient size-10 text-brand-foreground" />
        <span className="flex flex-col leading-none">
          <span className="font-display text-[15px] font-semibold">PRAMAN</span>
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-sidebar-muted">
            Procurement Standards Intelligence
          </span>
        </span>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {nav.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setOpen(false)}
            activeProps={{
              className:
                "bg-gradient-to-r from-brand/40 to-violet/25 text-sidebar-foreground shadow-[inset_3px_0_0_0_var(--color-saffron)]",
            }}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-muted transition-all duration-150 hover:bg-white/8 hover:text-sidebar-foreground"
          >
            <item.icon className="size-4.5 shrink-0" />
            {item.label}
          </Link>
        ))}
      </nav>

      <Link to="/profile" onClick={() => setOpen(false)} className="block border-t border-white/10 p-4 hover:bg-white/5">
        <div className="flex items-center gap-3">
          {officer.avatar ? (
            <img src={officer.avatar} alt="" className="size-9 shrink-0 rounded-lg object-cover" />
          ) : (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-saffron font-display text-sm font-bold text-saffron-soft">
              {officer.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{officer.name}</span>
            <span className="block truncate text-xs text-sidebar-muted">{officer.designation}</span>
            {officer.isDemo && <span className="text-[9px] font-bold uppercase tracking-wider text-saffron">Demo officer</span>}
          </span>
        </div>
      </Link>
    </div>
  );

  return (
    <div className="app-canvas min-h-screen">
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-[248px] lg:block">{sidebar}</aside>

      {open && (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-navy/60"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-[260px] shadow-2xl">{sidebar}</div>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <header className="accent-top no-print sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-label="Toggle navigation"
                className="inline-flex size-10 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-accent lg:hidden"
              >
                {open ? <X className="size-4" /> : <Menu className="size-4" />}
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-0.5 truncate text-sm text-muted-foreground">{subtitle}</p>
                )}
              </div>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>
        </header>

        <main className="px-4 py-7 sm:px-7">{children}</main>
      </div>
    </div>
  );
}
