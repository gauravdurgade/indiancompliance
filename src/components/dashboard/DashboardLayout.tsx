import { Link } from "@tanstack/react-router";
import {
  BarChart3,
  Building2,
  LayoutDashboard,
  ListChecks,
  Menu,
  Package,
  Sparkles,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { CompassMark } from "@/components/Logo";
import { useWorkspace } from "@/lib/company/useWorkspace";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/company", label: "My Company", icon: Building2 },
  { to: "/products", label: "Products", icon: Package },
  { to: "/assessment", label: "Analyze Product", icon: Sparkles },
  { to: "/tracker", label: "Compliance Tracker", icon: ListChecks },
  { to: "/saved", label: "Saved Analyses", icon: BarChart3 },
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
  const { workspace } = useWorkspace();
  const company = workspace.company;

  const sidebar = (
    <div className="sidebar-gradient flex h-full flex-col text-sidebar-foreground">
      <Link to="/" className="flex items-center gap-3 px-5 py-5" onClick={() => setOpen(false)}>
        <CompassMark className="brand-gradient size-10 text-brand-foreground" />
        <span className="flex flex-col leading-none">
          <span className="font-display text-[15px] font-semibold">Compliance Navigator</span>
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-sidebar-muted">
            Compliance Intelligence
          </span>
        </span>
      </Link>

      <nav className="flex-1 space-y-1 px-3 py-2">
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

      <div className="border-t border-white/10 p-4">
        {company ? (
          <div className="flex items-center gap-3">
            <span className="brand-gradient flex size-9 shrink-0 items-center justify-center rounded-lg font-display text-sm font-bold text-brand-foreground">
              {company.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{company.name}</span>
              <span className="block truncate text-xs text-sidebar-muted">
                {company.city}, {company.state}
              </span>
            </span>
          </div>
        ) : (
          <Link
            to="/company"
            onClick={() => setOpen(false)}
            className="block rounded-lg bg-white/10 px-3 py-2.5 text-center text-sm font-semibold transition-colors hover:bg-white/15"
          >
            Create Company Profile
          </Link>
        )}
      </div>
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
