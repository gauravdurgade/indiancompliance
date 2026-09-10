import { Check, ChevronDown, Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Searchable multi-select with checkbox options and removable chips.
 * Values are plain strings so it works with the existing profile model.
 */
export function MultiSelect({
  label,
  options,
  value,
  onChange,
  placeholder = "Select one or more",
  allowCustom = true,
  helper,
  required,
}: {
  label: string;
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  allowCustom?: boolean;
  helper?: string;
  required?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const all = useMemo(() => {
    const extra = value.filter((v) => !options.includes(v));
    return [...options, ...extra];
  }, [options, value]);

  const filtered = all.filter((o) => o.toLowerCase().includes(query.trim().toLowerCase()));
  const canCreate =
    allowCustom &&
    query.trim().length > 1 &&
    !all.some((o) => o.toLowerCase() === query.trim().toLowerCase());

  const toggle = (opt: string) =>
    onChange(value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt]);

  return (
    <div ref={wrap} className="relative">
      <label className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
        {required && <span className="ml-1 text-saffron-foreground">*</span>}
      </label>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={listId}
        className={cn(
          "flex w-full items-center gap-2 rounded-xl border border-input bg-background px-3 py-2.5 text-left text-sm transition-colors hover:border-brand/40",
          open && "border-brand ring-2 ring-ring/25",
        )}
      >
        <span className="min-w-0 flex-1">
          {value.length === 0 ? (
            <span className="text-muted-foreground/70">{placeholder}</span>
          ) : (
            <span className="font-medium text-foreground">
              {value.length} selected
            </span>
          )}
        </span>
        <ChevronDown
          className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>

      {value.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {value.map((v) => (
            <li key={v}>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-brand/25 bg-brand/8 px-2.5 py-1 text-xs font-semibold text-brand">
                {v}
                <button
                  type="button"
                  aria-label={`Remove ${v}`}
                  onClick={() => onChange(value.filter((x) => x !== v))}
                  className="rounded transition-colors hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {helper && <p className="mt-1.5 text-xs text-muted-foreground">{helper}</p>}

      {open && (
        <div
          id={listId}
          className="card-shadow-lg absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-xl border border-border bg-popover"
        >
          <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search…"
              className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
            />
          </div>
          <ul className="max-h-60 overflow-y-auto p-1.5">
            {filtered.map((opt) => {
              const active = value.includes(opt);
              return (
                <li key={opt}>
                  <button
                    type="button"
                    onClick={() => toggle(opt)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-accent",
                      active && "text-brand",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded border",
                        active ? "border-brand bg-brand text-brand-foreground" : "border-input",
                      )}
                    >
                      {active && <Check className="size-3" />}
                    </span>
                    {opt}
                  </button>
                </li>
              );
            })}
            {filtered.length === 0 && !canCreate && (
              <li className="px-2.5 py-3 text-sm text-muted-foreground">No matches</li>
            )}
            {canCreate && (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onChange([...value, query.trim()]);
                    setQuery("");
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-semibold text-brand transition-colors hover:bg-accent"
                >
                  Add “{query.trim()}”
                </button>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
