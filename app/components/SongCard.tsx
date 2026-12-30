import { Animated, Image, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@react-navigation/native";
import PressScale from "./PressScale";
import Text from "./Text";
import { Song } from "../db/schema";
import { useEffect, useRef } from "react";
import { PLAYLISTS } from "../utils/playlists";

interface SongCardProps {
  song: Song;
  isPlaying: boolean;
  togglePlay: () => void;
}

function SongCard({ song, isPlaying, togglePlay }: SongCardProps) {
  const { colors } = useTheme();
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
      <View style={{ marginTop: 8 }}>
        <Image
          source={{ uri: song.cover }}
          accessibilityLabel={`${song.title} cover`}
          // The card already fades in; Android would fade the cover again.
          fadeDuration={0}
          style={{ width: 300, height: 300, borderRadius: 20 }}
        />
        <View style={{ position: "absolute", right: 12, bottom: 12 }}>
          <PressScale
            onPress={togglePlay}
            accessibilityRole="button"
            accessibilityLabel={isPlaying ? "Pause" : "Play"}
            hitSlop={8}
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={28}
              color={colors.background}
              // The triangle's weight sits to the left of its box.
              style={{ marginLeft: isPlaying ? 0 : 3 }}
            />
          </PressScale>
        </View>
      </View>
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
        <Text style={{ fontSize: 18, opacity: 0.6, marginTop: 4 }}>
          {PLAYLISTS.find((p) => p.value === song.game)?.label ?? song.game}
        </Text>
      </View>
    </Animated.View>
  );
}

export default SongCard;
