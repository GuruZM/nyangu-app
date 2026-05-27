import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View, Text } from "react-native";
import { colors, radii } from "@/theme/tokens";
import { useInquiry } from "@/inquiry/InquiryProvider";
import type { ComponentProps } from "react";

type IconName = ComponentProps<typeof Ionicons>["name"];

function TabIcon({
  name,
  focused,
  badge,
}: {
  name: IconName;
  focused: boolean;
  badge?: number;
}) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center", paddingTop: 4 }}>
      <Ionicons name={name} size={24} color={focused ? colors.brand.red : colors.boneDim} />
      <View
        style={{
          marginTop: 6,
          width: 4,
          height: 4,
          borderRadius: 2,
          backgroundColor: focused ? colors.brand.red : "transparent",
        }}
      />
      {badge ? (
        <View className="absolute -right-2 -top-1 min-w-4 items-center justify-center rounded-full bg-brand-red px-1 py-px">
          <Text className="font-mono text-[10px] text-white">{badge}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function TabsLayout() {
  const { itemCount } = useInquiry();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: "absolute",
          left: 24,
          right: 24,
          bottom: 28,
          backgroundColor: colors.surface[1],
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: colors.surface[2],
          borderRadius: radii.pill,
          height: 64,
          paddingTop: 0,
          paddingBottom: 0,
          elevation: 12,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.35,
          shadowRadius: 16,
        },
        tabBarItemStyle: {
          height: 64,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="catalogue"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: "Cart",
          tabBarIcon: ({ focused }) => (
            <TabIcon name="bag-handle" focused={focused} badge={itemCount} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ focused }) => <TabIcon name="person" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
