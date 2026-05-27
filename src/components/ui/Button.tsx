import { Pressable, Text, View, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import type { ReactNode } from "react";
import { colors } from "@/theme/tokens";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "gradient";
type Size = "md" | "lg";

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  leading?: ReactNode;
  trailing?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  haptic?: boolean;
};

const variantStyles: Record<
  Exclude<Variant, "gradient">,
  { bg: string; text: string; border: string; pressed: string }
> = {
  primary: {
    bg: "bg-brand-red",
    text: "text-white",
    border: "",
    pressed: "active:bg-brand-deep",
  },
  secondary: {
    bg: "bg-surface-2",
    text: "text-bone",
    border: "",
    pressed: "active:bg-surface-3",
  },
  ghost: {
    bg: "bg-transparent",
    text: "text-bone",
    border: "",
    pressed: "active:bg-surface-2",
  },
  outline: {
    bg: "bg-transparent",
    text: "text-bone",
    border: "border border-surface-3",
    pressed: "active:bg-surface-2",
  },
};

const sizeStyles: Record<Size, { padX: string; padY: string; text: string; radius: string }> = {
  md: { padX: "px-5", padY: "py-3", text: "text-base", radius: "rounded-2xl" },
  lg: { padX: "px-6", padY: "py-4", text: "text-lg", radius: "rounded-2xl" },
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "lg",
  leading,
  trailing,
  disabled,
  loading,
  fullWidth = true,
  haptic = true,
}: ButtonProps) {
  const s = sizeStyles[size];

  const handle = () => {
    if (disabled || loading) return;
    if (haptic) Haptics.selectionAsync();
    onPress?.();
  };

  const layout = `${s.padX} ${s.padY} ${s.radius} ${
    fullWidth ? "w-full" : "self-start"
  } ${disabled ? "opacity-40" : ""} flex-row items-center justify-center`;

  const body = loading ? (
    <ActivityIndicator color="#fff" />
  ) : (
    <View className="flex-row items-center justify-center gap-2">
      {leading}
      <Text
        className={`${
          variant === "gradient" ? "text-white" : variantStyles[variant].text
        } ${s.text} font-body-semibold`}
      >
        {label}
      </Text>
      {trailing}
    </View>
  );

  if (variant === "gradient") {
    return (
      <Pressable
        onPress={handle}
        disabled={disabled || loading}
        className={`${layout} overflow-hidden`}
      >
        <LinearGradient
          colors={[colors.brand.red, colors.brand.deep, colors.brand.crimson]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
        />
        {body}
      </Pressable>
    );
  }

  const v = variantStyles[variant];
  return (
    <Pressable
      onPress={handle}
      disabled={disabled || loading}
      className={`${v.bg} ${v.pressed} ${v.border} ${layout}`}
    >
      {body}
    </Pressable>
  );
}
