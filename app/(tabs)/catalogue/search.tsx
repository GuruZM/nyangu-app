import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { IconButton } from "@/components/ui/IconButton";
import { api } from "@/lib/env";
import { useAuth } from "@/auth/AuthProvider";
import { useQuery } from "@/lib/queryClient";
import { colors } from "@/theme/tokens";

export default function Search() {
  const [query, setQuery] = useState("");
  const { token } = useAuth();
  const suggestions = useQuery("search:suggestions", () => api.search.suggestions(token ?? ""));

  return (
    <SafeAreaView className="flex-1 bg-surface-0" edges={["top"]}>
      <View className="flex-row items-center gap-3 px-5 pt-2">
        <IconButton onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={20} color={colors.bone} />
        </IconButton>
        <View className="flex-1">
          <Input
            leading={<Ionicons name="search" size={18} color={colors.boneDim} />}
            placeholder="Search vehicles"
            value={query}
            onChangeText={setQuery}
            autoFocus
            returnKeyType="search"
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="mt-8 px-5">
          <Text className="font-mono text-[10px] tracking-wider text-bone/50">RECENT</Text>
          <View className="mt-3 flex-row flex-wrap gap-2">
            {(suggestions.data?.recent ?? []).map((term) => (
              <Chip key={term} label={term} onPress={() => setQuery(term)} />
            ))}
          </View>
        </View>

        <View className="mt-10 px-5">
          <Text className="font-mono text-[10px] tracking-wider text-bone/50">TRENDING</Text>
          <View className="mt-3 gap-3">
            {(suggestions.data?.trending ?? []).map((row) => (
              <Pressable
                key={row.rank}
                onPress={() => {
                  if (row.targetId) {
                    router.push(`/(tabs)/catalogue/${row.targetId}`);
                  }
                }}
                className="flex-row items-center justify-between rounded-2xl border border-surface-2 bg-surface-1 px-4 py-4 active:opacity-90"
              >
                <View className="flex-row items-center gap-4">
                  <Text className="font-display text-2xl text-brand-red">#{row.rank}</Text>
                  <View>
                    <Text className="font-display text-base text-bone">{row.term}</Text>
                    <Text className="mt-1 font-body text-xs text-bone/60">{row.subtitle}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.boneDim} />
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
