import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Currency } from "@/api/contract";
import { api } from "@/lib/env";

const KEY = "nyangu.currency";

const symbols: Record<Currency, string> = {
  USD: "$",
  ZMW: "K",
};

const localeMap: Record<Currency, string> = {
  USD: "en-US",
  ZMW: "en-ZM",
};

export const currencyMeta: Record<Currency, { code: Currency; symbol: string; name: string }> = {
  USD: { code: "USD", symbol: "$", name: "US Dollar" },
  ZMW: { code: "ZMW", symbol: "K", name: "Zambian Kwacha" },
};

type CurrencyContextValue = {
  currency: Currency;
  defaultCurrency: Currency;
  rates: Record<Currency, number> | null;
  setCurrency: (c: Currency) => void;
  format: (usd: number) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("USD");
  const [defaultCurrency, setDefaultCurrency] = useState<Currency>("USD");
  const [rates, setRates] = useState<Record<Currency, number> | null>(null);

  useEffect(() => {
    (async () => {
      const saved = (await AsyncStorage.getItem(KEY)) as Currency | null;
      if (saved && saved in symbols) setCurrencyState(saved);
      try {
        const fx = await api.fx.rates();
        setDefaultCurrency(fx.base);
        setRates(fx.rates);
      } catch {
        // ignore
      }
    })();
  }, []);

  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    AsyncStorage.setItem(KEY, c).catch(() => undefined);
  }, []);

  const format = useCallback(
    (usd: number) => {
      const rate = rates?.[currency] ?? 1;
      const value = usd * rate;
      const fractionDigits = 0;
      try {
        return new Intl.NumberFormat(localeMap[currency], {
          style: "currency",
          currency,
          maximumFractionDigits: fractionDigits,
          minimumFractionDigits: fractionDigits,
        }).format(value);
      } catch {
        return `${symbols[currency]}${Math.round(value).toLocaleString()}`;
      }
    },
    [rates, currency],
  );

  const value = useMemo<CurrencyContextValue>(
    () => ({ currency, defaultCurrency, rates, setCurrency, format }),
    [currency, defaultCurrency, rates, setCurrency, format],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
