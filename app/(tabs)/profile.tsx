import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { Badge } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/IconButton";
import { useAuth } from "@/auth/AuthProvider";
import { useInquiry } from "@/inquiry/InquiryProvider";
import { useNotifications } from "@/notifications/NotificationsProvider";
import { useSaved } from "@/saved/SavedProvider";
import { colors } from "@/theme/tokens";

type IconName = ComponentProps<typeof Ionicons>["name"];

function Row({
  icon,
  title,
  trailing,
  onPress,
}: {
  icon: IconName;
  title: string;
  trailing?: string | number;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center gap-4 rounded-2xl border border-surface-2 bg-surface-1 px-4 py-4 active:opacity-90"
    >
      <View className="h-9 w-9 items-center justify-center rounded-xl bg-surface-2">
        <Ionicons name={icon} size={18} color={colors.bone} />
      </View>
      <Text className="flex-1 font-body-medium text-base text-bone">{title}</Text>
      {trailing !== undefined ? (
        <Text className="font-mono text-sm text-bone/60">{trailing}</Text>
      ) : null}
      <Ionicons name="chevron-forward" size={18} color={colors.boneDim} />
    </Pressable>
  );
}

export default function Profile() {
  const { user, signOut } = useAuth();
  const { itemCount } = useInquiry();
  const { count: savedCount } = useSaved();
  const { unreadCount } = useNotifications();

  if (!user) return null;

  const initial = user.name.charAt(0).toUpperCase();

  const confirmSignOut = () => {
    Alert.alert("Sign out", "You'll need to sign back in to view your saved vehicles.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)/sign-in");
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-surface-0" edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="flex-row items-center justify-between px-5 pt-2">
          <Text className="font-display text-2xl text-bone">Profile</Text>
          <IconButton dot={unreadCount > 0} onPress={() => router.push("/notifications")}>
            <Ionicons name="notifications-outline" size={20} color={colors.bone} />
          </IconButton>
        </View>

        <View className="mt-6 mx-5 rounded-3xl border border-surface-2 bg-surface-1 p-5">
          <View className="flex-row items-center gap-4">
            <View className="h-16 w-16 items-center justify-center rounded-2xl bg-brand-deep">
              <Text className="font-display-extra text-2xl text-white">{initial}</Text>
            </View>
            <View className="flex-1">
              <Text className="font-display text-xl text-bone" numberOfLines={1}>
                {user.name}
              </Text>
              <Text className="mt-1 font-body text-sm text-bone/60" numberOfLines={1}>
                {user.email}
              </Text>
              <View className="mt-3 flex-row gap-2">
                {user.verified ? <Badge label="Verified" preset="verified" /> : null}
                <Badge label={`Member · ${user.memberSince}`} preset="member" />
              </View>
            </View>
          </View>
        </View>

        <View className="mt-6 gap-3 px-5">
          <Row icon="settings-outline" title="Settings" onPress={() => router.push("/settings")} />
          <Row icon="receipt-outline" title="My inquiries" trailing={itemCount} onPress={() => router.push("/(tabs)/cart")} />
          <Row
            icon="heart-outline"
            title="Saved vehicles"
            trailing={savedCount}
            onPress={() => router.push("/saved")}
          />
          <Row icon="person-circle-outline" title="My dealer" onPress={() => router.push("/dealer")} />
        </View>

        <View className="mt-8 px-5">
          <Pressable
            onPress={confirmSignOut}
            className="flex-row items-center justify-center gap-2 rounded-2xl border border-surface-2 py-4 active:bg-surface-2"
          >
            <Ionicons name="log-out-outline" size={18} color={colors.brand.red} />
            <Text className="font-body-semibold text-base text-brand-red">Sign out</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
