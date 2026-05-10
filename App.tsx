import "./global.css";

import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { MotiView } from "moti";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 bg-nyangu-50">
        <StatusBar style="dark" />
        <Home />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Home() {
  const [count, setCount] = useState(0);

  return (
    <View className="flex-1 items-center justify-center px-6">
      <MotiView
        from={{ opacity: 0, translateY: 20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 600 }}
        className="items-center"
      >
        <Text className="text-4xl font-bold text-nyangu-900">Nyangu App</Text>
        <Text className="mt-2 text-base text-nyangu-900/70">
          Expo · NativeWind · Moti
        </Text>
      </MotiView>

      <MotiView
        from={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", delay: 250 }}
        className="mt-12 w-full"
      >
        <Pressable
          onPress={() => setCount((c) => c + 1)}
          className="rounded-2xl bg-nyangu-500 px-6 py-4 active:bg-nyangu-600"
        >
          <Text className="text-center text-lg font-semibold text-white">
            Tapped {count} {count === 1 ? "time" : "times"}
          </Text>
        </Pressable>
      </MotiView>

      <MotiView
        key={count}
        from={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", damping: 12 }}
        className="mt-8 h-2 w-24 rounded-full bg-nyangu-500"
      />
    </View>
  );
}
