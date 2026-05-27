import { useEffect, useState } from "react";

type CacheEntry<T> = { data: T; at: number };
const cache = new Map<string, CacheEntry<unknown>>();

export const TEN_MIN = 10 * 60 * 1000;

export function getCached<T>(key: string): T | undefined {
  return cache.get(key)?.data as T | undefined;
}

export function setCached<T>(key: string, data: T) {
  cache.set(key, { data, at: Date.now() });
}

export function getCachedAt(key: string): number | undefined {
  return cache.get(key)?.at;
}

type UseQueryResult<T> = {
  data: T | undefined;
  loading: boolean;
  error: Error | null;
  syncedAt: number | undefined;
  refresh: () => void;
};

export function useQuery<T>(key: string, fetcher: () => Promise<T>, ttl: number = TEN_MIN): UseQueryResult<T> {
  const cached = getCached<T>(key);
  const [data, setData] = useState<T | undefined>(cached);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<Error | null>(null);
  const [syncedAt, setSyncedAt] = useState<number | undefined>(getCachedAt(key));
  const [counter, setCounter] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const cachedAt = getCachedAt(key);
    const fresh = cachedAt && Date.now() - cachedAt < ttl;
    if (cached && fresh && counter === 0) {
      setLoading(false);
      return;
    }
    setLoading(!cached);
    fetcher()
      .then((res) => {
        if (cancelled) return;
        setCached(key, res);
        setData(res);
        setSyncedAt(Date.now());
        setError(null);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e : new Error(String(e)));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, counter]);

  return { data, loading, error, syncedAt, refresh: () => setCounter((c) => c + 1) };
}
