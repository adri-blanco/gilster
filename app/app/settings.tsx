import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollView, View } from "react-native";
import { useTheme } from "@react-navigation/native";
import PressScale from "../components/PressScale";
import Text from "../components/Text";
import useAppStore from "../stores/app-store";
import { PLAYLISTS } from "../utils/playlists";
import { getPlaylistCounts } from "../services/db-services";

const LOCKED_HINT = "Keep at least one playlist";

// Zain sits high in its line box; these center it with the icons.
const LABEL_OFFSET = 2;
const COUNT_OFFSET = 1;

export default function Settings() {
  const { colors } = useTheme();
  const { selectedGames, toggleGame } = useAppStore();
  const [counts, setCounts] = useState<Record<string, number> | null>(
    null
  );
  const router = useRouter();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    getPlaylistCounts().then(setCounts);
  }, []);

  const total = selectedGames.reduce((sum, g) => sum + (counts?.[g] ?? 0), 0);

  return (
    <ScrollView
      contentContainerStyle={{
        gap: 8,
        paddingTop: 8,
        paddingBottom: insets.bottom + 24,
        paddingHorizontal: 24,
      }}
    >
      <Text style={{ fontSize: 20, opacity: 0.7, marginBottom: 8 }}>
        {counts ? `${total} songs selected` : " "}
      </Text>
      {PLAYLISTS.map(({ value, label }) => {
        const checked = selectedGames.includes(value);
        // The store never allows an empty selection.
        const locked = checked && selectedGames.length === 1;
        return (
          <View key={value} className="flex-row items-center gap-4">
            <PressScale
              onPress={() => toggleGame(value)}
              disabled={locked}
              accessibilityRole="checkbox"
              accessibilityLabel={label}
              accessibilityHint={locked ? LOCKED_HINT : undefined}
              accessibilityState={{ checked, disabled: locked }}
              scaleTo={0.98}
              className="flex-1"
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 16,
                minHeight: 48,
              }}
            >
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 5,
                  borderWidth: checked ? 0 : 2,
                  borderColor: colors.primary,
                  backgroundColor: checked ? colors.primary : "transparent",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: locked ? 0.5 : 1,
                }}
              >
                {checked && (
                  <Ionicons
                    name="checkmark"
                    size={22}
                    color={colors.background}
                  />
                )}
              </View>
              <View style={{ flexShrink: 1, top: LABEL_OFFSET }}>
                <Text style={{ fontSize: 28, lineHeight: 32 }}>{label}</Text>
                {locked && (
                  <Text style={{ fontSize: 18, lineHeight: 22, opacity: 0.7 }}>
                    {LOCKED_HINT}
                  </Text>
                )}
              </View>
            </PressScale>
            <PressScale
              onPress={() =>
                router.navigate({
                  pathname: "playlist",
                  params: { game: value, label },
                })
              }
              accessibilityRole="button"
              accessibilityLabel={`Show songs of ${label}`}
              hitSlop={8}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                minHeight: 48,
              }}
            >
              <Text
                style={{
                  fontSize: 20,
                  opacity: 0.7,
                  minWidth: 36,
                  textAlign: "right",
                  top: COUNT_OFFSET,
                }}
              >
                {counts ? (counts[value] ?? 0) : ""}
              </Text>
              <Ionicons
                name="chevron-forward"
                size={24}
                color={colors.primary}
              />
            </PressScale>
          </View>
        );
      })}
    </ScrollView>
  );
}
