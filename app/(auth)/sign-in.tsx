import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AuthHero } from "@/components/auth/AuthHero";
import { AuthCard } from "@/components/auth/AuthCard";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { AuthDivider } from "@/components/auth/AuthDivider";
import { useAuth } from "@/auth/AuthProvider";
import { useGoogleAuth } from "@/auth/useGoogleAuth";
import { useToast } from "@/components/ui/Toast";
import { colors } from "@/theme/tokens";

export default function SignIn() {
  const { signIn, signInWithGoogle } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const { response, promptAsync, configured } = useGoogleAuth();
  const handledResponse = useRef(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      toast.show({ message: "Enter your email and password.", variant: "warning" });
      return;
    }
    setLoading(true);
    try {
      await signIn(email.trim(), password);
      router.replace("/(tabs)/home");
    } catch (e) {
      toast.show({
        title: "Sign in failed",
        message: e instanceof Error ? e.message : "Please try again.",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      if (!configured) {
        await signInWithGoogle({ idToken: "mock" });
        router.replace("/(tabs)/home");
        return;
      }
      handledResponse.current = false;
      const result = await promptAsync();
      if (result.type !== "success") {
        if (result.type === "error") throw new Error("Google sign in failed");
        setGoogleLoading(false);
      }
    } catch (e) {
      setGoogleLoading(false);
      toast.show({
        title: "Google sign in failed",
        message: e instanceof Error ? e.message : "Please try again.",
        variant: "error",
      });
    }
  };

  useEffect(() => {
    if (!response || handledResponse.current) return;
    if (response.type !== "success") return;
    handledResponse.current = true;
    const idToken = response.authentication?.idToken ?? response.params?.id_token;
    const accessToken = response.authentication?.accessToken;
    if (!idToken) {
      setGoogleLoading(false);
      toast.show({
        title: "Google sign in failed",
        message: "No ID token returned.",
        variant: "error",
      });
      return;
    }
    (async () => {
      try {
        await signInWithGoogle({ idToken, accessToken });
        router.replace("/(tabs)/home");
      } catch (e) {
        toast.show({
          title: "Google sign in failed",
          message: e instanceof Error ? e.message : "Please try again.",
          variant: "error",
        });
      } finally {
        setGoogleLoading(false);
      }
    })();
  }, [response, signInWithGoogle, toast]);

  return (
    <SafeAreaView className="flex-1 bg-surface-0" edges={["bottom"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AuthHero />

          <AuthCard>
            <View className="gap-5">
              <Input
                label="Email"
                variant="underline"
                leading={<Ionicons name="mail-outline" size={18} color={colors.boneDim} />}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                value={email}
                onChangeText={setEmail}
              />
              <Input
                label="Password"
                variant="underline"
                leading={<Ionicons name="lock-closed-outline" size={18} color={colors.boneDim} />}
                placeholder="Your password"
                password
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <Pressable
              onPress={() => router.push("/(auth)/forgot-password")}
              className="self-end py-3"
              hitSlop={6}
            >
              <Text className="font-body-semibold text-sm text-brand-red">Forgot password?</Text>
            </Pressable>

            <View className="mt-2 gap-4">
              <Button label="Sign in" onPress={submit} loading={loading} disabled={googleLoading} />
              <AuthDivider />
              <GoogleButton onPress={handleGoogle} loading={googleLoading} disabled={loading} />
            </View>

            <View className="mt-auto flex-row items-center justify-center gap-1 pt-8">
              <Text className="font-body text-sm text-bone/60">New to Nyangu?</Text>
              <Pressable onPress={() => router.push("/(auth)/register")} hitSlop={6}>
                <Text className="font-body-semibold text-sm text-brand-red">Create an account</Text>
              </Pressable>
            </View>
          </AuthCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
