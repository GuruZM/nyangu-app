import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { AuthHero } from "@/components/auth/AuthHero";
import { AuthCard } from "@/components/auth/AuthCard";
import { api } from "@/lib/env";
import { colors } from "@/theme/tokens";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const submit = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      toast.show({ variant: "error", title: "Email required", message: "Enter your account email." });
      return;
    }
    setLoading(true);
    try {
      await api.auth.forgotPassword({ email: trimmed });
      setSent(true);
      toast.show({ variant: "success", title: "Reset link sent", message: `Check ${trimmed} for next steps.` });
    } catch (e) {
      toast.show({
        variant: "error",
        title: "Could not send",
        message: e instanceof Error ? e.message : "Try again in a moment.",
      });
    } finally {
      setLoading(false);
    }
  };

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
            </View>

            {sent ? (
              <View className="mt-6 rounded-2xl border border-success/30 bg-success/10 p-4">
                <Text className="font-body-medium text-sm text-success">
                  If an account exists for {email}, a reset link has been sent.
                </Text>
              </View>
            ) : null}

            <View className="mt-6">
              <Button
                label={sent ? "Resend link" : "Send reset link"}
                onPress={submit}
                loading={loading}
              />
            </View>
          </AuthCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
