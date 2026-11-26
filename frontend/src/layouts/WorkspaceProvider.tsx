import type { ReactNode } from "react";
import { useWorkspaceState, Workspace } from "../data/workspace";

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const state = useWorkspaceState();
  return <Workspace.Provider value={state}>{children}</Workspace.Provider>;
}
