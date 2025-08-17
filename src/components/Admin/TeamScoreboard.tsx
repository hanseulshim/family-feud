import { useGameStore } from "@/store/useGameStore";
import { useEffect, useState } from "react";

export const TeamScoreboard = () => {
  const {
    currentTeam,
    setCurrentTeam,
    team1,
    team2,
    score1,
    score2,
    roundAwarded,
    setScore,
  } = useGameStore();
  const [editing, setEditing] = useState<"team1" | "team2" | null>(null);
  const [tempScore1, setTempScore1] = useState<string>(String(score1));
  const [tempScore2, setTempScore2] = useState<string>(String(score2));
  // sync local temp on external change (e.g., round award) using effects
  useEffect(() => {
    if (editing !== "team1") setTempScore1(String(score1));
  }, [score1, editing]);
  useEffect(() => {
    if (editing !== "team2") setTempScore2(String(score2));
  }, [score2, editing]);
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
            <div
              key={t.id}
              role="button"
              tabIndex={roundAwarded ? -1 : 0}
              aria-disabled={roundAwarded}
              onClick={() => !roundAwarded && setCurrentTeam(t.id)}
              onKeyDown={(e) => {
                if (roundAwarded) return;
                // If currently editing this team's score, let Enter propagate to the form for submit
                if (editing === t.id) return;
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setCurrentTeam(t.id);
                }
              }}
              className={`flex-1 relative rounded-xl border p-4 text-left transition-all select-none overflow-hidden group ${
                roundAwarded
                  ? "opacity-50 cursor-not-allowed"
                  : "cursor-pointer"
              } ${
                active
                  ? "bg-indigo-600/90 border-indigo-300 shadow-lg shadow-indigo-900/30"
                  : "bg-neutral-900/60 border-neutral-600 hover:bg-neutral-700/70"
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1 pr-2">
                  <div className="text-[10px] uppercase tracking-wider text-neutral-300/70 group-hover:text-neutral-200/90">
                    {t.id === "team1" ? "Team 1" : "Team 2"}
                  </div>
                  <div className="text-xl md:text-2xl font-bold leading-none tracking-wide break-words max-w-[10rem]">
                    {t.name}
                  </div>
                </div>
                <div
                  className={`relative flex items-center justify-center rounded-md px-3 py-2 font-black text-2xl tabular-nums tracking-wide border transition-colors ${
                    active
                      ? "bg-indigo-700/70 border-indigo-300/60"
                      : "bg-neutral-700/70 border-neutral-500"
                  } ${
                    editing === t.id
                      ? "border-white/90 cursor-text"
                      : "hover:border-white/70 cursor-pointer"
                  }`}
                  title="Click to edit score"
                  role="button"
                  aria-label={`Score for ${t.name}. Click to edit.`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (editing !== t.id) setEditing(t.id);
                  }}
                >
                  {editing === t.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const raw = t.id === "team1" ? tempScore1 : tempScore2;
                        const value = parseInt(raw, 10);
                        if (!Number.isNaN(value) && value >= 0) {
                          setScore?.(t.id, value);
                        }
                        setEditing(null);
                      }}
                      className="flex items-center gap-1"
                    >
                      <input
                        autoFocus
                        type="number"
                        min={0}
                        value={t.id === "team1" ? tempScore1 : tempScore2}
                        onChange={(e) =>
                          t.id === "team1"
                            ? setTempScore1(e.target.value)
                            : setTempScore2(e.target.value)
                        }
                        onBlur={() => {
                          const raw =
                            t.id === "team1" ? tempScore1 : tempScore2;
                          const value = parseInt(raw, 10);
                          if (!Number.isNaN(value) && value >= 0) {
                            setScore?.(t.id, value);
                          } else {
                            // revert if invalid
                            if (t.id === "team1") setTempScore1(String(score1));
                            else setTempScore2(String(score2));
                          }
                          setEditing(null);
                        }}
                        className="w-24 bg-transparent border-0 px-2 py-1 text-lg font-bold focus:outline-none"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </form>
                  ) : (
                    <div className="w-full h-full select-none">{t.score}</div>
                  )}
                </div>
              </div>
              {active && <></>}
            </div>
          );
        })}
      </div>
      <p className="text-[12px] text-neutral-400/80 leading-relaxed">
        Click on a score to edit
      </p>
    </div>
  );
};
