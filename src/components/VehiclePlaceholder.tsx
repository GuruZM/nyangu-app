import { View } from "react-native";
import Svg, { Path, Defs, LinearGradient, Stop } from "react-native-svg";

type Props = {
  tone?: "dark" | "red" | "muted";
  height?: number;
};

const toneColors = {
  dark: { from: "#24242E", to: "#14141A", silhouette: "#1B1B24" },
  red: { from: "#6B0716", to: "#0A0A0A", silhouette: "rgba(0,0,0,0.35)" },
  muted: { from: "#1B1B24", to: "#0A0A0A", silhouette: "#14141A" },
};

export function VehiclePlaceholder({ tone = "dark", height = 200 }: Props) {
  const c = toneColors[tone];
  return (
    <View style={{ height }} className="w-full overflow-hidden rounded-2xl">
      <Svg width="100%" height="100%" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="g" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={c.from} />
            <Stop offset="1" stopColor={c.to} />
          </LinearGradient>
        </Defs>
        <Path d="M0 0 H300 V200 H0 Z" fill="url(#g)" />
        <Path
          d="M40 140 L70 110 Q100 95 150 95 Q200 95 230 110 L260 140 L260 155 Q250 168 230 168 L220 168 Q215 178 205 178 Q195 178 190 168 L110 168 Q105 178 95 178 Q85 178 80 168 L70 168 Q50 168 40 155 Z"
          fill={c.silhouette}
        />
        <Path d="M95 168 m-10 0 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0" fill="#0A0A0A" />
        <Path d="M205 168 m-10 0 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0" fill="#0A0A0A" />
      </Svg>
    </View>
  );
}
