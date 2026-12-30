import { useEffect, useRef, useState } from "react";
import { AppState, Image, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { pause, play, getDevice } from "../services/spotify-services";
import DeviceConnection from "../components/DeviceConnection";
import { Song } from "../db/schema";
import useAppStore from "../stores/app-store";
import { getNextSong } from "../business/game-business";
import Button from "../components/Button";
import PlaybackControl from "../components/PlaybackControl";
import SongCard from "../components/SongCard";
import SpotifySheet from "../components/SpotifySheet";

// "See answer" and "Next song" share one spot, so a double tap must not press both.
const DOUBLE_TAP_MS = 500;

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
  // The playback in progress; null once it's stopped.
  const playback = useRef<object | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastPress = useRef(0);

  const loadSong = async () => {
    const song = await getNextSong();
    setCurrentSong(song);
    // Ready before the answer is shown. If it fails, the card loads it.
    Image.prefetch(song.cover).catch(() => {});
  };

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

    loadSong().catch(console.error);

    return () => {
      if (playback.current) stopSong();
    };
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

  const pauseSpotify = () =>
    pause().catch((error) => console.error("Error pausing track:", error));

  const stopSong = () => {
    playback.current = null;
    clearTimeout(timer.current);
    setIsPlaying(false);
    pauseSpotify();
  };

  const startSong = async (target: SpotifyApi.UserDevice) => {
    if (!currentSong) return;
    const current = {};
    playback.current = current;
    setIsPlaying(true);
    try {
      await play(currentSong.spotify_uri, target.id || undefined);
      if (playback.current !== current) {
        // Stopped before Spotify started, so that pause came too early.
        if (!playback.current) pauseSpotify();
        return;
      }
      if (appStore.difficulty > 0) {
        timer.current = setTimeout(stopSong, appStore.difficulty * 1000);
      }
    } catch (error) {
      console.error("Error playing track:", error);
      if (playback.current !== current) return;
      playback.current = null;
      setIsPlaying(false);
      // Spotify may have been closed since the last check.
      if (!(await refreshDevice())) setSheetOpen(true);
    }
  };

  const togglePlay = async () => {
    if (isPlaying) {
      stopSong();
      return;
    }
    const target = device ?? (await refreshDevice());
    if (target) {
      startSong(target);
    } else {
      setSheetOpen(true);
    }
  };

  const onMainPress = async () => {
    const now = Date.now();
    if (now - lastPress.current < DOUBLE_TAP_MS) return;
    lastPress.current = now;

    setShowSong(!showSong);
    if (!showSong) return;
    if (isPlaying) stopSong();
    try {
      await loadSong();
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
            <SongCard
              song={currentSong}
              isPlaying={isPlaying}
              togglePlay={togglePlay}
            />
          ) : (
            <PlaybackControl isPlaying={isPlaying} togglePlay={togglePlay} />
          )}
        </View>
        <Button
          title={showSong ? "Next song" : "See answer"}
          onPress={onMainPress}
        />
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
