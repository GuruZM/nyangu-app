import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Logo } from "@/components/Logo";
import { IconButton } from "@/components/ui/IconButton";
import { colors } from "@/theme/tokens";

type AuthHeroProps = {
  onBack?: () => void;
};

const CARD_OVERLAP = 64;

export function AuthHero({ onBack }: AuthHeroProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{ minHeight: 320 + insets.top, paddingTop: insets.top }}
      className="overflow-hidden bg-white"
    >
      <View className="flex-1 px-6 pt-3">
        {onBack ? (
          <IconButton onPress={onBack} variant="ghost" size="md">
            <Ionicons name="chevron-back" size={22} color={colors.bone} />
          </IconButton>
        ) : (
          <View className="h-11 w-11" />
        )}

        <View
          className="flex-1 items-center justify-center"
          style={{ paddingBottom: CARD_OVERLAP }}
        >
          <Logo height={140} />
        </View>
      </View>
    </View>
  );
}
