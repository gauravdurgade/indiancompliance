import { Link } from "@tanstack/react-router";
import { Compass } from "lucide-react";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary">
            <Compass className="size-5 text-primary-foreground" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-foreground">
            Compliance Navigator
          </span>
        </Link>
        <Link
          to="/assessment"
          className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          New Assessment
        </Link>
      </div>
    </header>
  );
}
