import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/lib/env";
import { useAuth } from "@/auth/AuthProvider";
import type { Inquiry, InquiryItem } from "@/api/contract";

type InquiryContextValue = {
  inquiry: Inquiry | null;
  loading: boolean;
  itemCount: number;
  refresh(): Promise<void>;
  addVehicle(vehicleId: string): Promise<void>;
  remove(item: InquiryItem): Promise<void>;
  submit(): Promise<Inquiry>;
};

const InquiryContext = createContext<InquiryContextValue | undefined>(undefined);

export function InquiryProvider({ children }: { children: ReactNode }) {
  const { token, status } = useAuth();
  const [inquiry, setInquiry] = useState<Inquiry | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!token) {
      setInquiry(null);
      return;
    }
    setLoading(true);
    try {
      const inq = await api.inquiries.current(token);
      setInquiry(inq);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (status === "authed") void refresh();
    else setInquiry(null);
  }, [status, refresh]);

  const addVehicle = useCallback(
    async (vehicleId: string) => {
      if (!token) return;
      const inq = await api.inquiries.addVehicle(token, vehicleId);
      setInquiry(inq);
    },
    [token],
  );

  const remove = useCallback(
    async (item: InquiryItem) => {
      if (!token) return;
      const inq = await api.inquiries.remove(token, item);
      setInquiry(inq);
    },
    [token],
  );

  const submit = useCallback(async () => {
    if (!token) throw new Error("Not signed in");
    const submitted = await api.inquiries.submit(token);
    await refresh();
    return submitted;
  }, [token, refresh]);

  const itemCount = inquiry?.items.length ?? 0;

  const value = useMemo<InquiryContextValue>(
    () => ({ inquiry, loading, itemCount, refresh, addVehicle, remove, submit }),
    [inquiry, loading, itemCount, refresh, addVehicle, remove, submit],
  );

  return <InquiryContext.Provider value={value}>{children}</InquiryContext.Provider>;
}

export function useInquiry(): InquiryContextValue {
  const ctx = useContext(InquiryContext);
  if (!ctx) throw new Error("useInquiry must be used inside InquiryProvider");
  return ctx;
}
