import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { GameState } from "../context/types";

export interface GameStore extends Omit<GameState, "currentQuestion"> {
  reset: () => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      team1: "",
      team2: "",
      score1: 0,
      score2: 0,
      round: 1,
      questions: [],
      currentTeam: "team1",
      setTeam1: (name) => set({ team1: name }),
      setTeam2: (name) => set({ team2: name }),
      setQuestions: (questions) => set({ questions }),
      setCurrentTeam: (team) => set({ currentTeam: team }),
      updateScore: (team, points) => {
        if (team === "team1") {
          set((state) => ({ score1: state.score1 + points }));
        } else {
          set((state) => ({ score2: state.score2 + points }));
        }
      },
      nextRound: () => set((state) => ({ round: state.round + 1 })),
      reset: () =>
        set({
          team1: "",
          team2: "",
          score1: 0,
          score2: 0,
          round: 1,
          questions: [],
          currentTeam: "team1",
        }),
    }),
    {
      name: "family-feud-game-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
