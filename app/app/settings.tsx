import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Pressable, ScrollView, View } from "react-native";
import { useTheme } from "@react-navigation/native";
import Text from "../components/Text";
import useAppStore from "../stores/app-store";
import { PLAYLISTS } from "../utils/playlists";
import { getPlaylistCounts } from "../services/db-services";

export default function Settings() {
  const { colors } = useTheme();
  const { selectedGames, toggleGame } = useAppStore();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const router = useRouter();

  useEffect(() => {
    getPlaylistCounts().then(setCounts);
  }, []);

  const total = selectedGames.reduce((sum, g) => sum + (counts[g] ?? 0), 0);

  return (
    <SafeAreaView className="flex-1" edges={["bottom"]}>
      <ScrollView
        contentContainerStyle={{
          gap: 16,
          paddingVertical: 32,
          paddingHorizontal: 24,
        }}
      >
        <View>
          <Text style={{ fontSize: 32 }}>Playlists</Text>
          <Text style={{ fontSize: 20, opacity: 0.7 }}>
            {total} songs selected
          </Text>
        </View>
        {PLAYLISTS.map(({ value, label }) => {
          const checked = selectedGames.includes(value);
          return (
            <View key={value}>
              <View className="flex-row items-center gap-4">
                <Pressable
                  onPress={() => toggleGame(value)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked }}
                  className="flex-row items-center gap-4 flex-1"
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
                  <Text style={{ fontSize: 28, flexShrink: 1 }}>
                    {label} ({counts[value] ?? 0})
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: "playlist",
                      params: { game: value, label },
                    })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`Show songs of ${label}`}
                  hitSlop={8}
                >
                  <Ionicons name="list" size={28} color={colors.primary} />
                </Pressable>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
