import { useEffect, useState } from "react";
import { FlatList, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Text from "../components/Text";
import { getSongsByGame } from "../services/db-services";
import { Song } from "../db/schema";

export default function Playlist() {
  const { game, label } = useLocalSearchParams<{ game: string; label: string }>();
  const [songs, setSongs] = useState<Song[]>([]);

  useEffect(() => {
    getSongsByGame(game).then(setSongs);
  }, [game]);

  return (
    <SafeAreaView className="flex-1 px-6" edges={["bottom"]}>
      <FlatList
        data={songs}
        keyExtractor={(s) => String(s.id)}
        ListHeaderComponent={
          <Text style={{ fontSize: 32, marginBottom: 16 }}>
            {label} ({songs.length})
          </Text>
        }
        renderItem={({ item }) => (
          <View style={{ paddingVertical: 8 }}>
            <Text style={{ fontSize: 26, fontFamily: "Zain_700Bold" }}>
              {item.title}
            </Text>
            <Text style={{ fontSize: 18, opacity: 0.6 }}>{item.artist}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
