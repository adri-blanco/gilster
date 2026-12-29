import AsyncStorage from "@react-native-async-storage/async-storage";
import { createJSONStorage, persist } from "zustand/middleware";
import { ALL_GAMES } from "../utils/playlists";

export interface SettingsSlice {
  selectedGames: string[];
  toggleGame: (game: string) => void;
}

const createSettingsSlice = persist<SettingsSlice>(
  (set) => ({
    selectedGames: ALL_GAMES,
    toggleGame: (game: string) =>
      set((state) => {
        if (!state.selectedGames.includes(game))
          return { selectedGames: [...state.selectedGames, game] };
        // Never allow an empty selection.
        if (state.selectedGames.length === 1) return state;
        return { selectedGames: state.selectedGames.filter((g) => g !== game) };
      }),
  }),
  {
    name: "settings-storage",
    storage: createJSONStorage(() => AsyncStorage),
    partialize: (s) => ({ selectedGames: s.selectedGames }) as SettingsSlice,
    merge: (persisted, current) => {
      const stored = (persisted as Partial<SettingsSlice> | undefined)
        ?.selectedGames;
      const valid = Array.isArray(stored)
        ? stored.filter((g) => ALL_GAMES.includes(g))
        : [];
      return {
        ...current,
        selectedGames: valid.length ? valid : ALL_GAMES,
      };
    },
  }
);

export default createSettingsSlice;
