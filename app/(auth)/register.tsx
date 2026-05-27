import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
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

export default function Register() {
  const { register, signInWithGoogle } = useAuth();
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const { response, promptAsync, configured } = useGoogleAuth();
  const handledResponse = useRef(false);

  const submit = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      toast.show({ message: "Name, email and password are required.", variant: "warning" });
      return;
    }
    setLoading(true);
    try {
      await register({ name: name.trim(), email: email.trim(), phone: phone.trim(), password });
      router.replace("/(tabs)/home");
    } catch (e) {
      toast.show({
        title: "Registration failed",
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
        if (result.type === "error") throw new Error("Google sign up failed");
        setGoogleLoading(false);
      }
    } catch (e) {
      setGoogleLoading(false);
      toast.show({
        title: "Google sign up failed",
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
        title: "Google sign up failed",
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
          title: "Google sign up failed",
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
          <AuthHero onBack={() => router.back()} />

          <AuthCard>
            <View className="gap-5">
              <Input
                label="Full name"
                variant="underline"
                leading={<Ionicons name="person-outline" size={18} color={colors.boneDim} />}
                placeholder="Your name"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
              <Input
                label="Email"
                variant="underline"
                leading={<Ionicons name="mail-outline" size={18} color={colors.boneDim} />}
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
              <Input
                label="Phone"
                variant="underline"
                leading={<Ionicons name="call-outline" size={18} color={colors.boneDim} />}
                placeholder="+263 ..."
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
              />
              <Input
                label="Password"
                variant="underline"
                leading={<Ionicons name="lock-closed-outline" size={18} color={colors.boneDim} />}
                placeholder="Choose a password"
                password
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <View className="mt-6 gap-4">
              <Button
                label="Create account"
                onPress={submit}
                loading={loading}
                disabled={googleLoading}
              />
              <AuthDivider />
              <GoogleButton
                onPress={handleGoogle}
                loading={googleLoading}
                disabled={loading}
                label="Sign up with Google"
              />
            </View>

            <Text className="mt-6 px-4 text-center font-body text-xs text-bone/40">
              By creating an account you agree to the Nyangu Auto terms and acknowledge that reservation
              fees are held off-platform by the assigned dealer.
            </Text>
          </AuthCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
