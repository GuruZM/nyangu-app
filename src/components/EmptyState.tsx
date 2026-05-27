import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme/tokens";
import type { ComponentProps } from "react";

type EmptyStateProps = {
  icon?: ComponentProps<typeof Ionicons>["name"];
  title: string;
  body?: string;
};

export function EmptyState({ icon = "search-outline", title, body }: EmptyStateProps) {
  return (
    <View className="items-center justify-center gap-3 px-8 py-16">
      <View className="h-14 w-14 items-center justify-center rounded-2xl bg-surface-2">
        <Ionicons name={icon} size={26} color={colors.boneDim} />
      </View>
      <Text className="text-center font-display text-lg text-bone">{title}</Text>
      {body ? <Text className="text-center font-body text-sm text-bone/60">{body}</Text> : null}
    </View>
  );
}
