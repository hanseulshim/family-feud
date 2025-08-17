import type { GameStore } from "./useGameStore";

export const currentQuestionSelector = (state: GameStore) =>
  state.questions.length > 0 &&
  state.round >= 1 &&
  state.round <= state.questions.length
    ? state.questions[state.round - 1]
    : undefined;

export const revealedRoundPointsSelector = (state: GameStore) => {
  const q = currentQuestionSelector(state);
  if (!q) return 0;
  return q.answers.reduce(
    (sum, a, i) => (state.revealed[i] ? sum + a.points : sum),
    0
  );
};
