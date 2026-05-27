import { Pressable, Text, View } from "react-native";

type ChipProps = {
  label: string;
  active?: boolean;
  count?: number;
  onPress?: () => void;
};

export function Chip({ label, active, count, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center gap-1.5 rounded-full px-4 py-2 ${
        active ? "bg-bone" : "bg-surface-2 active:bg-surface-3"
      }`}
    >
      <Text className={`font-body-medium text-sm ${active ? "text-surface-0" : "text-bone"}`}>{label}</Text>
      {typeof count === "number" ? (
        <View className={`min-w-5 rounded-full px-1.5 py-px ${active ? "bg-surface-0/10" : "bg-surface-3"}`}>
          <Text className={`text-center text-xs font-body-medium ${active ? "text-surface-0" : "text-bone/70"}`}>
            {count}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
