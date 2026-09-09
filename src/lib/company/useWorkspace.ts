import { useCallback, useEffect, useState } from "react";
import { loadWorkspace, subscribeWorkspace } from "./store";
import { EMPTY_WORKSPACE, type Workspace } from "./types";

/** Reactive access to the locally persisted company workspace. */
export function useWorkspace(): { workspace: Workspace; hydrated: boolean; refresh: () => void } {
  const [workspace, setWorkspace] = useState<Workspace>(EMPTY_WORKSPACE);
  const [hydrated, setHydrated] = useState(false);

  const refresh = useCallback(() => setWorkspace(loadWorkspace()), []);

  useEffect(() => {
    refresh();
    setHydrated(true);
    const unsub = subscribeWorkspace(refresh);
    return () => {
      unsub();
    };
  }, [refresh]);

  return { workspace, hydrated, refresh };
}
