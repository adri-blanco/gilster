import { and, count, eq, inArray, max, min, notInArray } from "drizzle-orm";
import { db } from "../db";
import { songs, Song } from "../db/schema";

export async function getSong(): Promise<Song | null> {
  const res = await db.select().from(songs).limit(1);

  return res[0];
}

// Years that still have a song to play.
export async function getYears(
  usedIds: string[],
  selectedGames: string[]
): Promise<number[]> {
  const res = await db
    .selectDistinct({ year: songs.release })
    .from(songs)
    .where(
      and(
        notInArray(songs.spotify_uri, usedIds),
        inArray(songs.game, selectedGames)
      )
    );

  return res.map((item) => item.year);
}

export async function getSongs(
  year: number,
  usedIds: string[],
  selectedGames: string[]
): Promise<Song[]> {
  const res = await db
    .select()
    .from(songs)
    .where(
      and(
        eq(songs.release, year),
        notInArray(songs.spotify_uri, usedIds),
        inArray(songs.game, selectedGames)
      )
    )
    .orderBy(songs.title);

  return res;
}

export async function getPlaylistCounts(): Promise<Record<string, number>> {
  const res = await db
    .select({ game: songs.game, count: count() })
    .from(songs)
    .groupBy(songs.game);

  return Object.fromEntries(res.map((r) => [r.game, r.count]));
}

export async function getSongsByGame(game: string): Promise<Song[]> {
  return db.select().from(songs).where(eq(songs.game, game)).orderBy(songs.title);
}
