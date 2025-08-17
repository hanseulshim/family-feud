import { useGameStore } from "@/store/useGameStore";

const options = [1, 2, 3];

export const MultiplierPanel = () => {
  const { pointMultiplier, setPointMultiplier, roundAwarded } = useGameStore();
  return (
    <div className="rounded-lg border border-neutral-700/60 bg-neutral-900/60 p-4 space-y-3">
      <div className="text-xs uppercase tracking-wider text-neutral-400">
        Multiplier
      </div>
      <div className="flex gap-2">
        {options.map((o) => {
          const active = pointMultiplier === o;
          return (
            <button
              key={o}
              disabled={roundAwarded}
              onClick={() => setPointMultiplier(o)}
              className={`flex-1 py-1.5 rounded text-xs font-semibold border transition
                ${
                  active
                    ? "bg-amber-500/90 hover:bg-amber-500 text-neutral-900 border-amber-400"
                    : "bg-neutral-800/60 hover:bg-neutral-700/60 text-neutral-300 border-neutral-600"
                }
                ${
                  roundAwarded
                    ? "opacity-40 cursor-not-allowed"
                    : "cursor-pointer"
                }
              `}
            >
              {o}x
            </button>
          );
        })}
      </div>
    </div>
  );
};
