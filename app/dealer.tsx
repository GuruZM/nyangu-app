import { Image, Linking, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { BottomActionBar } from "@/components/BottomActionBar";
import { EmptyState } from "@/components/EmptyState";
import { api } from "@/lib/env";
import { useQuery } from "@/lib/queryClient";
import { colors } from "@/theme/tokens";

export default function Dealer() {
  const tenants = useQuery("tenants:all", () => api.tenants.list());
  const dealer = (tenants.data ?? []).find((t) => t.status === "active") ?? null;
  const banner = dealer?.bannerUrls?.[0];

  return (
    <SafeAreaView className="flex-1 bg-surface-0" edges={["top"]}>
      <View className="flex-row items-center gap-3 px-5 pt-2">
        <IconButton onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={20} color={colors.bone} />
        </IconButton>
        <Text className="font-display text-2xl text-bone">My dealer</Text>
      </View>

      {!dealer ? (
        tenants.loading ? (
          <View className="flex-1 items-center justify-center">
            <Text className="font-body text-xs text-bone/50">Loading…</Text>
          </View>
        ) : (
          <EmptyState
            icon="person-circle-outline"
            title="No dealer assigned yet"
            body="You'll be matched with a certified dealer after your first inquiry."
          />
        )
      ) : (
        <>
          <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
            <View className="mt-5 mx-5 overflow-hidden rounded-3xl border border-surface-2 bg-surface-1">
              {banner ? (
                <Image source={{ uri: banner }} style={{ height: 160, width: "100%" }} resizeMode="cover" />
              ) : (
                <View
                  className="h-32 w-full items-center justify-center"
                  style={{ backgroundColor: dealer.primaryColor ?? colors.brand.deep }}
                >
                  <Ionicons name="storefront" size={42} color="#fff" />
                </View>
              )}
              <View className="p-5">
                <View className="flex-row items-center gap-2">
                  <Badge label="Certified" preset="verified" />
                </View>
                <Text className="mt-3 font-display-extra text-3xl text-bone" style={{ letterSpacing: -0.6 }}>
                  {dealer.name}
                </Text>
                {dealer.description ? (
                  <Text className="mt-3 font-body text-sm leading-6 text-bone/80">{dealer.description}</Text>
                ) : null}
              </View>
            </View>

            <View className="mt-5 mx-5 rounded-3xl border border-surface-2 bg-surface-1">
              <InfoRow icon="location-outline" label="Address" value={dealer.address ?? "—"} />
              <InfoRow icon="call-outline" label="Phone" value={dealer.phone ?? "—"} divider />
              <InfoRow icon="mail-outline" label="Email" value={dealer.email ?? "—"} divider />
            </View>
          </ScrollView>

          <BottomActionBar>
            <View className="flex-1">
              <Button
                label="Call"
                variant="outline"
                disabled={!dealer.phone}
                onPress={() => dealer.phone && Linking.openURL(`tel:${dealer.phone.replace(/\s+/g, "")}`)}
                leading={<Ionicons name="call" size={16} color={colors.bone} />}
              />
            </View>
            <View className="flex-1">
              <Button
                label="Email"
                disabled={!dealer.email}
                onPress={() => dealer.email && Linking.openURL(`mailto:${dealer.email}`)}
                leading={<Ionicons name="mail" size={16} color="#fff" />}
              />
            </View>
          </BottomActionBar>
        </>
      )}
    </SafeAreaView>
  );
}

function InfoRow({
  icon,
  label,
  value,
  divider,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  value: string;
  divider?: boolean;
}) {
  return (
    <View className={`flex-row items-center gap-3 px-4 py-4 ${divider ? "border-t border-surface-2" : ""}`}>
      <View className="h-9 w-9 items-center justify-center rounded-xl bg-surface-2">
        <Ionicons name={icon} size={16} color={colors.bone} />
      </View>
      <View className="flex-1">
        <Text className="font-mono text-[10px] tracking-wider text-bone/50">{label.toUpperCase()}</Text>
        <Text className="mt-0.5 font-body-medium text-sm text-bone" numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}
