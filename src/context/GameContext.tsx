/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { Question, GameState } from "./types";

const GameContext = createContext<GameState | undefined>(undefined);

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [team1, setTeam1] = useState("");
  const [team2, setTeam2] = useState("");
  const [score1, setScore1] = useState(0);
  const [score2, setScore2] = useState(0);
  const [round, setRound] = useState(1);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentTeam, setCurrentTeam] = useState<"team1" | "team2">("team1");
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);

  const updateScore = (team: "team1" | "team2", points: number) => {
    if (team === "team1") {
      setScore1((prev) => prev + points);
    } else {
      setScore2((prev) => prev + points);
    }
  };

  const nextRound = () => {
    setRound((prev) => prev + 1);
  };

  return (
    <GameContext.Provider
      value={{
        team1,
        team2,
        score1,
        score2,
        round,
        questions,
        currentTeam,
        setCurrentTeam,
        currentQuestion,
        setCurrentQuestion,
        setTeam1,
        setTeam2,
        updateScore,
        nextRound,
        setQuestions,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGameContext = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGameContext must be used within a GameProvider");
  }
  return context;
};
