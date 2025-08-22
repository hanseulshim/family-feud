import { useGameStore } from "@/store/useGameStore";
import { useState } from "react";
import { FiPlay, FiPause, FiRotateCcw, FiEye, FiEyeOff } from "react-icons/fi";

export const FmTimerPanel = () => {
  const fmTimer = useGameStore((s) => s.fmTimer);
  const startFmTimer = useGameStore((s) => s.startFmTimer!);
  const stopFmTimer = useGameStore((s) => s.stopFmTimer!);
  const resetFmTimer = useGameStore((s) => s.resetFmTimer!);
  const setFmRemainingSeconds = useGameStore((s) => s.setFmRemainingSeconds!);
  const timerVisible = useGameStore((s) => s.fmTimerVisible ?? true);
  const setTimerVisible = useGameStore((s) => s.setFmTimerVisible!);

  const timeLeftSec = (() => {
    const t = fmTimer;
    if (!t) return 0;
    const base = t.pausedElapsedMs || 0;
    const live = t.running && t.startedAt ? Date.now() - t.startedAt : 0;
    const left = Math.max(0, (t.limitMs || 0) - (base + live));
    return Math.ceil(left / 1000);
  })();

  // Inline editable seconds
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<string>("");

  return (
    <div className="rounded-xl border border-amber-700/50 bg-amber-900/25 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm uppercase tracking-wider text-amber-300 font-semibold">
          Fast Money Timer
        </div>
      </div>

      {/* Visibility toggle (Timer only) */}
      <div className="grid grid-cols-1 gap-2">
        <button
          type="button"
          onClick={() => setTimerVisible(!timerVisible)}
          className={`flex items-center justify-center gap-2 px-3 py-2 rounded border text-sm cursor-pointer ${
            timerVisible
              ? "bg-emerald-900/40 border-emerald-600 text-emerald-200"
              : "bg-neutral-900 border-neutral-700 text-neutral-300"
          }`}
        >
          {timerVisible ? (
            <FiEye className="w-4 h-4" />
          ) : (
            <FiEyeOff className="w-4 h-4" />
          )}
          {timerVisible ? "Hide Timer" : "Show Timer"}
        </button>
      </div>

      {/* Full-width centered seconds input */}
      <div className="flex items-center justify-center">
        <input
          type="number"
          inputMode="numeric"
          min={0}
          className="w-full text-4xl font-extrabold px-4 py-3 text-center rounded bg-neutral-900 border border-neutral-700"
          value={editing ? draft : String(timeLeftSec)}
          onFocus={(e) => {
            setEditing(true);
            setDraft(String(timeLeftSec));
            requestAnimationFrame(() => e.currentTarget.select());
          }}
          onChange={(e) => {
            const v = e.target.value;
            setDraft(v);
            const n = Math.max(0, Math.floor(Number(v) || 0));
            setFmRemainingSeconds(n);
          }}
          onBlur={() => {
            const v = Math.max(0, Math.floor(Number(draft) || 0));
            setFmRemainingSeconds(v);
            setEditing(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              const v = Math.max(0, Math.floor(Number(draft) || 0));
              setFmRemainingSeconds(v);
              (e.currentTarget as HTMLInputElement).blur();
            }
          }}
          aria-label="Seconds remaining"
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          className="flex-1 h-10 flex items-center justify-center px-3 rounded-md bg-green-700/80 hover:bg-green-700 text-neutral-50 border border-green-600 cursor-pointer"
          onClick={() => startFmTimer()}
          title="Start"
          aria-label="Start"
        >
          <FiPlay size={24} />
        </button>
        <button
          type="button"
          className="flex-1 h-10 flex items-center justify-center px-3 rounded-md bg-yellow-700/80 hover:bg-yellow-700 text-neutral-50 border border-yellow-600 cursor-pointer"
          onClick={() => stopFmTimer()}
          title="Stop"
          aria-label="Stop"
        >
          <FiPause size={24} />
        </button>
        <button
          type="button"
          className="flex-1 h-10 flex items-center justify-center px-3 rounded-md bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 cursor-pointer"
          onClick={() => resetFmTimer(20000)}
          title="Reset"
          aria-label="Reset"
        >
          <FiRotateCcw size={24} />
        </button>
      </div>
    </div>
  );
};
