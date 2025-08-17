import { useGameStore } from "@/store/useGameStore";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { playStrike } from "@/lib/sfx";

export const StrikesPanel = () => {
  const { strikes, addStrike, removeStrike, clearStrikes, roundAwarded } =
    useGameStore();
  const disabled = roundAwarded;
  const handleAdd = () => {
    if (disabled || strikes >= 3) return;
    addStrike();
    playStrike();
  };
  return (
    <div className="rounded-lg border border-neutral-700/60 bg-neutral-900/60 p-4 space-y-4">
      <div className="text-xs uppercase tracking-wider text-neutral-400">
        Strikes
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((n) => (
          <div
            key={n}
            className={`h-16 rounded-md flex items-center justify-center text-4xl font-black tracking-wider shadow-inner border transition-all ${
              strikes > n
                ? "bg-rose-600 border-rose-400 text-white"
                : "bg-neutral-700 border-neutral-600 text-neutral-500"
            }`}
          >
            X
          </div>
        ))}
      </div>
      <div className="flex gap-2 pt-1">
        <button
          onClick={handleAdd}
          disabled={disabled || strikes >= 3}
          className={`flex-1 py-2 rounded ${
            disabled
              ? "opacity-40 cursor-default bg-rose-600/40"
              : "bg-rose-600/80 hover:bg-rose-600 cursor-pointer"
          } text-white text-xs font-semibold flex items-center justify-center gap-1`}
          title="Add Strike"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
        <button
          onClick={removeStrike}
          disabled={disabled || strikes === 0}
          className={`flex-1 py-2 rounded ${
            disabled
              ? "opacity-40 cursor-default bg-neutral-600/40"
              : "bg-neutral-600 hover:bg-neutral-500 cursor-pointer"
          } text-white text-xs font-semibold flex items-center justify-center gap-1`}
          title="Undo Strike"
        >
          <RotateCcw className="w-4 h-4" /> Undo
        </button>
        <button
          onClick={clearStrikes}
          disabled={disabled || strikes === 0}
          className={`flex-1 py-2 rounded ${
            disabled
              ? "opacity-40 cursor-default bg-neutral-700/40"
              : "bg-neutral-700 hover:bg-neutral-600 cursor-pointer"
          } text-white text-xs font-semibold flex items-center justify-center gap-1`}
          title="Clear Strikes"
        >
          <Trash2 className="w-4 h-4" /> Clear
        </button>
      </div>
    </div>
  );
};
