import { useGameStore } from "@/store/useGameStore";
import { useNavigate } from "react-router-dom";
import { broadcastReset, broadcastState } from "@/hooks/useRealtimeGame";
import {
  finalizeGame,
  deleteGameState,
  storeGameCode,
  persistGameState,
} from "@/lib/persistence";

export const ProgressPanel = () => {
  const {
    nextRound,
    round,
    questions,
    fastQuestions,
    isFastMoney,
    finishGame,
    gameFinished,
    reset,
    prevRound,
    setRound,
  } = useGameStore();
  const total = (isFastMoney ? fastQuestions?.length : questions.length) || 0;
  const isLast = round >= total && total > 0;
  const navigate = useNavigate();

  const handleNext = () => {
    if (gameFinished || total === 0) return;
    if (isLast) {
      finishGame();
      finalizeGame();
    } else nextRound();
  };

  const handlePrev = () => {
    if (gameFinished || total === 0) return;
    if (round > 1) prevRound?.();
  };

  const handleJumpFirst = () => {
    if (gameFinished || total === 0) return;
    setRound?.(1);
    broadcastState();
  };

  const handleStartNew = async () => {
    await deleteGameState();
    storeGameCode(null);
    reset();
    broadcastReset();
    navigate("/setup");
  };

  const handleStartFastMoney = async () => {
    if (!fastQuestions || fastQuestions.length === 0) {
      alert("No Fast Money questions loaded. Upload them in Setup first.");
      return;
    }
    useGameStore.setState({
      isFastMoney: true,
      round: 1,
      isQuestionVisible: false,
      revealed: [],
      strikes: 0,
      roundAwarded: false,
    });
    await persistGameState();
    broadcastState();
  };

  const inFastMoney = isFastMoney && (fastQuestions?.length || 0) > 0;
  const fmTotal = Math.max(0, fastQuestions?.length || 0);
  const fmIndex = Math.max(1, round);

  return (
    <div className="rounded-lg border border-neutral-700/60 bg-neutral-900/60 p-4 space-y-3">
      <div className="text-xs uppercase tracking-wider text-neutral-400">
        Progress
      </div>

      {!gameFinished && (
        <div className="flex gap-2">
          <button
            onClick={handlePrev}
            disabled={total === 0 || gameFinished || round <= 1}
            className={`flex-1 py-2 rounded text-xs font-semibold tracking-wider ${
              total === 0 || gameFinished || round <= 1
                ? "bg-neutral-700 text-neutral-400 cursor-default"
                : "bg-neutral-800/80 hover:bg-neutral-700 cursor-pointer border border-neutral-600"
            }`}
            title="Previous Question"
          >
            Previous
          </button>
          <button
            onClick={handleNext}
            disabled={total === 0 || gameFinished}
            className={`flex-1 py-2 rounded text-xs font-semibold tracking-wider ${
              total === 0 || gameFinished
                ? "bg-neutral-700 text-neutral-400 cursor-default"
                : isLast
                ? "bg-amber-600/80 hover:bg-amber-600 cursor-pointer"
                : "bg-emerald-600/80 hover:bg-emerald-600 cursor-pointer"
            }`}
            title={isLast ? "Finish Game" : "Next Question"}
          >
            {isLast ? "Finish" : "Next"}
          </button>
        </div>
      )}

      {/* Quick jump to first question */}
      {!gameFinished && round > 1 && (
        <button
          onClick={handleJumpFirst}
          className="w-full py-2 rounded text-xs font-semibold tracking-wider bg-neutral-800/80 hover:bg-neutral-700 cursor-pointer border border-neutral-600"
          title="Jump to Question 1"
        >
          Go to Question 1
        </button>
      )}

      {!gameFinished && !inFastMoney && isLast && (
        <button
          onClick={handleStartFastMoney}
          disabled={!fastQuestions || fastQuestions.length === 0}
          className={`w-full py-2 rounded text-xs font-semibold tracking-wider ${
            !fastQuestions || fastQuestions.length === 0
              ? "bg-neutral-700 text-neutral-400 cursor-default"
              : "bg-indigo-600/80 hover:bg-indigo-600 cursor-pointer"
          }`}
          title={
            !fastQuestions || fastQuestions.length === 0
              ? "Upload Fast Money in Setup first"
              : "Start Fast Money mode"
          }
        >
          Start Fast Money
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
        {inFastMoney ? (
          <span>
            Fast Money {Math.min(fmIndex, fmTotal || 1)} / {fmTotal || 1}
          </span>
        ) : (
          <span>
            Round {Math.min(round, questions.length || 1)}
            {questions.length ? ` / ${questions.length}` : ""}
          </span>
        )}
      </div>
    </div>
  );
};
