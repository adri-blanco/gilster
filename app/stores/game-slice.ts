import { StateCreator } from "zustand";

export interface GameSlice {
  difficulty: number;
  usedIds: string[];
  addUsedIds: (id: string) => void;
  clearUsedIds: () => void;
  setDifficulty: (difficulty: number) => void;
}

const createGameSlice: StateCreator<GameSlice> = (set) => ({
  difficulty: 0,
  usedIds: [],
  addUsedIds: (id: string) =>
    set((state) => ({ usedIds: [...new Set([...state.usedIds, id])] })),
  clearUsedIds: () => set(() => ({ usedIds: [] })),
  setDifficulty: (difficulty: number) => set(() => ({ difficulty })),
});

export default createGameSlice;
