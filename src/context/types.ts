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
  currentQuestion: Question | null;
  setCurrentQuestion: (question: Question | null) => void;
  setTeam1: (name: string) => void;
  setTeam2: (name: string) => void;
  updateScore: (team: "team1" | "team2", points: number) => void;
  nextRound: () => void;
  setQuestions: (questions: Question[]) => void;
};
