import { useGameStore } from "@/store/useGameStore";
import {
  currentQuestionSelector,
  revealedRoundPointsSelector,
} from "@/store/selectors";
import { useCountUp } from "@/hooks/useCountUp";

export const RoundPointsPanel = () => {
  const currentQuestion = useGameStore(currentQuestionSelector);
  const totalRevealedPoints = useGameStore(revealedRoundPointsSelector);
  const { awardRound, roundAwarded } = useGameStore();
  const displayPoints = roundAwarded ? 0 : totalRevealedPoints;
  const animatedPoints = useCountUp(displayPoints, 400);
  if (!currentQuestion) return null;
  const awardDisabled = roundAwarded || totalRevealedPoints === 0;
  const awardBtnClass = `flex-1 py-1.5 rounded bg-indigo-600/80 hover:bg-indigo-600 disabled:opacity-40 text-xs font-semibold ${
    awardDisabled ? "cursor-default" : "cursor-pointer"
  }`;
  return (
    <div className="rounded-lg border border-neutral-700/60 bg-neutral-900/60 p-4 space-y-3">
      <div className="text-xs uppercase tracking-wider text-neutral-400">
        Round Points
      </div>
      <div className="text-2xl font-bold tracking-wide text-neutral-100">
        {animatedPoints}
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => awardRound("team1")}
          disabled={awardDisabled}
          className={awardBtnClass}
        >
          Award Team 1
        </button>
        <button
          onClick={() => awardRound("team2")}
          disabled={awardDisabled}
          className={awardBtnClass}
        >
          Award Team 2
        </button>
      </div>
    </div>
  );
};
