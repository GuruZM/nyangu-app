import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "@/auth/AuthProvider";

type SavedContextValue = {
  savedIds: string[];
  count: number;
  isSaved(vehicleId: string): boolean;
  toggle(vehicleId: string): Promise<boolean>;
};

const SavedContext = createContext<SavedContextValue | undefined>(undefined);

const storageKey = (userId: string) => `nyangu.saved.${userId}`;

export function SavedProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    if (!user) {
      setSavedIds([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(storageKey(user.id));
        if (cancelled) return;
        const parsed = raw ? (JSON.parse(raw) as string[]) : [];
        setSavedIds(Array.isArray(parsed) ? parsed : []);
      } catch {
        if (!cancelled) setSavedIds([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const persist = useCallback(
    async (next: string[]) => {
      if (!user) return;
      try {
        await AsyncStorage.setItem(storageKey(user.id), JSON.stringify(next));
      } catch {
        // swallow — local cache only
      }
    },
    [user],
  );

  const toggle = useCallback(
    async (vehicleId: string) => {
      let nextSaved = false;
      setSavedIds((prev) => {
        const has = prev.includes(vehicleId);
        const next = has ? prev.filter((id) => id !== vehicleId) : [vehicleId, ...prev];
        nextSaved = !has;
        void persist(next);
        return next;
      });
      return nextSaved;
    },
    [persist],
  );

  const isSaved = useCallback((vehicleId: string) => savedIds.includes(vehicleId), [savedIds]);

  const value = useMemo<SavedContextValue>(
    () => ({ savedIds, count: savedIds.length, isSaved, toggle }),
    [savedIds, isSaved, toggle],
  );

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export function useSaved(): SavedContextValue {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error("useSaved must be used inside SavedProvider");
  return ctx;
}
