import type { GameStore } from "./useGameStore";

export const currentQuestionSelector = (state: GameStore) =>
  state.questions[state.round - 1];
