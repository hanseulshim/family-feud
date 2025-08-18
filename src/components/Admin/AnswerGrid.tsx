import { useGameStore } from "@/store/useGameStore";
import { currentQuestionSelector } from "@/store/selectors";
import { playReveal } from "@/lib/sfx";
import { pauseTheme } from "@/lib/sfx";

export const AnswerGrid = () => {
  const currentQuestion = useGameStore(currentQuestionSelector);
  const { revealed, toggleReveal } = useGameStore();
  if (!currentQuestion) return null;
  const answers = currentQuestion.answers;
  const col1 = answers.slice(0, 4);
  const col2 = answers.slice(4, 8);
  const rows = 4;
  const renderCell = (a: (typeof answers)[number] | undefined) => {
    if (!a) return <div className="rounded-lg min-h-[72px]" />;
    const originalIndex = answers.indexOf(a);
    const isRevealed = !!revealed[originalIndex];
    const base =
      "group relative rounded-lg border flex items-center gap-4 px-4 py-3 min-h-[72px] text-sm font-semibold tracking-wide transition-all cursor-pointer select-none focus:outline-none";
    const state = isRevealed
      ? "bg-amber-600/80 border-amber-300 text-white"
      : "bg-neutral-700/70 border-neutral-600 text-neutral-200 hover:bg-neutral-600/80";
    return (
      <button
        key={originalIndex}
        onClick={() => {
          if (!isRevealed) {
            playReveal();
            pauseTheme();
          }
          toggleReveal(originalIndex);
        }}
        className={`${base} ${state}`}
      >
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <span className="shrink-0 w-10 h-10 rounded-md flex items-center justify-center text-base font-extrabold bg-neutral-900/30 border border-white/20 shadow-inner">
            {originalIndex + 1}
          </span>
          <span
            className={`flex-1 text-left leading-snug break-words font-bold ${
              !isRevealed ? "opacity-80" : "opacity-100"
            } text-lg md:text-xl`}
          >
            {a.answer}
          </span>
        </div>
        <span
          className={`ml-4 w-14 text-right font-black text-xl tabular-nums tracking-wide whitespace-nowrap ${
            isRevealed ? "opacity-100" : "opacity-50"
          }`}
        >
          {a.points}
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-4 rounded-xl border border-neutral-700/60 bg-neutral-900/40 p-5">
      <div className="flex items-baseline justify-between">
        <div className="text-3xl font-extrabold leading-tight text-neutral-50">
          Question: {currentQuestion.question}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 pt-4">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={`row-${r}`} className="contents">
            {renderCell(col1[r])}
            {renderCell(col2[r])}
          </div>
        ))}
      </div>
      <div className="text-[10px] text-neutral-500 uppercase tracking-wider">
        Click an answer to toggle its revealed state.
      </div>
    </div>
  );
};
