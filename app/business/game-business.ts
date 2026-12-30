import { Song } from "../db/schema";
import { getSongs, getYears } from "../services/db-services";
import useAppStore from "../stores/app-store";
import getRandomInt from "../utils/random";

export async function getNextSong(): Promise<Song> {
  const { selectedGames, addUsedIds, clearUsedIds } = useAppStore.getState();

  let years = await getYears(useAppStore.getState().usedIds, selectedGames);
  if (years.length === 0) {
    // Every song has been played: start over instead of getting stuck.
    clearUsedIds();
    years = await getYears([], selectedGames);
  }

  const songs = await getSongs(
    years[getRandomInt(0, years.length - 1)],
    useAppStore.getState().usedIds,
    selectedGames
  );
  const song = songs[getRandomInt(0, songs.length - 1)];
  addUsedIds(song.spotify_uri);

  return song;
}
