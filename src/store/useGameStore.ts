import { create } from "zustand";
import type { GameState, Question } from "./types";

export interface GameStore extends Omit<GameState, "currentQuestion"> {
  reset: () => void;
  isQuestionVisible: boolean;
  setQuestionVisible: (visible: boolean) => void;
  gameFinished: boolean;
  finishGame: () => void;
}

const initialRoundState = {
  revealed: [] as boolean[],
  strikes: 0,
  roundAwarded: false,
};

export const useGameStore = create<GameStore>((set, get) => ({
  team1: "",
  team2: "",
  score1: 0,
  score2: 0,
  round: 1,
  questions: [],
  currentTeam: "team1",
  isQuestionVisible: false,
  gameFinished: false,
  pointMultiplier: 1,
  setPointMultiplier: (m: number) => set({ pointMultiplier: m }),
  ...initialRoundState,
  setTeam1: (name: string) => set({ team1: name }),
  setTeam2: (name: string) => set({ team2: name }),
  setQuestions: (questions: Question[]) => set({ questions }),
  setCurrentTeam: (team: "team1" | "team2") => set({ currentTeam: team }),
  setQuestionVisible: (visible: boolean) => set({ isQuestionVisible: visible }),
  updateScore: (team: "team1" | "team2", points: number) => {
    if (get().gameFinished) return;
    if (team === "team1") set((s) => ({ score1: s.score1 + points }));
    else set((s) => ({ score2: s.score2 + points }));
  },
  // Direct score override (admin manual adjustment)
  setScore: (team: "team1" | "team2", value: number) => {
    if (Number.isNaN(value) || value < 0) return;
    if (team === "team1") set({ score1: Math.floor(value) });
    else set({ score2: Math.floor(value) });
  },
  toggleReveal: (index: number) => {
    if (get().gameFinished) return;
    const q = get().questions[get().round - 1];
    if (!q) return;
    set((s) => {
      const next = s.revealed.slice();
      if (!next.length) {
        next.push(...Array(q.answers.length).fill(false));
      }
      next[index] = !next[index];
      return { revealed: next };
    });
  },
  addStrike: () =>
    set((s) =>
      get().gameFinished ? {} : { strikes: Math.min(3, s.strikes + 1) }
    ),
  removeStrike: () =>
    set((s) =>
      get().gameFinished ? {} : { strikes: Math.max(0, s.strikes - 1) }
    ),
  clearStrikes: () => {
    if (!get().gameFinished) set({ strikes: 0 });
  },
  awardRound: (team: "team1" | "team2") => {
    if (get().gameFinished) return;
    const { revealed, questions, round, roundAwarded, pointMultiplier } = get();
    if (roundAwarded) return;
    const q = questions[round - 1];
    if (!q) return;
    const baseTotal = q.answers.reduce(
      (sum, a, i) => (revealed[i] ? sum + a.points : sum),
      0
    );
    if (baseTotal <= 0) return;
    const total = baseTotal * pointMultiplier;
    if (team === "team1") set((s) => ({ score1: s.score1 + total }));
    else set((s) => ({ score2: s.score2 + total }));
    set({ roundAwarded: true });
  },
  nextRound: () => {
    if (get().gameFinished) return;
    set((s) => ({
      round: s.round + 1,
      ...initialRoundState,
      isQuestionVisible: false,
    }));
  },
  finishGame: () => set({ gameFinished: true, isQuestionVisible: false }),
  reset: () => {
    set({
      team1: "",
      team2: "",
      score1: 0,
      score2: 0,
      round: 1,
      questions: [],
      currentTeam: "team1",
      isQuestionVisible: false,
      gameFinished: false,
      pointMultiplier: 1,
      ...initialRoundState,
    });
  },
}));
