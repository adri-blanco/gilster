import { useEffect, useState } from "react";
import { AppState, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { pause, play, getDevice } from "../services/spotify-services";
import DeviceConnection from "../components/DeviceConnection";
import { getYears } from "../services/db-services";
import { Song } from "../db/schema";
import useAppStore from "../stores/app-store";
import { getNextSong } from "../business/game-business";
import Button from "../components/Button";
import PlaybackControl from "../components/PlaybackControl";
import SongCard from "../components/SongCard";
import SpotifySheet from "../components/SpotifySheet";

export default function Game() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showSong, setShowSong] = useState(false);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [device, setDevice] = useState<
    SpotifyApi.UserDevice | null | undefined
  >(undefined);
  const [sheetOpen, setSheetOpen] = useState(false);
  const appStore = useAppStore();
  const insets = useSafeAreaInsets();

  const refreshDevice = async () => {
    try {
      const found = await getDevice();
      setDevice(found);
      return found;
    } catch (error) {
      console.error("Error fetching device:", error);
      setDevice(null);
      return null;
    }
  };

  useEffect(() => {
    refreshDevice();

    getYears(appStore.selectedGames).then((years) => {
      appStore.setYears(years);

      getNextSong().then((initial) => setCurrentSong(initial));
    });
  }, []);

  // Coming back from Spotify is the moment the device usually shows up.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") refreshDevice();
    });
    return () => subscription.remove();
  }, []);

  // Spotify can take a few seconds to list the device, so keep looking.
  useEffect(() => {
    if (!sheetOpen || device) return;
    const interval = setInterval(refreshDevice, 2000);
    return () => clearInterval(interval);
  }, [sheetOpen, !!device]);

  useEffect(() => {
    if (!sheetOpen || !device) return;
    const timeout = setTimeout(() => {
      setSheetOpen(false);
      startSong(device);
    }, 900);
    return () => clearTimeout(timeout);
  }, [sheetOpen, !!device]);

  const startSong = async (target: SpotifyApi.UserDevice) => {
    if (!currentSong) return;
    setIsPlaying(true);
    try {
      await play(currentSong.spotify_uri, target.id || undefined);
      if (appStore.difficulty > 0) {
        setTimeout(() => {
          pause();
          setIsPlaying(false);
        }, appStore.difficulty * 1000);
      }
    } catch (error) {
      console.error("Error playing track:", error);
      setIsPlaying(false);
      // Spotify may have been closed since the last check.
      if (!(await refreshDevice())) setSheetOpen(true);
    }
  };

  const togglePlay = async () => {
    if (isPlaying) {
      pause();
      setIsPlaying(false);
      return;
    }
    const target = device ?? (await refreshDevice());
    if (target) {
      startSong(target);
    } else {
      setSheetOpen(true);
    }
  };

  const onNextSong = async () => {
    try {
      if (isPlaying) {
        await pause();
        setIsPlaying(false);
      }
      setShowSong(false);
      const nextSong = await getNextSong();
      setCurrentSong(nextSong);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <View
      className="flex-1 px-8"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <View className="flex-1 mb-12">
        <View className="flex-1 items-center justify-center gap-16">
          {showSong && currentSong ? (
            <SongCard song={currentSong} />
          ) : (
            <PlaybackControl isPlaying={isPlaying} togglePlay={togglePlay} />
          )}
        </View>
        {!showSong ? (
          <Button
            title="See answer"
            onPress={() => {
              setShowSong(!showSong);
            }}
          />
        ) : (
          <Button title="Next song" onPress={onNextSong} />
        )}
      </View>
      <DeviceConnection device={device} />
      <SpotifySheet
        visible={sheetOpen}
        linked={!!device}
        onClose={() => setSheetOpen(false)}
      />
    </View>
  );
}
