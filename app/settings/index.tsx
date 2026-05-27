import { useEffect, useState } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { IconButton } from "@/components/ui/IconButton";
import { useCurrency, currencyMeta } from "@/currency/CurrencyProvider";
import { colors } from "@/theme/tokens";
import type { Currency } from "@/api/contract";

const CURRENCY_ORDER: Currency[] = ["USD", "ZMW"];

const NOTIF_KEYS = {
  push: "nyangu.notif.push",
  inquiry: "nyangu.notif.inquiry",
  arrivals: "nyangu.notif.arrivals",
} as const;

export default function Settings() {
  const { currency, defaultCurrency, rates, setCurrency } = useCurrency();
  const [push, setPush] = useState(true);
  const [inquiryUpdates, setInquiryUpdates] = useState(true);
  const [newArrivals, setNewArrivals] = useState(true);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.multiGet([NOTIF_KEYS.push, NOTIF_KEYS.inquiry, NOTIF_KEYS.arrivals])
      .then((entries) => {
        if (cancelled) return;
        for (const [key, value] of entries) {
          if (value == null) continue;
          const next = value === "1";
          if (key === NOTIF_KEYS.push) setPush(next);
          else if (key === NOTIF_KEYS.inquiry) setInquiryUpdates(next);
          else if (key === NOTIF_KEYS.arrivals) setNewArrivals(next);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = (key: string, setter: (v: boolean) => void) => (v: boolean) => {
    setter(v);
    AsyncStorage.setItem(key, v ? "1" : "0").catch(() => undefined);
  };

  return (
    <SafeAreaView className="flex-1 bg-surface-0" edges={["top"]}>
      <View className="flex-row items-center gap-3 px-5 pt-2">
        <IconButton onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={20} color={colors.bone} />
        </IconButton>
        <Text className="font-display text-2xl text-bone">Settings</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 48 }}>
        <View className="mt-6 px-5">
          <Text className="font-mono text-[10px] tracking-wider text-bone/50">CURRENCY</Text>
          <View className="mt-3 gap-2">
            {CURRENCY_ORDER.map((c) => {
              const meta = currencyMeta[c];
              const baseMeta = currencyMeta[defaultCurrency];
              const active = currency === c;
              const rate = rates?.[c];
              const isBase = c === defaultCurrency;
              return (
                <Pressable
                  key={c}
                  onPress={() => setCurrency(c)}
                  className={`flex-row items-center gap-4 rounded-2xl border px-4 py-3 active:opacity-90 ${
                    active ? "border-brand-red bg-brand-red/10" : "border-surface-2 bg-surface-1"
                  }`}
                >
                  <View
                    className={`h-11 w-11 items-center justify-center rounded-xl ${
                      active ? "bg-brand-red" : "bg-surface-2"
                    }`}
                  >
                    <Text className={`font-display-extra text-lg ${active ? "text-white" : "text-bone"}`}>
                      {meta.symbol}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="font-display text-base text-bone">{meta.code}</Text>
                    <Text className="mt-0.5 font-body text-xs text-bone/60">{meta.name}</Text>
                    {rate != null && !isBase ? (
                      <Text className="mt-1 font-mono text-[10px] tracking-wider text-bone/40">
                        1 {baseMeta.code} = {meta.symbol}{" "}
                        {rate < 10 ? rate.toFixed(2) : Math.round(rate).toLocaleString()}
                      </Text>
                    ) : isBase ? (
                      <Text className="mt-1 font-mono text-[10px] tracking-wider text-brand-gold">
                        DEFAULT CURRENCY
                      </Text>
                    ) : null}
                  </View>
                  {active ? <Ionicons name="checkmark-circle" size={20} color={colors.brand.red} /> : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="mt-10 px-5">
          <Text className="font-mono text-[10px] tracking-wider text-bone/50">NOTIFICATIONS</Text>
          <View className="mt-3 gap-2">
            <ToggleRow
              title="Push notifications"
              subtitle="Inquiry updates, price changes"
              value={push}
              onChange={persist(NOTIF_KEYS.push, setPush)}
            />
            <ToggleRow
              title="Inquiry updates"
              subtitle="Status changes from your dealer"
              value={inquiryUpdates}
              onChange={persist(NOTIF_KEYS.inquiry, setInquiryUpdates)}
            />
            <ToggleRow
              title="New arrivals"
              subtitle="Weekly digest of fresh inventory"
              value={newArrivals}
              onChange={persist(NOTIF_KEYS.arrivals, setNewArrivals)}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ToggleRow({
  title,
  subtitle,
  value,
  onChange,
}: {
  title: string;
  subtitle: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View className="flex-row items-center justify-between rounded-2xl border border-surface-2 bg-surface-1 px-4 py-3">
      <View className="flex-1 pr-3">
        <Text className="font-body-medium text-base text-bone">{title}</Text>
        <Text className="mt-0.5 font-body text-xs text-bone/60">{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.brand.red, false: colors.surface[3] }}
        thumbColor={colors.bone}
      />
    </View>
  );
}
