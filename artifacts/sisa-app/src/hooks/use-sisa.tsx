import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { sisaApi, subscribe } from "@/services/sisaApi";
import type { Role } from "@/types/sisa";

interface AppState {
  role: Role;
  setRole: (r: Role) => void;
  online: boolean;
  networkOnline: boolean;
  simulateOffline: boolean;
  setSimulateOffline: (v: boolean) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [role, setRoleState] = useState<Role>(() => (localStorage.getItem("sisa.role") as Role) || "field_staff");
  const [simulateOffline, setSim] = useState(() => localStorage.getItem("sisa.offline") === "1");
  const [networkOnline, setNet] = useState(() => navigator.onLine);

  useEffect(() => {
    const on = () => setNet(true);
    const off = () => setNet(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    const unsub = subscribe(() => qc.invalidateQueries({ queryKey: ["sisa"] }));
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
      unsub();
    };
  }, [qc]);

  const value: AppState = {
    role,
    setRole: (r) => { localStorage.setItem("sisa.role", r); setRoleState(r); },
    online: networkOnline && !simulateOffline,
    networkOnline,
    simulateOffline,
    setSimulateOffline: (v) => { localStorage.setItem("sisa.offline", v ? "1" : "0"); setSim(v); },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState() {
  const c = useContext(Ctx);
  if (!c) throw new Error("AppStateProvider ausente");
  return c;
}

export const useSites = () => useQuery({ queryKey: ["sisa", "sites"], queryFn: sisaApi.listSites });
export const usePatients = () => useQuery({ queryKey: ["sisa", "patients"], queryFn: sisaApi.listPatients });
export const useTests = () => useQuery({ queryKey: ["sisa", "tests"], queryFn: sisaApi.listTests });
export const useQueue = () => useQuery({ queryKey: ["sisa", "queue"], queryFn: sisaApi.listQueue });
export const useConnections = () => useQuery({ queryKey: ["sisa", "conns"], queryFn: sisaApi.listConnections });
export const useSyncLog = () => useQuery({ queryKey: ["sisa", "log"], queryFn: sisaApi.listSyncLog });
