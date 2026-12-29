import { Linking } from "react-native";

export default function openSpotify() {
  // The scheme fails when the app isn't installed.
  Linking.openURL("spotify:")
    .catch(() => Linking.openURL("https://www.spotify.com/download"))
    .catch((error) => console.error("Error opening Spotify:", error));
}
