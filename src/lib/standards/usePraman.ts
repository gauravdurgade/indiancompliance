import { useEffect, useState } from "react";
import { subscribePraman } from "./store";

/** Re-reads a local value after hydration and whenever PRAMAN storage changes. */
export function usePraman<T>(reader: () => T, fallback: T): T {
  const [v, setV] = useState<T>(fallback);
  useEffect(() => {
    const r = () => setV(reader());
    r();
    return subscribePraman(r);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return v;
}
