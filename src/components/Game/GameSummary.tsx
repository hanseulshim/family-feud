import { useGameStore } from "@/store/useGameStore";
import { useMemo } from "react";
import { fmTotalPointsSelector } from "@/store/selectors";

const GameSummary = () => {
  const team1 = useGameStore((s) => s.team1 || "Team 1");
  const team2 = useGameStore((s) => s.team2 || "Team 2");
  const score1 = useGameStore((s) => s.score1);
  const score2 = useGameStore((s) => s.score2);
  const fmTotal = useGameStore(fmTotalPointsSelector);
  const tie = score1 === score2;
  const ordered = useMemo(() => {
    if (tie)
      return [
        { team: team1, score: score1 },
        { team: team2, score: score2 },
      ];
    return [
      {
        team: score1 >= score2 ? team1 : team2,
        score: Math.max(score1, score2),
      },
      {
        team: score1 >= score2 ? team2 : team1,
        score: Math.min(score1, score2),
      },
    ];
  }, [team1, team2, score1, score2, tie]);

  return (
    <div className="relative w-full max-w-5xl mx-auto text-center py-16 px-6 space-y-12">
      <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 text-transparent bg-clip-text drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)]">
        Game Over
      </h1>
      {/* Fast Money summary only */}
      <div className="flex items-center justify-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-900/60 border border-neutral-700/60">
          <span className="text-xs uppercase tracking-wider text-neutral-400">
            Fast Money
          </span>
          <span className="text-2xl md:text-3xl font-bold text-neutral-100 tabular-nums">
            {fmTotal}
          </span>
        </div>
      </div>
      {tie ? (
        <div className="space-y-6">
          <div className="text-3xl md:text-5xl font-bold text-neutral-100 flex items-center justify-center gap-4">
            It's a tie!{" "}
            <span role="img" aria-label="celebration">
              🎉
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="inline-flex items-center gap-5 bg-neutral-900/70 border border-neutral-700/60 px-10 py-6 rounded-3xl shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_12px_40px_-18px_rgba(0,0,0,0.75)]">
            <span
              className="text-5xl md:text-6xl"
              role="img"
              aria-label="first place medal"
            >
              🥇
            </span>
            <div className="text-left">
              <div className="text-5xl md:text-7xl font-black tracking-tight text-emerald-400 leading-tight drop-shadow-[0_0_18px_rgba(16,185,129,0.35)]">
                {ordered[0].team}
              </div>
              <div className="mt-3 text-2xl md:text-3xl text-neutral-300 font-semibold">
                {ordered[0].score} points
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 gap-8 pt-6">
        {tie ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {ordered.map((t, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-neutral-900/60 border border-neutral-700/60 p-8 space-y-3"
              >
                <div className="text-3xl md:text-5xl font-extrabold tracking-wide text-amber-300 flex items-center justify-center gap-4">
                  <span role="img" aria-label="medal">
                    🏅
                  </span>
                  {t.team}
                </div>
                <div className="text-2xl md:text-3xl font-semibold text-neutral-200">
                  {t.score}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-neutral-900/60 border border-neutral-700/60 p-10 space-y-4 max-w-3xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center md:justify-center gap-6">
              <span
                className="text-4xl md:text-5xl"
                role="img"
                aria-label="second place medal"
              >
                🥈
              </span>
              <div className="text-center md:text-left space-y-2">
                <div className="text-4xl md:text-6xl font-black tracking-tight text-slate-200 drop-shadow-[0_0_12px_rgba(255,255,255,0.15)]">
                  {ordered[1].team}
                </div>
                <div className="text-2xl md:text-3xl font-semibold text-neutral-300">
                  {ordered[1].score} points
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="pt-4 text-neutral-400 text-xs tracking-widest uppercase">
        Reset in admin to start a new game
      </div>
    </div>
  );
};

export default GameSummary;
