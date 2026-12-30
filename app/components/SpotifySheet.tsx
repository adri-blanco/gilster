import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import openSpotify from "../utils/open-spotify";
import Button from "./Button";
import Text from "./Text";

// Taller than the sheet, so it ends fully off screen.
const TRAVEL = 480;

interface SpotifySheetProps {
  visible: boolean;
  linked: boolean;
  onClose: () => void;
}

export default function SpotifySheet({
  visible,
  linked,
  onClose,
}: SpotifySheetProps) {
  const insets = useSafeAreaInsets();
  const enter = useRef(new Animated.Value(0)).current;
  const [opened, setOpened] = useState(false);
  // Stays true while the sheet slides out.
  const [mounted, setMounted] = useState(false);
  // Android first lays the modal out with no size; that frame must not be seen.
  const [ready, setReady] = useState(false);
  const { fontScale } = useWindowDimensions();

  useEffect(() => {
    if (!visible) return;
    setOpened(false);
    setMounted(true);
  }, [visible]);

  useEffect(() => {
    if (!mounted || !ready) return;
    // Re-targets from the live value, so it can turn back halfway.
    Animated.spring(enter, {
      toValue: visible ? 1 : 0,
      damping: 32,
      stiffness: 260,
      mass: 1,
      // On the way out, don't block the screen for a tail nobody sees.
      ...(!visible && { restDisplacementThreshold: 0.01, restSpeedThreshold: 1 }),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished || visible) return;
      setMounted(false);
      setReady(false);
    });
  }, [visible, mounted, ready, enter]);

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View
        className="flex-1 justify-end"
        style={{ opacity: ready ? 1 : 0 }}
        onLayout={(e) => {
          if (e.nativeEvent.layout.height > 0) setReady(true);
        }}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: "rgba(0,0,0,0.45)", opacity: enter },
          ]}
        >
          <Pressable
            className="flex-1"
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close"
          />
        </Animated.View>
        <Animated.View
          style={{
            backgroundColor: "#3B2370",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            borderCurve: "continuous",
            padding: 28,
            paddingBottom: insets.bottom + 28,
            gap: 20,
            transform: [
              {
                translateY: enter.interpolate({
                  inputRange: [0, 1],
                  outputRange: [TRAVEL * Math.max(1, fontScale), 0],
                  extrapolate: "clamp",
                }),
              },
            ],
          }}
        >
          <MaterialCommunityIcons
            name="spotify"
            size={64}
            color="#1ED760"
            style={{ alignSelf: "center" }}
          />
          <Text
            accessibilityLiveRegion="polite"
            style={{
              fontFamily: "Zain_700Bold",
              fontSize: 34,
              lineHeight: 38,
              textAlign: "center",
            }}
          >
            {linked
              ? "Found it. Here comes the song"
              : "Open Spotify to hear this song"}
          </Text>
          {!linked && (
            <>
              <Text
                style={{
                  fontSize: 21,
                  lineHeight: 27,
                  textAlign: "center",
                  opacity: 0.8,
                }}
              >
                Play anything there for a second, then come back. The song will
                start by itself.
              </Text>
              <Button
                title="Open Spotify"
                onPress={() => {
                  setOpened(true);
                  openSpotify();
                }}
              />
              {opened && (
                <View className="flex-row justify-center items-center gap-2">
                  <ActivityIndicator color="white" />
                  <Text style={{ fontSize: 18 }}>Looking for Spotify…</Text>
                </View>
              )}
            </>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}
