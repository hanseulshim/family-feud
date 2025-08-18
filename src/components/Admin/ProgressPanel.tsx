import { useGameStore } from "@/store/useGameStore";
import { useNavigate } from "react-router-dom";
import { broadcastReset } from "@/hooks/useRealtimeGame";
import {
  finalizeGame,
  deleteGameState,
  storeGameCode,
} from "@/lib/persistence";

export const ProgressPanel = () => {
  const { nextRound, round, questions, finishGame, gameFinished, reset } =
    useGameStore();
  const total = questions.length;
  const isLast = round >= total && total > 0;
  const label = gameFinished
    ? "Game Finished"
    : isLast
    ? "Finish Game"
    : "Next Question";
  const navigate = useNavigate();

  const handleClick = () => {
    if (gameFinished || total === 0) return;
    if (isLast) {
      finishGame();
      finalizeGame();
    } else nextRound();
  };

  const handleStartNew = async () => {
    await deleteGameState();
    storeGameCode(null);
    reset();
    broadcastReset();
    navigate("/setup");
  };

  return (
    <div className="rounded-lg border border-neutral-700/60 bg-neutral-900/60 p-4 space-y-3">
      <div className="text-xs uppercase tracking-wider text-neutral-400">
        Progress
      </div>
      {!gameFinished && (
        <button
          onClick={handleClick}
          disabled={total === 0 || gameFinished}
          className={`w-full py-2 rounded text-xs font-semibold tracking-wider ${
            total === 0 || gameFinished
              ? "bg-neutral-700 text-neutral-400 cursor-default"
              : isLast
              ? "bg-amber-600/80 hover:bg-amber-600 cursor-pointer"
              : "bg-emerald-600/80 hover:bg-emerald-600 cursor-pointer"
          }`}
        >
          {label}
        </button>
      )}
      {gameFinished && (
        <button
          onClick={handleStartNew}
          className="w-full py-2 rounded text-xs font-semibold tracking-wider bg-indigo-600/80 hover:bg-indigo-600 cursor-pointer"
        >
          Start New Game
        </button>
      )}
      <div className="text-[10px] text-neutral-500 tracking-wider">
        Round {Math.min(round, total || 1)}
        {total ? ` / ${total}` : ""}
      </div>
    </div>
  );
};
