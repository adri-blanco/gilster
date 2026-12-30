import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Image, Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import useSpotifyAuth from "../hooks/use-spotify-auth";
import { isLoggedIn } from "../utils/auth-utils";
import useAppStore from "../stores/app-store";
import Button from "../components/Button";
import PressScale from "../components/PressScale";
import Text from "../components/Text";

const Logo = require("../assets/logo.png");

const TIME_LIMITS = [
  { value: 0, label: "No limit" },
  { value: 30, label: "30 s", accessibilityLabel: "30 seconds" },
  { value: 15, label: "15 s", accessibilityLabel: "15 seconds" },
  { value: 5, label: "5 s", accessibilityLabel: "5 seconds" },
];

export default function Home() {
  const router = useRouter();

  const { promptAsync } = useSpotifyAuth();
  const { difficulty, setDifficulty } = useAppStore();
  const loggedIn = isLoggedIn();

  return (
    <SafeAreaView className="flex-1 items-center justify-center gap-24">
      {loggedIn && (
        <Pressable
          className="absolute right-4 top-16"
          onPress={() => router.navigate("settings")}
          accessibilityRole="button"
          accessibilityLabel="Settings"
          hitSlop={12}
        >
          <Ionicons name="settings-outline" size={32} color="white" />
        </Pressable>
      )}
      <Image source={Logo} style={{ width: 300, height: 300 }} />

      {!loggedIn ? (
        <Button title="Login with Spotify" onPress={() => promptAsync()} />
      ) : (
        <View style={{ width: 320 }}>
          <Text style={{ fontSize: 18, opacity: 0.7, textAlign: "center" }}>
            Time per song
          </Text>
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Time per song"
            style={{
              flexDirection: "row",
              marginTop: 8,
              marginBottom: 24,
              padding: 4,
              borderRadius: 16,
              borderCurve: "continuous",
              backgroundColor: "rgba(255,255,255,0.08)",
            }}
          >
            {TIME_LIMITS.map(({ value, label, accessibilityLabel }) => {
              const selected = value === difficulty;
              return (
                <PressScale
                  key={value}
                  onPress={() => setDifficulty(value)}
                  accessibilityRole="radio"
                  accessibilityLabel={accessibilityLabel ?? label}
                  accessibilityState={{ checked: selected }}
                  // "No limit" needs more room than the numbers.
                  className={value === 0 ? "flex-[1.5]" : "flex-1"}
                  style={{
                    minHeight: 48,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 12,
                    borderCurve: "continuous",
                    backgroundColor: selected
                      ? "rgba(255,255,255,0.2)"
                      : "transparent",
                  }}
                >
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={{
                      fontSize: 20,
                      fontFamily: selected ? "Zain_700Bold" : "Zain_400Regular",
                    }}
                  >
                    {label}
                  </Text>
                </PressScale>
              );
            })}
          </View>
          <Button title="Start new game" onPress={() => router.navigate("game")} />
        </View>
      )}
    </SafeAreaView>
  );
}
