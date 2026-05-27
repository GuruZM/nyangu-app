import { Image, Pressable, Text, View } from "react-native";
import { Badge } from "@/components/ui/Badge";
import { VehiclePlaceholder } from "@/components/VehiclePlaceholder";
import { useCurrency } from "@/currency/CurrencyProvider";
import type { Vehicle } from "@/api/contract";

type VehicleCardProps = {
  vehicle: Vehicle;
  onPress?: () => void;
  variant?: "list" | "grid";
};

export function VehicleCard({ vehicle, onPress, variant = "list" }: VehicleCardProps) {
  const { format } = useCurrency();
  const heroPhoto = vehicle.photos[0];

  if (variant === "grid") {
    return (
      <Pressable
        onPress={onPress}
        className="flex-1 overflow-hidden rounded-3xl border border-surface-2 bg-surface-1 active:opacity-90"
      >
        {heroPhoto ? (
          <Image source={{ uri: heroPhoto }} style={{ height: 120, width: "100%" }} resizeMode="cover" />
        ) : (
          <VehiclePlaceholder tone="muted" height={120} />
        )}
        <View className="gap-2 p-3">
          <Text className="font-mono text-[10px] tracking-wider text-bone/50">
            {vehicle.make.toUpperCase()} · {vehicle.model.toUpperCase()}
          </Text>
          <Text className="font-mono text-[10px] tracking-wider text-bone/40">
            {vehicle.make.toUpperCase()} · {vehicle.year}
          </Text>
          <Text className="font-display text-base text-bone" numberOfLines={2}>
            {vehicle.model}
          </Text>
          <Text className="font-mono text-sm text-brand-red">{format(vehicle.priceUsd)}</Text>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      className="overflow-hidden rounded-3xl border border-surface-2 bg-surface-1 active:opacity-90"
    >
      {heroPhoto ? (
        <Image source={{ uri: heroPhoto }} style={{ height: 180, width: "100%" }} resizeMode="cover" />
      ) : (
        <VehiclePlaceholder tone="muted" height={180} />
      )}
      <View className="gap-3 p-4">
        <View className="flex-row items-center gap-2">
          <Badge label={vehicle.make} preset="make" />
          <Badge label={String(vehicle.year)} preset="year" />
          {vehicle.badges?.includes("AMG") ? <Badge label="AMG" preset="amg" /> : null}
          {vehicle.badges?.includes("FEATURED") ? <Badge label="Featured" preset="featured" /> : null}
        </View>
        <Text className="font-display text-2xl text-bone">{vehicle.model}</Text>
        <View className="flex-row items-end justify-between">
          <Text className="font-mono text-lg text-brand-red">{format(vehicle.priceUsd)}</Text>
          <Text className="font-mono text-xs text-bone/50">
            {vehicle.km.toLocaleString()} km · {vehicle.fuel}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}
