import { useMemo } from "react";
import { Modal, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { BottomActionBar } from "@/components/BottomActionBar";
import { colors } from "@/theme/tokens";
import type { Vehicle } from "@/api/contract";

export type PriceBand = "any" | "under50k" | "50to100k" | "100to200k" | "200kplus";
export type YearPreset = "any" | "y2024" | "y2022" | "y2020" | "preY2020";

export type CatalogueFilters = {
  year: YearPreset;
  price: PriceBand;
  body: string | "any";
};

export const DEFAULT_FILTERS: CatalogueFilters = { year: "any", price: "any", body: "any" };

export function filtersAreActive(f: CatalogueFilters): boolean {
  return f.year !== "any" || f.price !== "any" || f.body !== "any";
}

export function applyFilters(vehicles: Vehicle[], f: CatalogueFilters): Vehicle[] {
  return vehicles.filter((v) => {
    if (f.year === "y2024" && v.year < 2024) return false;
    if (f.year === "y2022" && v.year < 2022) return false;
    if (f.year === "y2020" && v.year < 2020) return false;
    if (f.year === "preY2020" && v.year >= 2020) return false;

    if (f.price === "under50k" && v.priceUsd >= 50_000) return false;
    if (f.price === "50to100k" && (v.priceUsd < 50_000 || v.priceUsd >= 100_000)) return false;
    if (f.price === "100to200k" && (v.priceUsd < 100_000 || v.priceUsd >= 200_000)) return false;
    if (f.price === "200kplus" && v.priceUsd < 200_000) return false;

    if (f.body !== "any" && v.body !== f.body) return false;
    return true;
  });
}

const YEAR_OPTIONS: { id: YearPreset; label: string }[] = [
  { id: "any", label: "Any year" },
  { id: "y2024", label: "2024+" },
  { id: "y2022", label: "2022+" },
  { id: "y2020", label: "2020+" },
  { id: "preY2020", label: "Pre-2020" },
];

const PRICE_OPTIONS: { id: PriceBand; label: string }[] = [
  { id: "any", label: "Any price" },
  { id: "under50k", label: "Under $50k" },
  { id: "50to100k", label: "$50–100k" },
  { id: "100to200k", label: "$100–200k" },
  { id: "200kplus", label: "$200k+" },
];

type Props = {
  open: boolean;
  onClose(): void;
  filters: CatalogueFilters;
  onChange(next: CatalogueFilters): void;
  vehicles: Vehicle[];
};

export function CatalogueFilterSheet({ open, onClose, filters, onChange, vehicles }: Props) {
  const bodies = useMemo(() => {
    const set = new Set<string>();
    vehicles.forEach((v) => v.body && set.add(v.body));
    return ["any", ...Array.from(set).sort()];
  }, [vehicles]);

  const resultCount = useMemo(() => applyFilters(vehicles, filters).length, [vehicles, filters]);

  return (
    <Modal
      visible={open}
      onRequestClose={onClose}
      animationType="slide"
      presentationStyle={Platform.OS === "ios" ? "pageSheet" : "fullScreen"}
    >
      <SafeAreaView className="flex-1 bg-surface-0" edges={["top"]}>
        <View className="flex-row items-center justify-between px-5 pt-2">
          <View className="flex-row items-center gap-3">
            <IconButton onPress={onClose}>
              <Ionicons name="close" size={20} color={colors.bone} />
            </IconButton>
            <Text className="font-display text-xl text-bone">Filters</Text>
          </View>
          <Pressable onPress={() => onChange(DEFAULT_FILTERS)} hitSlop={8}>
            <Text className="font-body-medium text-sm text-brand-red">Reset</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          <Section title="YEAR">
            <View className="flex-row flex-wrap gap-2">
              {YEAR_OPTIONS.map((o) => (
                <Chip
                  key={o.id}
                  label={o.label}
                  active={filters.year === o.id}
                  onPress={() => onChange({ ...filters, year: o.id })}
                />
              ))}
            </View>
          </Section>

          <Section title="PRICE (USD)">
            <View className="flex-row flex-wrap gap-2">
              {PRICE_OPTIONS.map((o) => (
                <Chip
                  key={o.id}
                  label={o.label}
                  active={filters.price === o.id}
                  onPress={() => onChange({ ...filters, price: o.id })}
                />
              ))}
            </View>
          </Section>

          {bodies.length > 1 ? (
            <Section title="BODY">
              <View className="flex-row flex-wrap gap-2">
                {bodies.map((b) => (
                  <Chip
                    key={b}
                    label={b === "any" ? "Any body" : b}
                    active={filters.body === b}
                    onPress={() => onChange({ ...filters, body: b })}
                  />
                ))}
              </View>
            </Section>
          ) : null}
        </ScrollView>

        <BottomActionBar>
          <View className="flex-1">
            <Button label={`Apply · ${resultCount} ${resultCount === 1 ? "result" : "results"}`} onPress={onClose} />
          </View>
        </BottomActionBar>
      </SafeAreaView>
    </Modal>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="mt-6 px-5">
      <Text className="font-mono text-[10px] tracking-wider text-bone/50">{title}</Text>
      <View className="mt-3">{children}</View>
    </View>
  );
}
