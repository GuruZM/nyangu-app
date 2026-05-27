import { useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { IconButton } from "@/components/ui/IconButton";
import { EmptyState } from "@/components/EmptyState";
import { VehicleCard } from "@/components/VehicleCard";
import { useSaved } from "@/saved/SavedProvider";
import { api } from "@/lib/env";
import { colors } from "@/theme/tokens";
import type { Vehicle } from "@/api/contract";

export default function Saved() {
  const { savedIds, count } = useSaved();
  const [vehicleMap, setVehicleMap] = useState<Record<string, Vehicle>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (savedIds.length === 0) {
      setVehicleMap({});
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.allSettled(savedIds.map((id) => api.vehicles.byId(id)))
      .then((results) => {
        if (cancelled) return;
        const next: Record<string, Vehicle> = {};
        for (const r of results) {
          if (r.status === "fulfilled") next[r.value.id] = r.value;
        }
        setVehicleMap(next);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [savedIds]);

  return (
    <SafeAreaView className="flex-1 bg-surface-0" edges={["top"]}>
      <View className="flex-row items-center justify-between px-5 pt-2">
        <IconButton onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={20} color={colors.bone} />
        </IconButton>
        <Text className="font-display text-xl text-bone">Saved · {count}</Text>
        <View style={{ width: 36 }} />
      </View>

      {count === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="No saved vehicles"
          body="Tap the heart on any vehicle to save it here for later."
        />
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 20, gap: 12, paddingTop: 16 }}>
          {savedIds.map((id) => {
            const v = vehicleMap[id];
            if (!v) {
              return loading ? (
                <View
                  key={id}
                  className="h-44 overflow-hidden rounded-3xl border border-surface-2 bg-surface-1"
                />
              ) : null;
            }
            return (
              <VehicleCard
                key={id}
                vehicle={v}
                onPress={() => router.push(`/(tabs)/catalogue/${v.id}`)}
              />
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
