import { Animated, Image, View } from "react-native";
import Text from "./Text";
import { Song } from "../db/schema";
import { useEffect, useRef } from "react";
import { PLAYLISTS } from "../utils/playlists";

function SongCard({ song }: { song: Song }) {
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(enter, {
      toValue: 1,
      damping: 18,
      stiffness: 180,
      mass: 1,
      useNativeDriver: true,
    }).start();
  }, [enter]);

  return (
    <Animated.View
      className="items-center"
      style={{
        opacity: enter,
        transform: [
          { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
        ],
      }}
    >
      <Text
        style={{
          fontFamily: "Zain_700Bold",
          fontSize: 112,
          lineHeight: 112,
          letterSpacing: -2,
        }}
      >
        {song.release}
      </Text>
      <Image
        source={{ uri: song.cover }}
        accessibilityLabel={`${song.title} cover`}
        style={{ width: 300, height: 300, borderRadius: 20, marginTop: 8 }}
      />
      <View className="mt-8 items-center gap-1">
        <Text
          numberOfLines={2}
          style={{
            fontFamily: "Zain_700Bold",
            fontSize: 34,
            lineHeight: 38,
            textAlign: "center",
          }}
        >
          {song.title}
        </Text>
        <Text
          numberOfLines={1}
          style={{ fontSize: 28, opacity: 0.75, textAlign: "center" }}
        >
          {song.artist}
        </Text>
        <Text className="text-sm opacity-50 mt-2">
          {PLAYLISTS.find((p) => p.value === song.game)?.label ?? song.game}
        </Text>
      </View>
    </Animated.View>
  );
}

export default SongCard;
