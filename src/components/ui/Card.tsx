import { View, Pressable } from "react-native";
import type { ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  onPress?: () => void;
  className?: string;
  tone?: "surface" | "red" | "gold" | "deep";
};

const toneMap: Record<NonNullable<CardProps["tone"]>, string> = {
  surface: "bg-surface-1 border border-surface-2",
  red: "bg-brand-deep",
  gold: "bg-brand-gold",
  deep: "bg-brand-crimson",
};

export function Card({ children, onPress, className = "", tone = "surface" }: CardProps) {
  const base = `rounded-3xl overflow-hidden ${toneMap[tone]} ${className}`;
  if (onPress) {
    return (
      <Pressable onPress={onPress} className={`${base} active:opacity-90`}>
        {children}
      </Pressable>
    );
  }
  return <View className={base}>{children}</View>;
}
