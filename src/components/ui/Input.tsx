import { TextInput, View, Pressable, Text } from "react-native";
import type { TextInputProps } from "react-native";
import { useState, type ReactNode } from "react";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme/tokens";

type InputProps = TextInputProps & {
  leading?: ReactNode;
  trailing?: ReactNode;
  variant?: "filled" | "underline";
  password?: boolean;
  label?: string;
};

export function Input({
  leading,
  trailing,
  variant = "filled",
  password,
  secureTextEntry,
  label,
  ...rest
}: InputProps) {
  const [hidden, setHidden] = useState<boolean>(!!password || !!secureTextEntry);

  const wrapper =
    variant === "filled"
      ? "flex-row items-center gap-3 rounded-2xl bg-surface-2 px-4 py-3.5"
      : "flex-row items-center gap-3 border-b border-surface-3 py-3";

  return (
    <View>
      {label ? (
        <Text className="mb-1 font-body-medium text-sm text-bone/70">{label}</Text>
      ) : null}
      <View className={wrapper}>
        {leading}
        <TextInput
          {...rest}
          secureTextEntry={hidden}
          placeholderTextColor={colors.boneFaint}
          className="flex-1 font-body text-base text-bone"
          style={{ paddingVertical: 0 }}
        />
        {password ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={8}>
            <Ionicons name={hidden ? "eye-outline" : "eye-off-outline"} size={20} color={colors.boneDim} />
          </Pressable>
        ) : (
          trailing
        )}
      </View>
    </View>
  );
}
