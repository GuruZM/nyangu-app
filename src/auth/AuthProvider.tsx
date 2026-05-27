import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/lib/env";
import { setAuthToken } from "@/api/client";
import { tokenStorage } from "@/auth/storage";
import type { User } from "@/api/contract";

type Status = "loading" | "authed" | "anon";

type AuthContextValue = {
  status: Status;
  user: User | null;
  token: string | null;
  signIn(email: string, password: string): Promise<void>;
  register(input: { name: string; email: string; phone: string; password: string }): Promise<void>;
  signInWithGoogle(input: { idToken: string; accessToken?: string }): Promise<void>;
  signOut(): Promise<void>;
  refresh(): Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const saved = await tokenStorage.get();
      if (!saved) {
        setStatus("anon");
        return;
      }
      try {
        setAuthToken(saved);
        const u = await api.auth.me(saved);
        setUser(u);
        setToken(saved);
        setStatus("authed");
      } catch {
        await tokenStorage.clear();
        setAuthToken(null);
        setStatus("anon");
      }
    })();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const session = await api.auth.signIn({ email, password });
    await tokenStorage.set(session.token);
    setAuthToken(session.token);
    setToken(session.token);
    setUser(session.user);
    setStatus("authed");
  }, []);

  const register = useCallback(
    async (input: { name: string; email: string; phone: string; password: string }) => {
      const session = await api.auth.register(input);
      await tokenStorage.set(session.token);
      setAuthToken(session.token);
      setToken(session.token);
      setUser(session.user);
      setStatus("authed");
    },
    [],
  );

  const signInWithGoogle = useCallback(
    async (input: { idToken: string; accessToken?: string }) => {
      const session = await api.auth.signInWithGoogle(input);
      await tokenStorage.set(session.token);
      setAuthToken(session.token);
      setToken(session.token);
      setUser(session.user);
      setStatus("authed");
    },
    [],
  );

  const signOut = useCallback(async () => {
    if (token) {
      try {
        await api.auth.signOut(token);
      } catch {
        // ignore
      }
    }
    await tokenStorage.clear();
    setAuthToken(null);
    setToken(null);
    setUser(null);
    setStatus("anon");
  }, [token]);

  const refresh = useCallback(async () => {
    if (!token) return;
    const u = await api.auth.me(token);
    setUser(u);
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, token, signIn, register, signInWithGoogle, signOut, refresh }),
    [status, user, token, signIn, register, signInWithGoogle, signOut, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
