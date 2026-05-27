import { useState } from "react";
import { Image, Linking, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { SyncIndicator } from "@/components/SyncIndicator";
import { BottomActionBar } from "@/components/BottomActionBar";
import { VehiclePlaceholder } from "@/components/VehiclePlaceholder";
import { VehicleInfoSheet } from "@/components/VehicleInfoSheet";
import { EmptyState } from "@/components/EmptyState";
import { useCurrency } from "@/currency/CurrencyProvider";
import { useInquiry } from "@/inquiry/InquiryProvider";
import { useSaved } from "@/saved/SavedProvider";
import { api } from "@/lib/env";
import { useQuery } from "@/lib/queryClient";
import { colors } from "@/theme/tokens";

export default function VehicleDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { format } = useCurrency();
  const { addVehicle, inquiry } = useInquiry();
  const { isSaved, toggle } = useSaved();
  const vehicle = useQuery(`vehicle:${id}`, () => api.vehicles.byId(id));
  const [adding, setAdding] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const saved = isSaved(id);

  const onToggleSave = async () => {
    const nowSaved = await toggle(id);
    Haptics.impactAsync(
      nowSaved ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light,
    );
  };

  const reserve = async () => {
    if (!vehicle.data) return;
    setAdding(true);
    try {
      await addVehicle(vehicle.data.id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.push("/(tabs)/cart");
    } finally {
      setAdding(false);
    }
  };

  const inCart = inquiry?.items.some((i) => i.kind === "vehicle" && i.vehicleId === id);

  if (!vehicle.data) {
    return (
      <SafeAreaView className="flex-1 bg-surface-0" edges={["top"]}>
        <View className="px-5 pt-2">
          <IconButton onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={20} color={colors.bone} />
          </IconButton>
        </View>
        {!vehicle.loading ? <EmptyState title="Vehicle not found" /> : null}
      </SafeAreaView>
    );
  }

  const v = vehicle.data;

  return (
    <View className="flex-1 bg-surface-0">
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          <View className="flex-row items-center justify-between px-5 pt-2">
            <IconButton onPress={() => router.back()}>
              <Ionicons name="chevron-back" size={20} color={colors.bone} />
            </IconButton>
            <View className="flex-row gap-2">
              <IconButton onPress={onToggleSave}>
                <Ionicons
                  name={saved ? "heart" : "heart-outline"}
                  size={20}
                  color={saved ? colors.brand.red : colors.bone}
                />
              </IconButton>
              <IconButton onPress={() => setInfoOpen(true)}>
                <Ionicons name="information-circle-outline" size={20} color={colors.bone} />
              </IconButton>
            </View>
          </View>

          <View className="mt-4 px-5">
            {v.photos.length > 0 ? (
              <View className="overflow-hidden rounded-2xl">
                <Image
                  source={{ uri: v.photos[0] }}
                  style={{ height: 260, width: "100%" }}
                  resizeMode="cover"
                />
              </View>
            ) : (
              <VehiclePlaceholder
                tone={v.badges?.includes("FEATURED") ? "red" : "muted"}
                height={260}
              />
            )}
            <Text className="mt-3 font-mono text-[10px] tracking-wider text-bone/40">
              {v.make.toUpperCase()} · {v.model.toUpperCase()}
            </Text>
          </View>

          {v.photos.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
              className="mt-3"
            >
              {v.photos.map((uri, i) => (
                <View key={i} className="overflow-hidden rounded-xl">
                  <Image
                    source={{ uri }}
                    style={{ height: 80, width: 120 }}
                    resizeMode="cover"
                  />
                </View>
              ))}
            </ScrollView>
          )}

          <View className="mt-6 px-5">
            <View className="flex-row items-center gap-2">
              <Badge label={v.make} preset="make" />
              <Badge label={String(v.year)} preset="year" />
              {v.badges?.includes("AMG") ? <Badge label="AMG" preset="amg" /> : null}
              {v.badges?.includes("FEATURED") ? <Badge label="Featured" preset="featured" /> : null}
              {v.badges?.includes("NEW") ? <Badge label="New" preset="new" /> : null}
            </View>
            <Text className="mt-3 font-display-extra text-4xl text-bone">{v.model}</Text>

            <Text className="mt-6 font-mono text-[10px] tracking-wider text-bone/50">ASKING PRICE</Text>
            <View className="mt-1 flex-row items-end justify-between">
              <Text className="font-mono text-3xl text-bone">{format(v.priceUsd)}</Text>
              <SyncIndicator syncedAt={v.syncedAt} />
            </View>
          </View>

          {/* Spec grid */}
          <View className="mt-6 mx-5 flex-row flex-wrap rounded-3xl border border-surface-2 bg-surface-1">
            {[
              { label: "YEAR", value: String(v.year) },
              { label: "KM", value: v.km.toLocaleString() },
              { label: "FUEL", value: v.fuel },
              { label: "TRANS", value: v.transmission },
              { label: "BODY", value: v.body },
              { label: "DRIVETRAIN", value: v.drivetrain },
              { label: "COLOUR", value: v.colour },
              { label: "VIN", value: v.vin.slice(-8) },
            ].map((cell, idx) => (
              <View key={cell.label} className={`w-1/2 p-4 ${idx % 2 === 0 ? "border-r border-surface-2" : ""} ${idx < 6 ? "border-b border-surface-2" : ""}`}>
                <Text className="font-mono text-[10px] tracking-wider text-bone/50">{cell.label}</Text>
                <Text className="mt-1 font-body-semibold text-base text-bone" numberOfLines={1}>
                  {cell.value}
                </Text>
              </View>
            ))}
          </View>

          <View className="mt-6 px-5">
            <Text className="font-mono text-[10px] tracking-wider text-bone/50">ABOUT</Text>
            <Text className="mt-2 font-body text-sm leading-6 text-bone/80">
              A handpicked {v.year} {v.make} {v.model}, certified-condition by the Nyangu fleet team and prepared for
              immediate delivery. Inspection report and full service history available on request.
            </Text>
          </View>
        </ScrollView>

        <BottomActionBar>
          <View className="flex-1">
            <Button
              label="Call"
              variant="outline"
              onPress={() => Linking.openURL("tel:+260977000000")}
              leading={<Ionicons name="call" size={16} color={colors.bone} />}
            />
          </View>
          <View className="flex-[1.4]">
            <Button
              label={inCart ? "In inquiry" : `Reserve · ${format(v.priceUsd)}`}
              onPress={reserve}
              loading={adding}
              disabled={inCart}
              leading={<Ionicons name="bookmark" size={16} color="#fff" />}
            />
          </View>
        </BottomActionBar>
      </SafeAreaView>
      <VehicleInfoSheet open={infoOpen} onClose={() => setInfoOpen(false)} vehicle={v} />
    </View>
  );
}
