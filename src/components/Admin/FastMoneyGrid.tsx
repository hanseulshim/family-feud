import { useGameStore } from "@/store/useGameStore";
import { useMemo } from "react";

export const FastMoneyGrid = () => {
  const isFastMoney = useGameStore((s) => s.isFastMoney);
  const questions = useGameStore((s) => s.fastQuestions || []);
  const responses = useGameStore((s) => s.fmResponses || []);
  const setAt = useGameStore((s) => s.setFmResponseAt!);

  const rows = useMemo(() => {
    const len = questions.length;
    const arr = new Array(len).fill(0).map((_, i) => ({
      i,
      q: questions[i]?.question || `Question ${i + 1}`,
      r: responses[i] || {},
    }));
    return arr;
  }, [questions, responses]);

  if (!isFastMoney) return null;

  const total = questions.length; // for column-wise tab order

  return (
    <div className="rounded-lg border border-amber-700/40 bg-amber-900/20 p-4">
      {/* Simple header without timer */}
      <div className="mb-3 text-xs uppercase tracking-wider text-amber-300">
        Fast Money Answers
      </div>
      <div className="space-y-3">
        {rows.map(({ i, q, r }) => (
          <div key={i} className="grid gap-2 grid-cols-12 items-center">
            <div className="col-span-12 md:col-span-5 text-sm text-neutral-100">
              <span className="text-neutral-400 mr-2">{i + 1}.</span>
              {q}
            </div>
            <div className="col-span-6 md:col-span-3">
              <input
                value={r.p1 || ""}
                onChange={(e) => setAt(i, 1, e.target.value)}
                placeholder="Player 1 answer"
                className="w-full px-3 py-2 rounded bg-neutral-900 border border-neutral-600 text-sm"
                tabIndex={i + 1}
              />
            </div>
            <div className="col-span-6 md:col-span-3">
              <input
                value={r.p2 || ""}
                onChange={(e) => setAt(i, 2, e.target.value)}
                placeholder="Player 2 answer"
                className={`w-full px-3 py-2 rounded bg-neutral-900 border text-sm ${
                  r.p2Duplicate ? "border-red-500/70" : "border-neutral-600"
                }`}
                tabIndex={total + i + 1}
              />
              {r.p2Duplicate && (
                <div className="mt-1 text-[10px] text-red-300">
                  Duplicate of Player 1
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
