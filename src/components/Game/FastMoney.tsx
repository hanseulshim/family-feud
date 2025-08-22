import { useGameStore } from "@/store/useGameStore";
import GameBoard from "./GameBoard";
import { useEffect, useMemo, useState } from "react";

const useFmTimeLeft = () => {
  const timer = useGameStore((s) => s.fmTimer);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!timer?.running) return;
    const id = setInterval(() => setNow(Date.now()), 50);
    return () => clearInterval(id);
  }, [timer?.running]);
  const elapsed = useMemo(() => {
    if (!timer) return 0;
    const base = timer.pausedElapsedMs || 0;
    const live = timer.running && timer.startedAt ? now - timer.startedAt : 0;
    return base + live;
  }, [timer, now]);
  const left = Math.max(0, (timer?.limitMs || 0) - elapsed);
  const seconds = Math.ceil(left / 1000);
  return seconds;
};

const AnswersView = () => {
  const fast = useGameStore((s) => s.fastQuestions || []);
  const responses = useGameStore((s) => s.fmResponses || []);
  const vis = useGameStore((s) => s.fmAnswerVisible || []);
  const awarded = useGameStore((s) => s.fmAwarded || []);
  const awardedIdx = useGameStore((s) => s.fmAwardedIdx || []);
  const answersVisible = useGameStore((s) => s.fmAnswersVisible ?? true);

  if (!fast.length) {
    return (
      <div className="w-full max-w-3xl mx-auto px-4 py-10 text-center text-neutral-300">
        No Fast Money questions loaded.
      </div>
    );
  }

  // Helper: compute points for a row/player with fallback to canonical index
  const getPts = (i: number, player: 1 | 2) => {
    const aw = awarded[i] || ({} as { p1?: number; p2?: number });
    const awIdx = awardedIdx[i] || ({} as { p1?: number; p2?: number });
    const r =
      responses[i] ||
      ({} as { p1?: string; p2?: string; p2Duplicate?: boolean });
    const key = player === 1 ? "p1" : "p2";
    const direct = aw[key as "p1" | "p2"];
    if (typeof direct === "number") return direct;
    const idx = awIdx[key as "p1" | "p2"];
    if (idx === undefined) return undefined;
    const canonical = fast[i]?.answers?.[idx]?.points;
    if (canonical === undefined) return undefined;
    if (player === 2 && r.p2Duplicate) return 0;
    return canonical;
  };

  // Total points use same fallback logic
  const totalPoints = fast.reduce((sum, _q, i) => {
    const p1 = getPts(i, 1) ?? 0;
    const p2 = getPts(i, 2) ?? 0;
    return sum + p1 + p2;
  }, 0);

  const blankCard = (
    <div className="px-4 py-3 rounded bg-neutral-900 border border-neutral-700 text-transparent text-xl md:text-2xl h-14 flex items-center justify-center select-none">
      .
    </div>
  );

  const answerCard = (
    content: string,
    points: number | undefined,
    emphasizeRed = false
  ) => (
    <div
      className={`px-4 py-3 rounded bg-neutral-900 border ${
        emphasizeRed ? "border-red-500/70" : "border-neutral-600"
      } text-neutral-100 text-xl md:text-2xl h-14 flex items-center justify-between gap-3`}
    >
      <span className="flex-1 overflow-hidden truncate text-left font-semibold whitespace-nowrap">
        {content}
      </span>
      {points !== undefined && (
        <span className="text-neutral-100 text-3xl md:text-4xl font-black tabular-nums whitespace-nowrap flex-shrink-0">
          {points}
        </span>
      )}
    </div>
  );

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-10 space-y-5">
      {/* Column headers */}
      <div className="grid grid-cols-12 gap-3 items-end">
        <div className="col-span-6 md:col-span-6">
          <div className="text-center text-lg md:text-2xl font-extrabold uppercase tracking-wider text-amber-200">
            Player 1
          </div>
        </div>
        <div className="col-span-6 md:col-span-6">
          <div className="text-center text-lg md:text-2xl font-extrabold uppercase tracking-wider text-amber-200">
            Player 2
          </div>
        </div>
      </div>

      {/* Rows of answers, no question text or numbering */}
      <div className="space-y-3">
        {fast.map((_, i) => {
          const r =
            responses[i] ||
            ({} as { p1?: string; p2?: string; p2Duplicate?: boolean });
          const p1Visible = answersVisible && (vis[i]?.p1 ?? false);
          const p2Visible = answersVisible && (vis[i]?.p2 ?? false);
          const p1Pts = answersVisible ? getPts(i, 1) : undefined;
          const p2Pts = answersVisible ? getPts(i, 2) : undefined;
          return (
            <div key={i} className="grid grid-cols-12 gap-3 items-start">
              <div className="col-span-6 md:col-span-6">
                {p1Visible ? answerCard(r.p1 || "", p1Pts) : blankCard}
              </div>
              <div className="col-span-6 md:col-span-6">
                {p2Visible
                  ? answerCard(r.p2 || "", p2Pts, !!r.p2Duplicate)
                  : blankCard}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom total points, large with box and label */}
      <div className="pt-6 flex items-center justify-center">
        <div className="inline-flex items-center gap-4 px-6 py-3 rounded bg-neutral-900 border border-neutral-700 shadow-sm">
          <span className="text-lg md:text-xl font-bold tracking-wide text-amber-200 uppercase">
            Total:
          </span>
          <span className="text-5xl md:text-6xl font-extrabold tracking-tight text-neutral-100 tabular-nums">
            {answersVisible ? totalPoints : "\u00A0"}
          </span>
        </div>
      </div>
    </div>
  );
};

const FastMoney = () => {
  const secondsLeft = useFmTimeLeft();
  const timerVisible = useGameStore((s) => s.fmTimerVisible ?? true);

  return (
    <GameBoard>
      {/* Always render answers grid; blanks when hidden via flag */}
      <AnswersView />

      {/* Centered timer below the answer grid */}
      <div className="pt-6 flex items-center justify-center">
        {timerVisible && (
          <div className="w-28 h-28 md:w-36 md:h-36 rounded-full bg-neutral-900/80 border border-neutral-700 shadow-[inset_0_0_30px_rgba(0,0,0,0.6)] flex items-center justify-center">
            <div className="text-6xl md:text-7xl font-black tracking-tight drop-shadow-sm">
              {secondsLeft}
            </div>
          </div>
        )}
      </div>
    </GameBoard>
  );
};

export default FastMoney;
