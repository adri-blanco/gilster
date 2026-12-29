import { Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTheme } from "@react-navigation/native";
import openSpotify from "../utils/open-spotify";
import Text from "./Text";

interface DeviceConnectionProps {
  // undefined until the first check finishes
  device: SpotifyApi.UserDevice | null | undefined;
}

export default function DeviceConnection({ device }: DeviceConnectionProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      className="flex-row self-center items-center gap-2"
      style={{ minHeight: 44 }}
      disabled={device !== null}
      onPress={openSpotify}
      accessibilityRole={device === null ? "button" : "text"}
    >
      <MaterialCommunityIcons
        name="spotify"
        size={22}
        color={device ? "#1ED760" : colors.primary}
      />
      <Text style={{ fontSize: 18 }}>
        {device
          ? `Playing on ${device.name}`
          : device === null
            ? "Spotify is closed. Tap to open"
            : "Looking for Spotify…"}
      </Text>
    </Pressable>
  );
}
