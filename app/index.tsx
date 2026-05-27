import { Redirect } from "expo-router";
import { View } from "react-native";
import { MotiView } from "moti";
import { useAuth } from "@/auth/AuthProvider";
import { Logo } from "@/components/Logo";

export default function Index() {
  const { status } = useAuth();

  if (status === "loading") {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <MotiView
          from={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "timing", duration: 500 }}
        >
          <Logo size="lg" />
        </MotiView>
      </View>
    );
  }

  if (status === "authed") return <Redirect href="/(tabs)/home" />;
  return <Redirect href="/(auth)/sign-in" />;
}
