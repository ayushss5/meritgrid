"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ROLES, DEFAULT_ROLE_ID } from "./roles";
import { PoolKey, Role } from "./types";

interface StoreState {
  roles: Role[];
  activeRoleId: string;
  activeRole: Role;
  setActiveRoleId: (id: string) => void;
  upsertRole: (role: Role) => void;

  shortlist: string[];
  toggleShortlist: (id: string) => void;
  isShortlisted: (id: string) => boolean;

  pools: Record<string, PoolKey[]>;
  togglePool: (candidateId: string, pool: PoolKey) => void;

  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
}

const StoreContext = createContext<StoreState | null>(null);

const LS_KEY = "meritgrid.v1";

interface Persisted {
  shortlist: string[];
  pools: Record<string, PoolKey[]>;
  activeRoleId: string;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [roles, setRoles] = useState<Role[]>(ROLES);
  const [activeRoleId, setActiveRoleId] = useState(DEFAULT_ROLE_ID);
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [pools, setPools] = useState<Record<string, PoolKey[]>>({});
  const [compareIds, setCompareIds] = useState<string[]>([]);

  // Hydrate from localStorage after mount to avoid an SSR/client mismatch.
  // This is a one-time sync from an external store on mount, so the synchronous
  // setState here is intentional rather than a render-loop hazard.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const p = JSON.parse(raw) as Persisted;
      /* eslint-disable react-hooks/set-state-in-effect */
      setShortlist(p.shortlist ?? []);
      setPools(p.pools ?? {});
      if (p.activeRoleId) setActiveRoleId(p.activeRoleId);
      /* eslint-enable react-hooks/set-state-in-effect */
    } catch {
      /* ignore malformed storage */
    }
  }, []);

  useEffect(() => {
    const p: Persisted = { shortlist, pools, activeRoleId };
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(p));
    } catch {
      /* ignore */
    }
  }, [shortlist, pools, activeRoleId]);

  const value = useMemo<StoreState>(() => {
    const activeRole = roles.find((r) => r.id === activeRoleId) ?? roles[0];
    return {
      roles,
      activeRoleId: activeRole.id,
      activeRole,
      setActiveRoleId,
      upsertRole: (role) =>
        setRoles((prev) => {
          const exists = prev.some((r) => r.id === role.id);
          return exists ? prev.map((r) => (r.id === role.id ? role : r)) : [role, ...prev];
        }),

      shortlist,
      toggleShortlist: (id) =>
        setShortlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])),
      isShortlisted: (id) => shortlist.includes(id),

      pools,
      togglePool: (candidateId, pool) =>
        setPools((prev) => {
          const cur = prev[candidateId] ?? [];
          const next = cur.includes(pool) ? cur.filter((p) => p !== pool) : [...cur, pool];
          return { ...prev, [candidateId]: next };
        }),

      compareIds,
      toggleCompare: (id) =>
        setCompareIds((prev) => {
          if (prev.includes(id)) return prev.filter((x) => x !== id);
          if (prev.length >= 4) return prev; // cap at 4
          return [...prev, id];
        }),
      clearCompare: () => setCompareIds([]),
    };
  }, [roles, activeRoleId, shortlist, pools, compareIds]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
