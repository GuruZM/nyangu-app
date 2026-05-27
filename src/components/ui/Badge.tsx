import { Text, View } from "react-native";

type Preset = "featured" | "amg" | "new" | "verified" | "member" | "year" | "make" | "neutral";

type BadgeProps = {
  label: string;
  preset?: Preset;
};

const presetMap: Record<Preset, { bg: string; text: string }> = {
  featured: { bg: "bg-brand-red", text: "text-white" },
  amg: { bg: "bg-brand-deep", text: "text-white" },
  new: { bg: "bg-brand-gold", text: "text-surface-0" },
  verified: { bg: "bg-success/20", text: "text-success" },
  member: { bg: "bg-brand-gold/20", text: "text-brand-gold" },
  year: { bg: "bg-surface-3", text: "text-bone" },
  make: { bg: "bg-surface-3", text: "text-bone" },
  neutral: { bg: "bg-surface-2", text: "text-bone/70" },
};

export function Badge({ label, preset = "neutral" }: BadgeProps) {
  const p = presetMap[preset];
  return (
    <View className={`${p.bg} rounded-md px-2 py-1`}>
      <Text className={`${p.text} font-mono text-[10px] tracking-wider`}>{label.toUpperCase()}</Text>
    </View>
  );
}
