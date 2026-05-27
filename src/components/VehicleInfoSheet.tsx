import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { SyncIndicator } from "@/components/SyncIndicator";
import { colors } from "@/theme/tokens";
import type { Vehicle } from "@/api/contract";

type Props = {
  open: boolean;
  onClose(): void;
  vehicle: Vehicle;
};

export function VehicleInfoSheet({ open, onClose, vehicle: v }: Props) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 justify-end bg-black/60" onPress={onClose}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className="rounded-t-3xl border-t border-surface-2 bg-surface-1"
          style={{ maxHeight: "85%" }}
        >
          <View className="items-center pt-3">
            <View className="h-1 w-10 rounded-full bg-surface-3" />
          </View>

          <View className="flex-row items-center justify-between px-5 pt-2">
            <View className="flex-1 pr-3">
              <Text className="font-mono text-[10px] tracking-wider text-bone/50">VEHICLE DETAILS</Text>
              <Text className="mt-1 font-display text-xl text-bone" numberOfLines={1}>
                {v.make} {v.model}
              </Text>
            </View>
            <IconButton onPress={onClose}>
              <Ionicons name="close" size={20} color={colors.bone} />
            </IconButton>
          </View>

          <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
            <View className="mt-4 mx-5 flex-row items-center justify-between rounded-2xl border border-surface-2 bg-surface-0 px-4 py-3">
              <View>
                <Text className="font-mono text-[10px] tracking-wider text-bone/50">SYNCED</Text>
                <SyncIndicator syncedAt={v.syncedAt} />
              </View>
              <View className="items-end">
                <Text className="font-mono text-[10px] tracking-wider text-bone/50">FAMILY</Text>
                <Text className="mt-0.5 font-body-medium text-sm text-bone">{v.family}</Text>
              </View>
            </View>

            <View className="mt-4 mx-5 flex-row flex-wrap rounded-3xl border border-surface-2 bg-surface-0">
              {[
                { label: "YEAR", value: String(v.year) },
                { label: "KM", value: v.km.toLocaleString() },
                { label: "FUEL", value: v.fuel },
                { label: "TRANSMISSION", value: v.transmission },
                { label: "BODY", value: v.body },
                { label: "DRIVETRAIN", value: v.drivetrain },
                { label: "COLOUR", value: v.colour },
                { label: "FAMILY", value: v.family },
              ].map((cell, idx) => (
                <View
                  key={cell.label}
                  className={`w-1/2 p-4 ${idx % 2 === 0 ? "border-r border-surface-2" : ""} ${
                    idx < 6 ? "border-b border-surface-2" : ""
                  }`}
                >
                  <Text className="font-mono text-[10px] tracking-wider text-bone/50">{cell.label}</Text>
                  <Text className="mt-1 font-body-semibold text-base text-bone" numberOfLines={1}>
                    {cell.value}
                  </Text>
                </View>
              ))}
            </View>

            <View className="mt-4 mx-5 rounded-2xl border border-surface-2 bg-surface-0 p-4">
              <Text className="font-mono text-[10px] tracking-wider text-bone/50">VIN</Text>
              <Text className="mt-1 font-mono text-sm text-bone" selectable>
                {v.vin}
              </Text>
            </View>

            <View className="mt-4 mx-5">
              <Text className="font-mono text-[10px] tracking-wider text-bone/50">ABOUT</Text>
              <Text className="mt-2 font-body text-sm leading-6 text-bone/80">
                This {v.year} {v.make} {v.model} has been certified by the Nyangu fleet team. The full
                service history and inspection report are available on request through your dealer. Each
                certified vehicle is prepared for immediate delivery and backed by Nyangu&apos;s buyer
                protection terms.
              </Text>
            </View>
          </ScrollView>

          <View className="border-t border-surface-2 px-5 py-4">
            <Button label="Close" variant="outline" onPress={onClose} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
