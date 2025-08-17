import { useGameStore } from "@/store/useGameStore";
import { revealedRoundPointsSelector } from "@/store/selectors";
import { useCountUp } from "@/hooks/useCountUp";

const RoundScore = () => {
  const roundTotal = useGameStore(revealedRoundPointsSelector);
  const roundAwarded = useGameStore((s) => s.roundAwarded);
  const score1 = useGameStore((state) => state.score1);
  const score2 = useGameStore((state) => state.score2);
  const team1 = useGameStore((state) => state.team1);
  const team2 = useGameStore((state) => state.team2);

  const displayRound = roundAwarded ? 0 : roundTotal;

  const animScore1 = useCountUp(score1);
  const animScore2 = useCountUp(score2);
  const animRound = useCountUp(displayRound, 500);

  const scoreCardClass =
    "bg-primary text-white rounded-xl px-8 py-4 text-2xl font-extrabold shadow-lg border-4 border-white min-w-[160px] text-center flex flex-col items-center justify-center shadow-white/40";

  return (
    <div className="flex flex-col items-center mb-8 w-full">
      <div className="flex justify-between items-end w-full max-w-5xl mx-auto mb-2 gap-8">
        <div className="flex-1 flex flex-col items-start">
          <span className="block text-3xl md:text-4xl font-extrabold mb-4 text-white drop-shadow-lg">
            {team1 || "Team 1"}
          </span>
          <div className={scoreCardClass + " text-5xl md:text-6xl"}>
            {animScore1}
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center">
          <div
            className={
              scoreCardClass +
              " text-6xl md:text-7xl px-16 py-8 animate-pulse-slow max-w-xs"
            }
            style={{ letterSpacing: "0.05em" }}
          >
            {animRound}
          </div>
        </div>
        <div className="flex-1 flex flex-col items-end">
          <span className="block text-3xl md:text-4xl font-extrabold mb-4 text-white drop-shadow-lg">
            {team2 || "Team 2"}
          </span>
          <div className={scoreCardClass + " text-5xl md:text-6xl"}>
            {animScore2}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoundScore;
