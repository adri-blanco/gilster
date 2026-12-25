import { SafeAreaView } from "react-native-safe-area-context";
import { Pressable, View } from "react-native";
import { useTheme } from "@react-navigation/native";
import Text from "../components/Text";
import useAppStore from "../stores/app-store";
import { PLAYLISTS } from "../utils/playlists";

export default function Settings() {
  const { colors } = useTheme();
  const { selectedGames, toggleGame } = useAppStore();

  return (
    <SafeAreaView className="flex-1 items-center justify-center gap-4">
      <Text style={{ fontSize: 32, textAlign: "center", width: 300 }}>
        Choose the playlists you want to play with
      </Text>
      {PLAYLISTS.map(({ value, label }) => {
        const checked = selectedGames.includes(value);
        return (
          <Pressable
            key={value}
            onPress={() => toggleGame(value)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked }}
            className="flex-row items-center gap-4"
            style={{ width: 300 }}
          >
            <View
              style={{
                width: 28,
                height: 28,
                borderRadius: 5,
                borderWidth: 2,
                borderColor: colors.primary,
                backgroundColor: checked ? colors.primary : "transparent",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {checked && <Text style={{ fontSize: 20 }}>✓</Text>}
            </View>
            <Text style={{ fontSize: 28 }}>{label}</Text>
          </Pressable>
        );
      })}
    </SafeAreaView>
  );
}
