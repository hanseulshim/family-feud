export type Question = {
  question: string;
  answers: {
    answer: string;
    points: number;
  }[];
};

export type FastMoneyResponse = {
  p1?: string;
  p2?: string;
  p2Duplicate?: boolean;
};

export type FastMoneyTimer = {
  limitMs: number;
  running: boolean;
  startedAt?: number; // epoch ms when started
  pausedElapsedMs: number; // accumulated elapsed when paused
};

export type GameState = {
  team1: string;
  team2: string;
  score1: number;
  score2: number;
  round: number;
  questions: Question[];
  fastQuestions?: Question[]; // separate Fast Money pack
  isFastMoney?: boolean; // whether we're in Fast Money mode
  currentTeam: "team1" | "team2";
  setCurrentTeam: (team: "team1" | "team2") => void;
  setTeam1: (name: string) => void;
  setTeam2: (name: string) => void;
  updateScore: (team: "team1" | "team2", points: number) => void;
  setScore?: (team: "team1" | "team2", value: number) => void; // direct override
  nextRound: () => void;
  prevRound?: () => void; // navigate to previous round
  setRound?: (round: number) => void;
  setQuestions: (questions: Question[]) => void;
  setFastQuestions?: (questions: Question[]) => void;
  currentQuestion: Question | undefined;
  // New round state
  revealed: boolean[]; // which answers revealed for current round
  strikes: number; // 0-3
  roundAwarded: boolean; // whether points already banked
  toggleReveal: (index: number) => void;
  addStrike: () => void;
  removeStrike: () => void;
  awardRound: (team: "team1" | "team2") => void;
  clearStrikes: () => void;
  // Game lifecycle
  gameFinished: boolean;
  finishGame: () => void;
  isQuestionVisible: boolean;
  setQuestionVisible?: (visible: boolean) => void;
  pointMultiplier: number;
  setPointMultiplier: (m: number) => void;
  gameCode?: string | null;
  // Fast Money admin-captured inputs
  fmPlayer?: 1 | 2;
  fmResponses?: FastMoneyResponse[]; // aligned with fastQuestions indexes
  fmTimer?: FastMoneyTimer;
  // Legacy: viewer mode (timer or answers)
  fmViewerMode?: "timer" | "answers";
  setFmViewerMode?: (mode: "timer" | "answers") => void;
  // New: independent visibility flags
  fmAnswersVisible?: boolean; // when false, answers grid and total render as blanks
  fmTimerVisible?: boolean; // when false, timer overlay is hidden
  setFmAnswersVisible?: (visible: boolean) => void;
  setFmTimerVisible?: (visible: boolean) => void;
  setFmPlayer?: (p: 1 | 2) => void;
  setFmResponse?: (answer: string) => void; // saves for current round & player
  setFmResponseAt?: (index: number, player: 1 | 2, answer: string) => void; // New: bulk edit support by index and player
  startFmTimer?: (limitMs?: number) => void;
  stopFmTimer?: () => void;
  resetFmTimer?: (limitMs: number) => void;
  // New: adjust timer by +/- seconds
  addFmSeconds?: (deltaSeconds: number) => void;
  // New: set remaining seconds directly
  setFmRemainingSeconds?: (seconds: number) => void;
  // New: per-question, per-player visibility of FM answers (defaults hidden when undefined)
  fmAnswerVisible?: { p1?: boolean; p2?: boolean }[];
  toggleFmAnswerVisibleAt?: (index: number, player: 1 | 2) => void;
  // New: per-question awarded points for FM (per player)
  fmAwarded?: { p1?: number; p2?: number }[];
  // New: which canonical answer index was awarded for each player
  fmAwardedIdx?: { p1?: number; p2?: number }[];
  // Reveal selected player's answer and award points for the selected canonical answer index
  revealAndAwardFmAt?: (
    index: number,
    player: 1 | 2,
    answerIndex: number,
    points: number
  ) => void;
  // New: set award points directly (e.g., 0) and reveal that player's answer
  setFmAwardPointsAt?: (index: number, player: 1 | 2, points: number) => void;
  // New: clear award (remove points and selection) for a player at index
  clearFmAwardAt?: (index: number, player: 1 | 2) => void;
};
