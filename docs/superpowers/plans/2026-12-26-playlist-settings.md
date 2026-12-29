# Playlist Settings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let players choose which playlists (`songs.game` values) the game draws from, persisted locally, all selected by default.

**Architecture:** A new persisted zustand slice holds `selectedGames`. A new `settings` route edits it. `getYears`/`getSongs` filter by it, and `app/game.tsx` passes it in.

**Tech Stack:** Expo Router, zustand (`persist` + AsyncStorage), drizzle-orm (expo-sqlite), NativeWind.

**Spec:** `docs/superpowers/specs/2026-12-26-playlist-settings-design.md`

## Global Constraints

- Playlists are exactly: `hitster`, `usa_guilty_pleasures`, `hitster_bingo`, `hitster_temazos`, `hitster_summer_party`.
- Selection is local only (AsyncStorage); no new dependencies.
- At least one playlist is always selected; default is all 5.
- Follow the persist pattern of `app/../stores/auth-slice.ts`.
- The app has no test runner and none is added (YAGNI). Verification is `npx tsc --noEmit` (run in `app/`) plus the manual checks listed per task.

## Review Focus

- Fresh install (nothing stored): all 5 selected.
- Stored selection contains an unknown value (e.g. a removed playlist): ignored, not crashing, not producing an empty pool.
- Stored selection ends up empty after filtering unknown values: fall back to all 5.
- Unchecking the last selected playlist: no-op.
- The new persist must not dump other slice state (auth tokens, `years`, `usedIds`) into its own storage key: use `partialize`.

---

### Task 1: Playlists constant and settings slice

**Files:**
- Create: `app/utils/playlists.ts`
- Create: `app/stores/settings-slice.ts`
- Modify: `app/stores/app-store.ts`

**Interfaces:**
- Produces: `PLAYLISTS: { value: string; label: string }[]` and `ALL_GAMES: string[]` (values of `PLAYLISTS`) in `utils/playlists.ts`.
- Produces: `SettingsSlice { selectedGames: string[]; toggleGame: (game: string) => void }` and default export `createSettingsSlice` in `stores/settings-slice.ts`; `AppStore` includes `SettingsSlice`.

- [ ] **Step 1: Create `PLAYLISTS` and `ALL_GAMES`** in `utils/playlists.ts` with the 5 values from Global Constraints and readable labels (e.g. "Hitster", "USA Guilty Pleasures", "Hitster Bingo", "Hitster Temazos", "Hitster Summer Party").
- [ ] **Step 2: Create `createSettingsSlice`** in `stores/settings-slice.ts`, wrapped in `persist<SettingsSlice>` with name `"settings-storage"`, `createJSONStorage(() => AsyncStorage)` and `partialize: (s) => ({ selectedGames: s.selectedGames })`. Default `selectedGames: ALL_GAMES`. `toggleGame(game)` adds the game if absent, removes it if present, and does nothing if removal would leave the list empty.
- [ ] **Step 3: Sanitize on rehydrate.** Use `merge` (or `onRehydrateStorage`) so the stored `selectedGames` is intersected with `ALL_GAMES`; if the result is empty, use `ALL_GAMES`.
- [ ] **Step 4: Compose in `app-store.ts`:** add `SettingsSlice` to `AppStore` and spread `...createSettingsSlice(...a)`.
- [ ] **Step 5: Verify:** `cd app && npx tsc --noEmit` reports no errors.
- [ ] **Step 6: Commit:** `git add app/utils/playlists.ts app/stores/settings-slice.ts app/stores/app-store.ts && git commit -m "feat: add persisted playlist selection slice"`

### Task 2: Filter game queries by selection

**Files:**
- Modify: `app/services/db-services.ts`
- Modify: `app/app/game.tsx`
- Modify: `app/business/game-business.ts`

**Interfaces:**
- Consumes: `selectedGames` from `useAppStore` (Task 1).
- Produces: `getYears(selectedGames: string[]): Promise<Years>` and `getSongs(year: number, usedIds: string[], selectedGames: string[]): Promise<Song[]>`; both add `inArray(songs.game, selectedGames)` to the query.

- [ ] **Step 1: Update `getYears` and `getSongs`** with the new parameter and the `inArray` condition (`getYears` needs a `.where`; in `getSongs` add it to the existing `and(...)`). Leave `getSong` untouched (unused).
- [ ] **Step 2: Update callers:** `game.tsx` passes `appStore.selectedGames` to `getYears`; `getNextSong` in `game-business.ts` reads `selectedGames` from `useAppStore.getState()` and passes it to `getSongs`.
- [ ] **Step 3: Verify:** `cd app && npx tsc --noEmit` reports no errors.
- [ ] **Step 4: Commit:** `git add app/services/db-services.ts app/app/game.tsx app/business/game-business.ts && git commit -m "feat: filter game songs by selected playlists"`

### Task 3: Settings screen and Home entry

**Files:**
- Create: `app/app/settings.tsx`
- Modify: `app/app/index.tsx`

**Interfaces:**
- Consumes: `PLAYLISTS` (Task 1), `selectedGames` and `toggleGame` from `useAppStore` (Task 1).

- [ ] **Step 1: Create `settings.tsx`:** default-exported screen with one pressable row per `PLAYLISTS` entry showing its label and a checked/unchecked indicator driven by `selectedGames`; pressing calls `toggleGame(value)`. Use the project's `Text` component, theme colors (`useTheme`) and NativeWind classes like `Home`.
- [ ] **Step 2: Add the "Settings" button** to the logged-in view of `index.tsx`, below "Start new game", using the existing `Button` and `router.push("settings")`.
- [ ] **Step 3: Verify types:** `cd app && npx tsc --noEmit` reports no errors.
- [ ] **Step 4: Manual verification** (`npm start`, device or simulator):
  - Settings shows 5 checked rows on a fresh install.
  - Unchecking 4 works; the 5th stays checked when pressed.
  - Kill and reopen the app: the selection is kept.
  - Start a game with a single playlist selected: every song comes from that playlist (check a known title from its migration).
- [ ] **Step 5: Commit:** `git add app/app/settings.tsx app/app/index.tsx && git commit -m "feat: add playlist settings screen"`
