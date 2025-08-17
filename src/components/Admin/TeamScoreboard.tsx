import { useGameStore } from "@/store/useGameStore";

export const TeamScoreboard = () => {
  const {
    currentTeam,
    setCurrentTeam,
    team1,
    team2,
    score1,
    score2,
    roundAwarded,
  } = useGameStore();
  const teams = [
    { id: "team1" as const, name: team1 || "Team 1", score: score1 },
    { id: "team2" as const, name: team2 || "Team 2", score: score2 },
  ];
  return (
    <div className="rounded-2xl border border-neutral-700 bg-neutral-800/70 p-6 space-y-4">
      <div className="text-[11px] uppercase tracking-[0.3em] text-neutral-400">
        Current Team
      </div>
      <div className="flex gap-4">
        {teams.map((t) => {
          const active = currentTeam === t.id;
          return (
            <button
              key={t.id}
              onClick={() => !roundAwarded && setCurrentTeam(t.id)}
              disabled={roundAwarded}
              className={`flex-1 relative rounded-xl border p-4 text-left transition-all select-none overflow-hidden group ${
                roundAwarded ? "opacity-50 cursor-default" : "cursor-pointer"
              } ${
                active
                  ? "bg-indigo-600/90 border-indigo-300 shadow-lg shadow-indigo-900/30"
                  : "bg-neutral-900/60 border-neutral-600 hover:bg-neutral-700/70"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-300/70 group-hover:text-neutral-200/90">
                    {t.id === "team1" ? "Team 1" : "Team 2"}
                  </div>
                  <div className="text-xl md:text-2xl font-bold leading-none tracking-wide break-words max-w-[10rem]">
                    {t.name}
                  </div>
                </div>
                <div
                  className={`flex items-center justify-center rounded-md px-3 py-2 font-black text-2xl tabular-nums tracking-wide border ${
                    active
                      ? "bg-indigo-700/70 border-indigo-300/60"
                      : "bg-neutral-700/70 border-neutral-500"
                  }`}
                >
                  {t.score}
                </div>
              </div>
              {active && <></>}
            </button>
          );
        })}
      </div>
    </div>
  );
};
