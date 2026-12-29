import { useRef, useEffect } from "react";
import { Animated, Easing } from "react-native";
import PressScale from "./PressScale";

const PlayIcon = require("../assets/play.png");
const PauseIcon = require("../assets/pause.png");

interface PlaybackControlProps {
  isPlaying: boolean;
  togglePlay: () => void;
}

function PlaybackControl({ isPlaying, togglePlay }: PlaybackControlProps) {
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isPlaying) {
      // Spring home from the live value instead of snapping.
      Animated.spring(float, {
        toValue: 0,
        damping: 20,
        stiffness: 200,
        mass: 1,
        useNativeDriver: true,
      }).start();
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: -6,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(float, {
          toValue: 6,
          duration: 1200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [isPlaying, float]);

  return (
    <PressScale
      onPress={togglePlay}
      scaleTo={0.94}
      accessibilityRole="button"
      accessibilityLabel={isPlaying ? "Pause" : "Play"}
      style={{ padding: 16 }}
    >
      <Animated.Image
        source={isPlaying ? PauseIcon : PlayIcon}
        style={{
          width: 280,
          height: 280,
          transform: [{ translateY: float }],
        }}
      />
    </PressScale>
  );
}

export default PlaybackControl;
