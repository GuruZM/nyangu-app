import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { EmptyState } from "@/components/EmptyState";
import { useNotifications } from "@/notifications/NotificationsProvider";
import { colors } from "@/theme/tokens";
import type { AppNotification, NotificationKind } from "@/api/contract";

type IconName = ComponentProps<typeof Ionicons>["name"];

const KIND_ICON: Record<NotificationKind, IconName> = {
  inquiry: "receipt-outline",
  arrival: "sparkles-outline",
  dealer: "chatbubble-ellipses-outline",
  system: "shield-checkmark-outline",
};

function timeAgo(ms: number): string {
  const diff = Date.now() - ms;
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  return `${w}w ago`;
}

export default function Notifications() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();

  const onTap = async (n: AppNotification) => {
    if (!n.read) await markRead(n.id);
    if (n.targetVehicleId) {
      router.push(`/(tabs)/catalogue/${n.targetVehicleId}`);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-surface-0" edges={["top"]}>
      <View className="flex-row items-center justify-between px-5 pt-2">
        <View className="flex-row items-center gap-3">
          <IconButton onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={20} color={colors.bone} />
          </IconButton>
          <Text className="font-display text-xl text-bone">
            Notifications {notifications.length > 0 ? `· ${notifications.length}` : ""}
          </Text>
        </View>
        {unreadCount > 0 ? (
          <Pressable onPress={() => markAllRead()} hitSlop={8}>
            <Text className="font-body-medium text-sm text-brand-red">Mark all read</Text>
          </Pressable>
        ) : (
          <View style={{ width: 36 }} />
        )}
      </View>

      {notifications.length === 0 ? (
        <EmptyState
          icon="notifications-outline"
          title="You're all caught up"
          body="Inquiry updates and new arrivals will land here."
        />
      ) : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 32, gap: 10 }}>
          {notifications.map((n) => (
            <Pressable
              key={n.id}
              onPress={() => onTap(n)}
              className={`flex-row gap-3 rounded-2xl border px-4 py-4 active:opacity-90 ${
                n.read ? "border-surface-2 bg-surface-0" : "border-surface-2 bg-surface-1"
              }`}
            >
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-surface-2">
                <Ionicons
                  name={KIND_ICON[n.kind]}
                  size={18}
                  color={n.read ? colors.boneDim : colors.brand.gold}
                />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center gap-2">
                  <Text
                    className={`flex-1 font-body-semibold text-base ${n.read ? "text-bone/70" : "text-bone"}`}
                    numberOfLines={1}
                  >
                    {n.title}
                  </Text>
                  {!n.read ? <View className="h-2 w-2 rounded-full bg-brand-red" /> : null}
                </View>
                <Text className={`mt-1 font-body text-sm ${n.read ? "text-bone/50" : "text-bone/80"}`} numberOfLines={2}>
                  {n.body}
                </Text>
                <Text className="mt-2 font-mono text-[10px] tracking-wider text-bone/40">
                  {timeAgo(n.createdAt).toUpperCase()}
                </Text>
              </View>
              {n.targetVehicleId ? (
                <Ionicons name="chevron-forward" size={16} color={colors.boneDim} style={{ alignSelf: "center" }} />
              ) : null}
            </Pressable>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
