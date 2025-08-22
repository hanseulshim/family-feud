import type { GameStore } from "./useGameStore";

export const currentQuestionSelector = (state: GameStore) => {
  const list = state.isFastMoney ? state.fastQuestions || [] : state.questions;
  return list.length > 0 && state.round >= 1 && state.round <= list.length
    ? list[state.round - 1]
    : undefined;
};

export const revealedRoundPointsSelector = (state: GameStore) => {
  const q = currentQuestionSelector(state);
  if (!q) return 0;
  return q.answers.reduce(
    (sum, a, i) => (state.revealed[i] ? sum + a.points : sum),
    0
  );
};

// New: Fast Money total points across all questions and both players
export const fmTotalPointsSelector = (state: GameStore) => {
  const fast = state.fastQuestions || [];
  const responses = state.fmResponses || [];
  const awarded = state.fmAwarded || [];
  const awardedIdx = state.fmAwardedIdx || [];

  const getPts = (i: number, player: 1 | 2) => {
    const aw = (awarded[i] || {}) as { p1?: number; p2?: number };
    const awIdx = (awardedIdx[i] || {}) as { p1?: number; p2?: number };
    const r = (responses[i] || {}) as {
      p1?: string;
      p2?: string;
      p2Duplicate?: boolean;
    };
    const key = player === 1 ? "p1" : "p2";
    const direct = aw[key as "p1" | "p2"];
    if (typeof direct === "number") return direct;
    const idx = awIdx[key as "p1" | "p2"];
    if (idx === undefined) return 0;
    const canonical = fast[i]?.answers?.[idx]?.points;
    if (canonical === undefined) return 0;
    if (player === 2 && r.p2Duplicate) return 0;
    return canonical;
  };

  return fast.reduce(
    (sum, _q, i) => sum + (getPts(i, 1) || 0) + (getPts(i, 2) || 0),
    0
  );
};
