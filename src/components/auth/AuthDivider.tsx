import { Text, View } from "react-native";

export function AuthDivider({ label = "or" }: { label?: string }) {
  return (
    <View className="flex-row items-center gap-3 py-2">
      <View className="h-px flex-1 bg-bone/10" />
      <Text className="font-body text-xs uppercase tracking-widest text-bone/40">{label}</Text>
      <View className="h-px flex-1 bg-bone/10" />
    </View>
  );
}
