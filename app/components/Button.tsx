import { useTheme } from "@react-navigation/native";
import PressScale from "./PressScale";
import Text from "./Text";

function Button({
  onPress,
  title,
}: {
  className?: string;
  onPress: () => void;
  title: string;
}) {
  const { colors } = useTheme();

  return (
    <PressScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={{
        paddingVertical: 14,
        paddingHorizontal: 24,
        minHeight: 56,
        backgroundColor: colors.primary,
        borderRadius: 16,
        borderCurve: "continuous",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{
          color: "#291554",
          fontFamily: "Zain_700Bold",
          fontSize: 32,
          lineHeight: 36,
        }}
      >
        {title}
      </Text>
    </PressScale>
  );
}

export default Button;
