import { create } from "zustand";
import createAuthSlice, { AuthSlice } from "./auth-slice";
import createGameSlice, { GameSlice } from "./game-slice";
import createSettingsSlice, { SettingsSlice } from "./settings-slice";

type AppStore = AuthSlice & GameSlice & SettingsSlice;

const useAppStore = create<AppStore>((...a) => ({
  ...createAuthSlice(...a),
  ...createGameSlice(...a),
  ...createSettingsSlice(...a),
}));

export default useAppStore;
