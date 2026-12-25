# Playlist settings — design

## Intent
Let players choose which playlists (the `game` values in the songs table) the game draws songs from, so groups can skip decks they don't like.

## Goals
- Settings screen reachable from Home, with one checkbox per playlist.
- All playlists selected by default.
- Selection persists across app restarts, local only.
- The game only uses songs from selected playlists.

## Non-goals
- Syncing the selection to any server or account.
- Per-playlist metadata (cover, description), a playlists table, or auto-selecting playlists added in future migrations.

## Constraints
- Playlists are the 5 `game` values: `hitster`, `usa_guilty_pleasures`, `hitster_bingo`, `hitster_temazos`, `hitster_summer_party`. Display names live in a fixed list in code.
- Persistence follows the existing pattern in `stores/auth-slice.ts` (zustand `persist` + AsyncStorage). No new dependencies.

## Approaches
1. **Persist in the zustand store (chosen).** Smallest change, matches existing code.
2. SQLite table of playlists + state: needs a migration, only worthwhile if playlists carried more data.
3. Non-persisted store state: doesn't meet the persistence requirement.

## Design
- New `stores/settings-slice.ts`: `selectedGames: string[]` (default all 5), `setSelectedGames`. Persisted with AsyncStorage under its own key; added to `AppStore` in `stores/app-store.ts`.
- Fixed playlist list (value + label) in a small constants module.
- New route `app/settings.tsx`: a checkbox row per playlist. The last remaining selection cannot be unchecked (at least one playlist always selected).
- `app/index.tsx`: add a "Settings" button next to "Start new game" (logged-in view) that routes to `settings`.
- `services/db-services.ts`: `getYears` and `getSongs` take `selectedGames` and filter with `inArray(songs.game, selectedGames)`. Callers (`app/game.tsx`, `business/game-business.ts`) pass it from the store.

## Left to the builder
- Checkbox styling (match existing `Button`/NativeWind look).
- Whether `getSong` (unused single-song helper) needs the filter.
- Handling of a persisted selection containing unknown values (suggest: intersect with the fixed list on read).
