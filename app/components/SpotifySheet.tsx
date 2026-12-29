import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Animated, Modal, Pressable, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import openSpotify from "../utils/open-spotify";
import Button from "./Button";
import Text from "./Text";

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

  useEffect(() => {
    if (!visible) return;
    setOpened(false);
    enter.setValue(0);
    Animated.spring(enter, {
      toValue: 1,
      damping: 26,
      stiffness: 260,
      mass: 1,
      useNativeDriver: true,
    }).start();
  }, [visible, enter]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1"
        style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Close"
      />
      {/* Keeps the scrim behind the rounded corners. */}
      <View style={{ backgroundColor: "rgba(0,0,0,0.45)" }}>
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
                  outputRange: [400, 0],
                  extrapolateRight: "clamp",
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
