import { AntDesign } from "@expo/vector-icons";
import { Button } from "@/components/ui/Button";
import { colors } from "@/theme/tokens";

type Props = {
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  label?: string;
};

export function GoogleButton({ onPress, loading, disabled, label = "Continue with Google" }: Props) {
  return (
    <Button
      label={label}
      variant="outline"
      onPress={onPress}
      loading={loading}
      disabled={disabled}
      leading={<AntDesign name="google" size={18} color={colors.bone} />}
    />
  );
}
