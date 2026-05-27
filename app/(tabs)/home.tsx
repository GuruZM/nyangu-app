import { useEffect, useRef, useState } from "react";
import { Dimensions, Image, NativeScrollEvent, NativeSyntheticEvent, RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { MotiView } from "moti";
import { IconButton } from "@/components/ui/IconButton";
import { PressScale } from "@/components/ui/PressScale";
import { SyncIndicator } from "@/components/SyncIndicator";
import { VehiclePlaceholder } from "@/components/VehiclePlaceholder";
import { useAuth } from "@/auth/AuthProvider";
import { useInquiry } from "@/inquiry/InquiryProvider";
import { useNotifications } from "@/notifications/NotificationsProvider";
import { api } from "@/lib/env";
import { useQuery } from "@/lib/queryClient";
import { colors } from "@/theme/tokens";

const AUTO_ADVANCE_MS = 5000;

function Section({ delay, children }: { delay: number; children: React.ReactNode }) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 14 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 520, delay }}
    >
      {children}
    </MotiView>
  );
}

function Eyebrow({ children, tone = "muted" }: { children: React.ReactNode; tone?: "muted" | "gold" }) {
  return (
    <Text
      className={`font-mono text-[10px] uppercase ${tone === "gold" ? "text-brand-gold" : "text-bone/45"}`}
      style={{ letterSpacing: 2 }}
    >
      {children}
    </Text>
  );
}

export default function Home() {
  const { user } = useAuth();
  const { itemCount } = useInquiry();
  const { unreadCount } = useNotifications();
  const tenants = useQuery("tenants:all", () => api.tenants.list());
  const salux = tenants.data?.find((t) => t.slug === "salux-auto");
  const vehicles = useQuery(
    salux ? `vehicles:tenant:${salux.id}` : "vehicles:idle",
    () => (salux ? api.vehicles.list({ tenantId: salux.id }) : Promise.resolve([])),
  );

  const featured = (() => {
    const all = vehicles.data ?? [];
    const tagged = all.filter((v) => v.badges?.includes("FEATURED"));
    return (tagged.length ? tagged : all).slice(0, 6);
  })();
  const screenWidth = Dimensions.get("window").width;

  const carouselRef = useRef<ScrollView>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const interactingRef = useRef(false);

  useEffect(() => {
    if (featured.length < 2) return;
    const id = setInterval(() => {
      if (interactingRef.current) return;
      setActiveSlide((prev) => {
        const next = (prev + 1) % featured.length;
        carouselRef.current?.scrollTo({ x: next * screenWidth, animated: true });
        return next;
      });
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(id);
  }, [featured.length, screenWidth]);

  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
    setActiveSlide(idx);
  };

  const firstName = user?.name?.split(" ")[0] ?? "Guest";

  return (
    <SafeAreaView className="flex-1 bg-surface-0" edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl
            tintColor={colors.bone}
            refreshing={vehicles.loading}
            onRefresh={() => {
              vehicles.refresh();
              tenants.refresh();
            }}
          />
        }
      >
        {/* Header */}
        <Section delay={0}>
          <View className="flex-row items-start justify-between px-5 pt-2">
            <View className="flex-1 pr-3">
              <Eyebrow tone="gold">Welcome back</Eyebrow>
              <Text
                className="mt-2 font-display-extra text-5xl text-bone"
                style={{ letterSpacing: -1.2, lineHeight: 52 }}
                numberOfLines={2}
              >
                {firstName}.
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              <IconButton onPress={() => router.push("/(tabs)/catalogue/search")}>
                <Ionicons name="search" size={20} color={colors.bone} />
              </IconButton>
              <IconButton dot={unreadCount > 0} onPress={() => router.push("/notifications")}>
                <Ionicons name="notifications-outline" size={20} color={colors.bone} />
              </IconButton>
            </View>
          </View>
        </Section>

        {/* Featured slideshow */}
        <Section delay={120}>
          <View className="mt-7">
            <View className="mb-3 flex-row items-center justify-between px-5">
              <View className="flex-row items-center gap-2">
                <Eyebrow>Featured</Eyebrow>
                <View className="h-[2px] w-6 bg-brand-gold/60" />
              </View>
              {vehicles.syncedAt ? <SyncIndicator syncedAt={vehicles.syncedAt} /> : null}
            </View>

            <ScrollView
              ref={carouselRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              decelerationRate="fast"
              onScrollBeginDrag={() => {
                interactingRef.current = true;
              }}
              onScrollEndDrag={() => {
                setTimeout(() => {
                  interactingRef.current = false;
                }, AUTO_ADVANCE_MS);
              }}
              onMomentumScrollEnd={onMomentumScrollEnd}
            >
              {featured.length === 0 && vehicles.loading ? (
                <View style={{ width: screenWidth }} className="h-60 px-5">
                  <View className="h-full w-full items-center justify-center rounded-3xl bg-surface-1">
                    <Text className="font-body text-xs text-bone/50">Loading…</Text>
                  </View>
                </View>
              ) : featured.length === 0 ? (
                <View style={{ width: screenWidth }} className="h-60 px-5">
                  <View className="h-full w-full items-center justify-center rounded-3xl border border-surface-2 bg-surface-1">
                    <Text className="font-body text-xs text-bone/50">No featured vehicles yet.</Text>
                  </View>
                </View>
              ) : (
                featured.map((v) => {
                  const photo = v.photos[0];
                  return (
                    <PressScale
                      key={v.id}
                      onPress={() => router.push({ pathname: "/(tabs)/catalogue/[id]", params: { id: v.id } })}
                      style={{ width: screenWidth, paddingHorizontal: 20 }}
                    >
                      <View className="overflow-hidden rounded-3xl border border-surface-2 bg-surface-1">
                        <View>
                          {photo ? (
                            <Image source={{ uri: photo }} style={{ height: 260, width: "100%" }} resizeMode="cover" />
                          ) : (
                            <VehiclePlaceholder tone="red" height={260} />
                          )}
                          <LinearGradient
                            colors={["transparent", "rgba(10,10,10,0.85)"]}
                            style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 140 }}
                          />
                          <View className="absolute bottom-0 left-0 right-0 gap-1 p-4">
                            <Eyebrow tone="gold">
                              {v.make.toUpperCase()} · {v.year}
                            </Eyebrow>
                            <Text
                              className="font-display-extra text-2xl text-white"
                              style={{ letterSpacing: -0.4 }}
                              numberOfLines={1}
                            >
                              {v.model}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </PressScale>
                  );
                })
              )}
            </ScrollView>

            {featured.length > 1 ? (
              <View className="mt-4 flex-row items-center justify-center gap-1.5">
                {featured.map((_, i) => {
                  const isActive = i === activeSlide;
                  return (
                    <MotiView
                      key={i}
                      animate={{
                        width: isActive ? 22 : 6,
                        opacity: isActive ? 1 : 0.4,
                      }}
                      transition={{ type: "timing", duration: 260 }}
                      style={{
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: isActive ? colors.brand.gold : colors.bone,
                      }}
                    />
                  );
                })}
              </View>
            ) : null}
          </View>
        </Section>

        {/* Showrooms */}
        <Section delay={220}>
          <View className="mt-8">
            <View className="mb-3 flex-row items-center justify-between px-5">
              <View className="flex-row items-center gap-2">
                <Eyebrow>Certified Showrooms</Eyebrow>
                <View className="h-[2px] w-6 bg-brand-gold/60" />
              </View>
              {tenants.syncedAt ? <SyncIndicator syncedAt={tenants.syncedAt} /> : null}
            </View>
            {tenants.loading && !tenants.data ? (
              <Text className="px-5 font-body text-xs text-bone/50">Loading…</Text>
            ) : (tenants.data ?? []).length === 0 ? (
              <Text className="px-5 font-body text-xs text-bone/50">No certified showrooms yet.</Text>
            ) : (
              <View className="gap-3 px-5">
                {(tenants.data ?? []).map((t, i) => (
                  <MotiView
                    key={t.id}
                    from={{ opacity: 0, translateY: 10 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ type: "timing", duration: 420, delay: 260 + i * 80 }}
                  >
                    <PressScale
                      onPress={() =>
                        router.push({ pathname: "/(tabs)/catalogue", params: { tenantId: t.id } })
                      }
                      style={{ width: "100%" }}
                    >
                      <View className="overflow-hidden rounded-3xl border border-surface-2 bg-surface-1 p-4">
                        <View className="flex-row items-start justify-between">
                          {t.logoUrl ? (
                            <Image
                              source={{ uri: t.logoUrl }}
                              style={{ width: 44, height: 44, borderRadius: 14 }}
                              resizeMode="cover"
                            />
                          ) : (
                            <View
                              className="h-11 w-11 items-center justify-center rounded-[14px]"
                              style={{ backgroundColor: t.primaryColor ?? colors.brand.deep }}
                            >
                              <Ionicons name="storefront" size={20} color="#fff" />
                            </View>
                          )}
                          <View className="h-9 w-9 items-center justify-center rounded-full bg-surface-2">
                            <Ionicons name="arrow-forward" size={16} color={colors.brand.gold} />
                          </View>
                        </View>
                        <Text
                          className="mt-4 font-display text-xl text-bone"
                          style={{ letterSpacing: -0.3 }}
                          numberOfLines={1}
                        >
                          {t.name}
                        </Text>
                        {t.description ? (
                          <Text className="mt-1 font-body text-xs text-bone/70" numberOfLines={2}>
                            {t.description}
                          </Text>
                        ) : t.address ? (
                          <Text className="mt-1 font-body text-xs text-bone/60" numberOfLines={1}>
                            {t.address}
                          </Text>
                        ) : null}
                        <View className="mt-4 flex-row items-center justify-between">
                          <View className="flex-row items-center gap-1.5">
                            <Eyebrow tone="gold">Certified</Eyebrow>
                            <Ionicons name="checkmark-circle" size={12} color={colors.brand.gold} />
                          </View>
                          <Text className="font-mono text-[10px] text-bone/55" style={{ letterSpacing: 1.4 }}>
                            VIEW INVENTORY →
                          </Text>
                        </View>
                      </View>
                    </PressScale>
                  </MotiView>
                ))}
              </View>
            )}
          </View>
        </Section>

        {/* My Inquiry */}
        <Section delay={420}>
          <View className="mt-7 px-5">
            <PressScale onPress={() => router.push("/(tabs)/cart")}>
              <View className="overflow-hidden rounded-3xl bg-surface-1 border border-surface-2">
                <View className="flex-row items-center justify-between p-4">
                  <View className="flex-row items-center gap-3">
                    <View className="h-11 w-11 items-center justify-center rounded-[14px] bg-surface-2">
                      <Ionicons name="bag-handle" size={20} color={colors.brand.gold} />
                    </View>
                    <View>
                      <Text
                        className="font-display text-lg text-bone"
                        style={{ letterSpacing: -0.2 }}
                      >
                        My Inquiry
                      </Text>
                      <Eyebrow>
                        {itemCount} {itemCount === 1 ? "Item" : "Items"}
                      </Eyebrow>
                    </View>
                  </View>
                  <Ionicons name="arrow-forward" size={16} color={colors.bone} />
                </View>
              </View>
            </PressScale>
          </View>
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}
