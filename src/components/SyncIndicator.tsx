import { Text, View } from "react-native";
import { useEffect, useState } from "react";

type SyncIndicatorProps = {
  syncedAt: number;
  prefix?: string;
};

function formatRelative(ms: number): string {
  const sec = Math.floor(ms / 1000);
  if (sec < 30) return "JUST NOW";
  if (sec < 90) return "1 MIN AGO";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} MIN AGO`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} HR AGO`;
  return `${Math.floor(hr / 24)}D AGO`;
}

export function SyncIndicator({ syncedAt, prefix = "SYNCED" }: SyncIndicatorProps) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  const label = formatRelative(Date.now() - syncedAt);
  return (
    <View className="flex-row items-center gap-1.5">
      <View className="h-1.5 w-1.5 rounded-full bg-success" />
      <Text className="font-mono text-[10px] tracking-wider text-bone/60">
        {prefix} {label}
      </Text>
    </View>
  );
}
