import { create } from "zustand";
import type {
  GameState,
  Question,
  FastMoneyResponse,
  FastMoneyTimer,
} from "./types";
import { debouncePersist } from "@/lib/persistence";

export interface GameStore extends Omit<GameState, "currentQuestion"> {
  reset: () => void;
  isQuestionVisible: boolean;
  setQuestionVisible: (visible: boolean) => void;
  gameFinished: boolean;
  finishGame: () => void;
  gameCode: string | null;
  setGameCode: (code: string | null) => void;
  lastSavedAt?: number | null;
  viewerCount?: number; // presence count (including admin)
}

const initialRoundState = {
  revealed: [] as boolean[],
  strikes: 0,
  roundAwarded: false,
};

const normalize = (s: string) => s.trim().toLowerCase();

const defaultFmTimer: FastMoneyTimer = {
  limitMs: 20000,
  running: false,
  startedAt: undefined,
  pausedElapsedMs: 0,
};

export const useGameStore = create<GameStore>((set, get) => ({
  team1: "",
  team2: "",
  score1: 0,
  score2: 0,
  round: 1,
  questions: [],
  fastQuestions: [],
  isFastMoney: false,
  currentTeam: "team1",
  isQuestionVisible: false,
  gameFinished: false,
  pointMultiplier: 1,
  gameCode: null,
  lastSavedAt: null,
  viewerCount: 1,
  fmPlayer: 1,
  fmResponses: [],
  fmTimer: defaultFmTimer,
  // Keep legacy mode for compatibility, default to "answers"
  fmViewerMode: "answers",
  // New visibility flags (default visible)
  fmAnswersVisible: true,
  fmTimerVisible: true,
  // New: FM answer visibility per row
  fmAnswerVisible: [],
  fmAwarded: [],
  fmAwardedIdx: [],
  setFmViewerMode: (mode) => set({ fmViewerMode: mode }),
  setFmAnswersVisible: (visible: boolean) => {
    set({ fmAnswersVisible: !!visible });
    debouncePersist();
  },
  setFmTimerVisible: (visible: boolean) => {
    set({ fmTimerVisible: !!visible });
    debouncePersist();
  },
  setFmPlayer: (p: 1 | 2) => set({ fmPlayer: p }),
  toggleFmAnswerVisibleAt: (index: number, player: 1 | 2) => {
    set((s) => {
      const total = s.fastQuestions?.length || 0;
      if (!s.isFastMoney || total === 0) return {} as Partial<GameStore>;
      const idx = Math.max(0, Math.min(total - 1, index));
      const vis = (s.fmAnswerVisible || []).slice();
      while (vis.length < total) vis.push({});
      const row = { ...(vis[idx] || {}) } as { p1?: boolean; p2?: boolean };
      const key = player === 1 ? "p1" : "p2";
      row[key] = !(row[key] ?? false);
      vis[idx] = row;
      return { fmAnswerVisible: vis } as Partial<GameStore>;
    });
    debouncePersist();
  },
  revealAndAwardFmAt: (
    index: number,
    player: 1 | 2,
    answerIndex: number,
    points: number
  ) => {
    set((s) => {
      const total = s.fastQuestions?.length || 0;
      if (!s.isFastMoney || total === 0) return {} as Partial<GameStore>;
      const idx = Math.max(0, Math.min(total - 1, index));
      const vis = (s.fmAnswerVisible || []).slice();
      while (vis.length < total) vis.push({});
      const row = { ...(vis[idx] || {}) } as { p1?: boolean; p2?: boolean };
      const key = player === 1 ? "p1" : "p2";
      row[key] = true; // reveal selected player
      vis[idx] = row;

      const awarded = (s.fmAwarded || []).slice();
      while (awarded.length < total) awarded.push({});
      const awRow = { ...(awarded[idx] || {}) } as { p1?: number; p2?: number };
      awRow[key] = points; // update on every selection
      awarded[idx] = awRow;

      const awardedIdx = (s.fmAwardedIdx || []).slice();
      while (awardedIdx.length < total) awardedIdx.push({});
      const awIdxRow = { ...(awardedIdx[idx] || {}) } as {
        p1?: number;
        p2?: number;
      };
      awIdxRow[key] = answerIndex; // update selection index
      awardedIdx[idx] = awIdxRow;

      return {
        fmAnswerVisible: vis,
        fmAwarded: awarded,
        fmAwardedIdx: awardedIdx,
        fmAnswersVisible: true,
      } as Partial<GameStore>;
    });
    debouncePersist();
  },
  setFmResponse: (answer: string) => {
    const s = get();
    const total = s.fastQuestions?.length || 0;
    if (!s.isFastMoney || total === 0) return;
    const idx = Math.max(0, Math.min(total - 1, s.round - 1));
    const arr: FastMoneyResponse[] = (s.fmResponses || []).slice();
    while (arr.length < total) arr.push({});
    const entry = { ...(arr[idx] || {}) } as FastMoneyResponse;
    if (s.fmPlayer === 1) entry.p1 = answer;
    else {
      entry.p2 = answer;
      entry.p2Duplicate =
        !!entry.p1 && normalize(entry.p1) === normalize(answer);
    }
    arr[idx] = entry;
    set({ fmResponses: arr });
    debouncePersist();
  },
  // New bulk setter
  setFmResponseAt: (index: number, player: 1 | 2, answer: string) => {
    const s = get();
    const total = s.fastQuestions?.length || 0;
    if (!s.isFastMoney || total === 0) return;
    const idx = Math.max(0, Math.min(total - 1, index));
    const arr: FastMoneyResponse[] = (s.fmResponses || []).slice();
    while (arr.length < total) arr.push({});
    const entry = { ...(arr[idx] || {}) } as FastMoneyResponse;
    if (player === 1) entry.p1 = answer;
    else {
      entry.p2 = answer;
      entry.p2Duplicate =
        !!entry.p1 && normalize(entry.p1) === normalize(answer);
    }
    arr[idx] = entry;
    set({ fmResponses: arr });
    debouncePersist();
  },
  // New: directly set award points (e.g., 0) for a player and reveal that answer
  setFmAwardPointsAt: (index: number, player: 1 | 2, points: number) => {
    set((s) => {
      const total = s.fastQuestions?.length || 0;
      if (!s.isFastMoney || total === 0) return {} as Partial<GameStore>;
      const idx = Math.max(0, Math.min(total - 1, index));
      const key = player === 1 ? "p1" : "p2";

      const vis = (s.fmAnswerVisible || []).slice();
      while (vis.length < total) vis.push({});
      const row = { ...(vis[idx] || {}) } as { p1?: boolean; p2?: boolean };
      row[key] = true;
      vis[idx] = row;

      const awarded = (s.fmAwarded || []).slice();
      while (awarded.length < total) awarded.push({});
      const awRow = { ...(awarded[idx] || {}) } as { p1?: number; p2?: number };
      awRow[key] = Math.max(0, Math.floor(Number(points) || 0));
      awarded[idx] = awRow;

      const awardedIdx = (s.fmAwardedIdx || []).slice();
      while (awardedIdx.length < total) awardedIdx.push({});
      const awIdxRow = { ...(awardedIdx[idx] || {}) } as {
        p1?: number;
        p2?: number;
      };
      delete awIdxRow[key];
      awardedIdx[idx] = awIdxRow;

      return {
        fmAnswerVisible: vis,
        fmAwarded: awarded,
        fmAwardedIdx: awardedIdx,
        fmAnswersVisible: true,
      } as Partial<GameStore>;
    });
    debouncePersist();
  },
  // New: clear any award for a player at a given index (does not change visibility)
  clearFmAwardAt: (index: number, player: 1 | 2) => {
    set((s) => {
      const total = s.fastQuestions?.length || 0;
      if (!s.isFastMoney || total === 0) return {} as Partial<GameStore>;
      const idx = Math.max(0, Math.min(total - 1, index));
      const key = player === 1 ? "p1" : "p2";

      const awarded = (s.fmAwarded || []).slice();
      while (awarded.length < total) awarded.push({});
      const awRow = { ...(awarded[idx] || {}) } as { p1?: number; p2?: number };
      delete awRow[key];
      awarded[idx] = awRow;

      const awardedIdx = (s.fmAwardedIdx || []).slice();
      while (awardedIdx.length < total) awardedIdx.push({});
      const awIdxRow = { ...(awardedIdx[idx] || {}) } as {
        p1?: number;
        p2?: number;
      };
      delete awIdxRow[key];
      awardedIdx[idx] = awIdxRow;

      return {
        fmAwarded: awarded,
        fmAwardedIdx: awardedIdx,
      } as Partial<GameStore>;
    });
    debouncePersist();
  },
  startFmTimer: (limitMs?: number) => {
    set((s) => {
      const next: FastMoneyTimer = {
        limitMs: limitMs ?? s.fmTimer?.limitMs ?? 20000,
        running: true,
        startedAt: Date.now(),
        pausedElapsedMs: s.fmTimer?.pausedElapsedMs ?? 0,
      };
      return { fmTimer: next } as Partial<GameStore>;
    });
  },
  stopFmTimer: () => {
    set((s) => {
      const t = s.fmTimer || defaultFmTimer;
      const now = Date.now();
      const elapsed = t.running && t.startedAt ? now - t.startedAt : 0;
      const next: FastMoneyTimer = {
        ...t,
        running: false,
        startedAt: undefined,
        pausedElapsedMs: (t.pausedElapsedMs || 0) + elapsed,
      };
      return { fmTimer: next } as Partial<GameStore>;
    });
  },
  resetFmTimer: (limitMs: number) =>
    set({ fmTimer: { ...defaultFmTimer, limitMs } }),
  addFmSeconds: (deltaSeconds: number) => {
    set((s) => {
      const t = s.fmTimer || defaultFmTimer;
      if (!t) return {} as Partial<GameStore>;
      const now = Date.now();
      const liveElapsed = t.running && t.startedAt ? now - t.startedAt : 0;
      const elapsed = (t.pausedElapsedMs || 0) + liveElapsed;
      const deltaMs = Math.round(deltaSeconds * 1000);
      const limitMs = Math.max(0, (t.limitMs || 0) + deltaMs);
      const next: FastMoneyTimer = {
        limitMs,
        running: t.running,
        startedAt: t.running ? now : undefined,
        pausedElapsedMs: t.running ? elapsed : t.pausedElapsedMs || 0,
      };
      return { fmTimer: next } as Partial<GameStore>;
    });
  },
  setFmRemainingSeconds: (seconds: number) => {
    set((s) => {
      const secs = Math.max(0, Math.floor(Number(seconds) || 0));
      const t = s.fmTimer || defaultFmTimer;
      const now = Date.now();
      const liveElapsed = t.running && t.startedAt ? now - t.startedAt : 0;
      const baseElapsed = t.pausedElapsedMs || 0;
      const elapsed = baseElapsed + liveElapsed;
      const remainingMs = secs * 1000;
      const nextLimit = Math.max(0, elapsed + remainingMs);
      const next: FastMoneyTimer = {
        limitMs: nextLimit,
        running: t.running,
        startedAt: t.running ? now : undefined,
        pausedElapsedMs: t.running ? elapsed : baseElapsed,
      };
      return { fmTimer: next } as Partial<GameStore>;
    });
  },
  setGameCode: (code: string | null) => set({ gameCode: code }),
  setPointMultiplier: (m: number) => set({ pointMultiplier: m }),
  ...initialRoundState,
  setTeam1: (name: string) => set({ team1: name }),
  setTeam2: (name: string) => set({ team2: name }),
  setQuestions: (questions: Question[]) => set({ questions }),
  setFastQuestions: (questions: Question[]) =>
    set({ fastQuestions: questions }),
  setCurrentTeam: (team: "team1" | "team2") => set({ currentTeam: team }),
  setQuestionVisible: (visible: boolean) => set({ isQuestionVisible: visible }),
  updateScore: (team: "team1" | "team2", points: number) => {
    if (get().gameFinished) return;
    if (team === "team1") set((s) => ({ score1: s.score1 + points }));
    else set((s) => ({ score2: s.score2 + points }));
    debouncePersist();
  },
  setScore: (team: "team1" | "team2", value: number) => {
    if (Number.isNaN(value) || value < 0) return;
    if (team === "team1") set({ score1: Math.floor(value) });
    else set({ score2: Math.floor(value) });
    debouncePersist();
  },
  toggleReveal: (index: number) => {
    if (get().gameFinished) return;
    const list = get().isFastMoney ? get().fastQuestions! : get().questions;
    const q = list[get().round - 1];
    if (!q) return;
    set((s) => {
      const next = s.revealed.slice();
      if (!next.length) {
        next.push(...Array(q.answers.length).fill(false));
      }
      next[index] = !next[index];
      const updated = { revealed: next } as Partial<GameStore>;
      return updated;
    });
    debouncePersist();
  },
  addStrike: () =>
    set((s) => {
      if (get().gameFinished) return {} as Partial<GameStore>;
      const next = {
        strikes: Math.min(3, s.strikes + 1),
      } as Partial<GameStore>;
      debouncePersist();
      return next;
    }),
  removeStrike: () =>
    set((s) => {
      if (get().gameFinished) return {} as Partial<GameStore>;
      const next = {
        strikes: Math.max(0, s.strikes - 1),
      } as Partial<GameStore>;
      debouncePersist();
      return next;
    }),
  clearStrikes: () => {
    if (!get().gameFinished) {
      set({ strikes: 0 });
      debouncePersist();
    }
  },
  awardRound: (team: "team1" | "team2") => {
    if (get().gameFinished) return;
    const { revealed, roundAwarded, pointMultiplier } = get();
    const list = get().isFastMoney ? get().fastQuestions! : get().questions;
    if (roundAwarded) return;
    const q = list[get().round - 1];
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
    const s = get();
    if (s.gameFinished) return;
    const list = s.isFastMoney ? s.fastQuestions! : s.questions;
    const nextRound = Math.min(list.length, s.round + 1);
    set({ round: nextRound, ...initialRoundState });
  },
  prevRound: () => {
    const s = get();
    if (s.gameFinished) return;
    const prev = Math.max(1, s.round - 1);
    set({ round: prev, ...initialRoundState });
  },
  setRound: (round: number) => {
    const s = get();
    if (s.gameFinished) return;
    const max =
      (s.isFastMoney ? s.fastQuestions?.length : s.questions.length) || 1;
    const clamped = Math.max(1, Math.min(max, Math.floor(Number(round) || 1)));
    set({ round: clamped, ...initialRoundState });
  },
  finishGame: () => set({ gameFinished: true }),
  reset: () =>
    set({
      team1: "",
      team2: "",
      score1: 0,
      score2: 0,
      round: 1,
      questions: [],
      fastQuestions: [],
      isFastMoney: false,
      currentTeam: "team1",
      isQuestionVisible: false,
      gameFinished: false,
      pointMultiplier: 1,
      lastSavedAt: null,
      viewerCount: 1,
      fmPlayer: 1,
      fmResponses: [],
      fmTimer: defaultFmTimer,
      fmViewerMode: "answers",
      fmAnswersVisible: true,
      fmTimerVisible: true,
      fmAnswerVisible: [],
      fmAwarded: [],
      fmAwardedIdx: [],
      ...initialRoundState,
    }),
}));
