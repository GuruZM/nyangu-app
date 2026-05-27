import { Pressable, View } from "react-native";
import type { ReactNode } from "react";

type IconButtonProps = {
  onPress?: () => void;
  children: ReactNode;
  variant?: "surface" | "ghost";
  size?: "sm" | "md" | "lg";
  dot?: boolean;
};

const sizeMap = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-12 w-12",
};

export function IconButton({ onPress, children, variant = "surface", size = "md", dot }: IconButtonProps) {
  const bg = variant === "surface" ? "bg-surface-2 active:bg-surface-3" : "bg-transparent active:bg-surface-2";
  return (
    <Pressable onPress={onPress} className={`${sizeMap[size]} ${bg} items-center justify-center rounded-2xl`}>
      {children}
      {dot ? <View className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-red" /> : null}
    </Pressable>
  );
}
