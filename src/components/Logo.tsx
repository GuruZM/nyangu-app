import { Image, View } from "react-native";

type LogoProps = {
  size?: "sm" | "md" | "lg" | "xl";
  height?: number;
};

const heightMap = {
  sm: 56,
  md: 88,
  lg: 160,
  xl: 220,
};

const LOGO_ASPECT = 612 / 408;

export function Logo({ size = "md", height: heightProp }: LogoProps) {
  const height = heightProp ?? heightMap[size];
  const source = require("../../assets/logo.png");
  const width = height * LOGO_ASPECT;

  return (
    <View style={{ height, width }}>
      <Image
        source={source}
        style={{ width: "100%", height: "100%" }}
        resizeMode="contain"
      />
    </View>
  );
}
