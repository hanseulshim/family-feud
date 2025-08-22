import { useGameStore } from "@/store/useGameStore";
import { currentQuestionSelector } from "@/store/selectors";
import GameBoard from "./GameBoard";
import RoundScore from "./RoundScore";
import QuestionDisplay from "./QuestionDisplay";
import { useRealtimeGame } from "@/hooks/useRealtimeGame";
import { useAutoResumeGame } from "@/hooks/useAutoResumeGame";
import AnswerBoard from "./AnswerBoard";
import GameSummary from "./GameSummary";
import StrikeOverlay from "./StrikeOverlay";
import FastMoney from "./FastMoney";

const Game = () => {
  useRealtimeGame(false); // listen only
  useAutoResumeGame();
  const currentQuestion = useGameStore(currentQuestionSelector);
  const gameFinished = useGameStore((s) => s.gameFinished);
  const isFastMoney = useGameStore((s) => s.isFastMoney);

  if (gameFinished) {
    return (
      <GameBoard>
        <GameSummary />
      </GameBoard>
    );
  }

  if (!currentQuestion) {
    return (
      <GameBoard>
        <div className="w-full max-w-3xl mx-auto text-center text-xl p-12">
          Waiting for admin to start the game...
        </div>
      </GameBoard>
    );
  }

  if (isFastMoney) {
    return <FastMoney />;
  }

  return (
    <GameBoard>
      <StrikeOverlay />
      <div className="w-full max-w-7xl flex flex-col items-center justify-center px-4 md:px-12 mx-auto">
        <QuestionDisplay question={currentQuestion.question} />
        <RoundScore />
        <AnswerBoard />
      </div>
    </GameBoard>
  );
};

export default Game;
