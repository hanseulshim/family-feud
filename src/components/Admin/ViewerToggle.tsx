import { useGameStore } from "@/store/useGameStore";

export const ViewerToggle = () => {
  const { isQuestionVisible, setQuestionVisible, roundAwarded } =
    useGameStore();
  return (
    <div className="flex flex-col gap-4 justify-between rounded-2xl border border-neutral-700 bg-neutral-800/70 p-6">
      <div className="text-[11px] uppercase tracking-[0.3em] text-neutral-400">
        Viewer
      </div>
      <button
        onClick={() => setQuestionVisible(!isQuestionVisible)}
        disabled={roundAwarded}
        className={`w-full px-5 py-4 rounded-xl border text-xs font-semibold tracking-wide transition-colors ${
          roundAwarded ? "opacity-50 cursor-default" : "cursor-pointer"
        } ${
          isQuestionVisible
            ? "bg-rose-600 border-rose-400 text-white hover:bg-rose-500"
            : "bg-emerald-600 border-emerald-400 text-white hover:bg-emerald-500"
        }`}
      >
        {isQuestionVisible ? "Hide Question" : "Show Question"}
      </button>
      <div className="text-[10px] leading-snug text-neutral-400 tracking-wider">
        Toggle audience question visibility.
      </div>
    </div>
  );
};
