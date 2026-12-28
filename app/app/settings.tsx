import { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Pressable, ScrollView, View } from "react-native";
import { useTheme } from "@react-navigation/native";
import Text from "../components/Text";
import useAppStore from "../stores/app-store";
import { PLAYLISTS } from "../utils/playlists";
import { getPlaylistCounts, getSongsByGame } from "../services/db-services";
import { Song } from "../db/schema";

export default function Settings() {
  const { colors } = useTheme();
  const { selectedGames, toggleGame } = useAppStore();
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [open, setOpen] = useState<string | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);

  useEffect(() => {
    getPlaylistCounts().then(setCounts);
  }, []);

  const toggleSongs = async (game: string) => {
    if (open === game) return setOpen(null);
    setSongs(await getSongsByGame(game));
    setOpen(game);
  };

  const total = selectedGames.reduce((sum, g) => sum + (counts[g] ?? 0), 0);

  return (
    <SafeAreaView className="flex-1">
      <ScrollView
        contentContainerStyle={{
          alignItems: "center",
          gap: 16,
          paddingVertical: 32,
        }}
      >
        <Text style={{ fontSize: 32, textAlign: "center", width: 300 }}>
          Playlists
        </Text>
        <Text style={{ fontSize: 20, opacity: 0.7, width: 300 }}>
          {total} songs selected
        </Text>
        {PLAYLISTS.map(({ value, label }) => {
          const checked = selectedGames.includes(value);
          return (
            <View key={value} style={{ width: 300, gap: 8 }}>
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
                  onPress={() => toggleSongs(value)}
                  accessibilityRole="button"
                  accessibilityLabel={`Show songs of ${label}`}
                  hitSlop={8}
                >
                  <Text style={{ fontSize: 20, color: colors.primary }}>
                    {open === value ? "Hide" : "Songs"}
                  </Text>
                </Pressable>
              </View>
              {open === value &&
                songs.map((s) => (
                  <Text key={s.id} style={{ fontSize: 18, opacity: 0.8 }}>
                    {s.title} — {s.artist}
                  </Text>
                ))}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
