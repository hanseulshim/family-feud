export type Question = {
  question: string;
  answers: {
    answer: string;
    points: number;
  }[];
};

export type GameState = {
  team1: string;
  team2: string;
  score1: number;
  score2: number;
  round: number;
  questions: Question[];
  currentTeam: "team1" | "team2";
  setCurrentTeam: (team: "team1" | "team2") => void;
  setTeam1: (name: string) => void;
  setTeam2: (name: string) => void;
  updateScore: (team: "team1" | "team2", points: number) => void;
  setScore?: (team: "team1" | "team2", value: number) => void; // direct override
  nextRound: () => void;
  setQuestions: (questions: Question[]) => void;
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
};
