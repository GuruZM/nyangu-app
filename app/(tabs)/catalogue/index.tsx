import { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { IconButton } from "@/components/ui/IconButton";
import { VehicleCard } from "@/components/VehicleCard";
import { EmptyState } from "@/components/EmptyState";
import {
  CatalogueFilterSheet,
  DEFAULT_FILTERS,
  applyFilters,
  filtersAreActive,
  type CatalogueFilters,
} from "@/components/CatalogueFilterSheet";
import { api } from "@/lib/env";
import { useQuery } from "@/lib/queryClient";
import { colors } from "@/theme/tokens";
import type { Make } from "@/api/contract";

type SortKey = "newest" | "priceAsc" | "priceDesc";

export default function Catalogue() {
  const params = useLocalSearchParams<{ family?: string; tenantId?: string }>();
  const [make, setMake] = useState<"All" | Make>("All");
  const [family, setFamily] = useState<string>(params.family ?? "All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
  const [filters, setFilters] = useState<CatalogueFilters>(DEFAULT_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const tenantId = params.tenantId;

  const families = useQuery(`vehicles:families:${tenantId ?? "all"}`, () =>
    api.vehicles.families({ tenantId }),
  );
  const brand = useQuery("brand", () => api.brand.get());
  const vehicles = useQuery(`vehicles:${make}:${family}:${tenantId ?? "all"}:${query}:${sort}`, () =>
    api.vehicles.list({
      make: make === "All" ? undefined : make,
      family: family === "All" ? undefined : family,
      tenantId,
      query: query || undefined,
      sort,
    }),
  );

  const makeChips = useMemo<("All" | Make)[]>(() => {
    const seen = new Set<Make>();
    (families.data ?? []).forEach((f) => seen.add(f.make));
    return ["All", ...Array.from(seen)];
  }, [families.data]);

  const familyChips = useMemo(() => {
    const list = (families.data ?? []).filter((f) => make === "All" || f.make === make);
    return [{ id: "all", name: "All", count: list.reduce((a, c) => a + c.count, 0) }, ...list];
  }, [families.data, make]);

  useEffect(() => {
    if (!families.data) return;
    if (make !== "All" && !families.data.some((f) => f.make === make)) setMake("All");
    if (family !== "All" && !families.data.some((f) => f.name === family)) setFamily("All");
  }, [families.data, make, family]);

  const filteredVehicles = useMemo(
    () => applyFilters(vehicles.data ?? [], filters),
    [vehicles.data, filters],
  );
  const hasActiveFilters = filtersAreActive(filters);

  return (
    <SafeAreaView className="flex-1 bg-surface-0" edges={["top"]}>
      <View className="flex-row items-center justify-between px-5 pt-2">
        <View className="flex-row flex-1 items-center gap-3">
          <IconButton onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={20} color={colors.bone} />
          </IconButton>
          <View>
            <Text className="font-mono text-[10px] tracking-wider text-bone/50">{brand.data?.eyebrow ?? ""}</Text>
            <Text className="font-display text-2xl text-bone">Catalogue</Text>
          </View>
        </View>
        <IconButton dot={hasActiveFilters} onPress={() => setFilterOpen(true)}>
          <Ionicons name="options-outline" size={20} color={colors.bone} />
        </IconButton>
      </View>

      <View className="mt-4 px-5">
        <Pressable onPress={() => router.push("/(tabs)/catalogue/search")}>
          <Input
            leading={<Ionicons name="search" size={18} color={colors.boneDim} />}
            placeholder="Search make, model, family"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            editable={true}
          />
        </Pressable>
      </View>

      <View className="mt-4">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        >
          {makeChips.map((m) => (
            <Chip
              key={m}
              label={m}
              active={make === m}
              onPress={() => {
                setMake(m);
                setFamily("All");
              }}
            />
          ))}
        </ScrollView>
      </View>

      <View className="mt-3">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
        >
          {familyChips.map((f) => (
            <Chip
              key={f.id}
              label={f.name}
              count={f.id === "all" ? undefined : f.count}
              active={family === f.name}
              onPress={() => setFamily(f.name)}
            />
          ))}
        </ScrollView>
      </View>

      <View className="mt-5 flex-row items-center justify-between px-5">
        <Text className="font-body text-sm text-bone/70">{filteredVehicles.length} results</Text>
        <Pressable
          onPress={() => setSort((s) => (s === "newest" ? "priceAsc" : s === "priceAsc" ? "priceDesc" : "newest"))}
          className="flex-row items-center gap-1.5"
        >
          <Text className="font-body-medium text-sm text-bone">
            Sort: {sort === "newest" ? "Newest" : sort === "priceAsc" ? "Price ↑" : "Price ↓"}
          </Text>
          <Ionicons name="chevron-down" size={14} color={colors.bone} />
        </Pressable>
      </View>

      <FlatList
        data={filteredVehicles}
        keyExtractor={(v) => v.id}
        renderItem={({ item }) => (
          <View className="px-5 pb-4">
            <VehicleCard vehicle={item} onPress={() => router.push(`/(tabs)/catalogue/${item.id}`)} />
          </View>
        )}
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 24 }}
        ListEmptyComponent={
          vehicles.loading ? null : (
            <EmptyState title="No vehicles match" body="Try clearing filters or another marque." />
          )
        }
      />

      <CatalogueFilterSheet
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        filters={filters}
        onChange={setFilters}
        vehicles={vehicles.data ?? []}
      />
    </SafeAreaView>
  );
}
