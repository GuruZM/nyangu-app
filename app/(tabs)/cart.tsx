import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { BottomActionBar } from "@/components/BottomActionBar";
import { EmptyState } from "@/components/EmptyState";
import { useCurrency } from "@/currency/CurrencyProvider";
import { useInquiry } from "@/inquiry/InquiryProvider";
import { api } from "@/lib/env";
import type { Vehicle } from "@/api/contract";

export default function Cart() {
  const { inquiry, remove, submit, itemCount } = useInquiry();
  const { format } = useCurrency();
  const [vehicleMap, setVehicleMap] = useState<Record<string, Vehicle>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!inquiry) return;
    const vIds = inquiry.items.map((i) => i.vehicleId);
    Promise.allSettled(vIds.map((id) => api.vehicles.byId(id))).then((results) => {
      const next: Record<string, Vehicle> = {};
      for (const r of results) {
        if (r.status === "fulfilled") next[r.value.id] = r.value;
      }
      setVehicleMap(next);
    });
  }, [inquiry]);

  const totalUsd = inquiry?.items.reduce((sum, item) => {
    const v = vehicleMap[item.vehicleId];
    return sum + (v?.priceUsd ?? 0);
  }, 0) ?? 0;

  const onSubmit = async () => {
    if (!inquiry || itemCount === 0) return;
    setSubmitting(true);
    try {
      await submit();
      Alert.alert("Inquiry sent", "Your assigned dealer will be in touch shortly.");
    } catch (e) {
      Alert.alert("Could not send", e instanceof Error ? e.message : "Try again");
    } finally {
      setSubmitting(false);
    }
  };

  if (itemCount === 0) {
    return (
      <SafeAreaView className="flex-1 bg-surface-0" edges={["top"]}>
        <View className="px-5 pt-2">
          <Text className="font-display text-xl text-bone">Inquiry · 0</Text>
        </View>
        <EmptyState
          icon="bag-handle-outline"
          title="Your inquiry is empty"
          body="Reserve a vehicle to start an inquiry."
        />
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-surface-0">
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          <View className="px-5 pt-2">
            <Text className="font-display text-xl text-bone">Inquiry · {itemCount}</Text>
            <Text className="mt-5 font-display-extra text-4xl text-bone">Reserve &</Text>
            <Text className="font-display-extra text-4xl text-bone">inquire</Text>
            <Text className="mt-3 font-body text-base text-bone/60">
              Items below will be sent to your assigned dealer.
            </Text>
          </View>

          <View className="mt-6 gap-3 px-5">
            {inquiry?.items.map((item) => {
              const v = vehicleMap[item.vehicleId];
              if (!v) return null;
              return (
                <View
                  key={`v-${item.vehicleId}`}
                  className="flex-row items-center gap-3 rounded-3xl border border-surface-2 bg-surface-1 p-3"
                >
                  <View className="h-20 w-24 overflow-hidden rounded-2xl bg-surface-2" />
                  <View className="flex-1 gap-1">
                    <Text className="font-display text-base text-bone">{v.model}</Text>
                    <Text className="font-body text-xs text-bone/60">
                      {v.make} · {v.year}
                    </Text>
                    <Text className="font-mono text-sm text-brand-red">{format(v.priceUsd)}</Text>
                  </View>
                  <Pressable
                    onPress={() => remove(item)}
                    className="rounded-xl px-3 py-2 active:bg-surface-2"
                  >
                    <Text className="font-body-medium text-xs text-bone/60">Remove</Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          <View className="mt-6 mx-5 rounded-3xl border border-surface-2 bg-surface-1 p-4">
            <Text className="font-mono text-[10px] tracking-wider text-bone/50">DISCLOSURE</Text>
            <Text className="mt-2 font-body text-xs leading-5 text-bone/60">
              Nyangu Auto does not collect payment in-app. Reservation fees are held off-platform by your assigned
              dealer until inspection is finalised.
            </Text>
          </View>
        </ScrollView>

        <BottomActionBar>
          <View className="flex-1">
            <Button
              label={`Send inquiry · ${format(totalUsd)}`}
              onPress={onSubmit}
              loading={submitting}
              leading={<Ionicons name="checkmark-circle" size={16} color="#fff" />}
            />
          </View>
        </BottomActionBar>
      </SafeAreaView>
    </View>
  );
}
