import { useGameStore } from "@/store/useGameStore";
import { currentQuestionSelector } from "@/store/selectors";
import FlipCard from "@/components/shared/FlipCard";

// Viewer answer board with flip animation per answer
const AnswerBoard = () => {
  const currentQuestion = useGameStore(currentQuestionSelector);
  const revealed = useGameStore((s) => s.revealed);
  if (!currentQuestion) return null;

  const answers = currentQuestion.answers;
  const col1 = answers.slice(0, 4);
  const col2 = answers.slice(4, 8);
  const rows = 4;

  const frontBase =
    "flex items-center justify-center w-full h-full rounded-lg bg-blue-900/70 border border-blue-800 text-white";
  const backBase =
    "flex items-center justify-between w-full h-full rounded-lg bg-blue-700/80 border border-blue-400/60 px-5 md:px-7 text-white";
  const containerH = "h-24 md:h-24";

  const renderCell = (a: (typeof answers)[number] | undefined) => {
    if (!a)
      return (
        <div className={`${containerH} rounded-lg`}>
          <div className={`${frontBase} rounded-lg`} />
        </div>
      );
    const originalIndex = answers.indexOf(a);
    const isRevealed = !!revealed[originalIndex];
    return (
      <FlipCard
        key={originalIndex}
        flipped={isRevealed}
        className={`${containerH} rounded-lg`}
        innerClassName="rounded-lg"
        front={
          <div className={frontBase}>
            <span className="text-4xl md:text-5xl font-extrabold drop-shadow">
              {originalIndex + 1}
            </span>
          </div>
        }
        back={
          <div className={backBase}>
            <span className="flex-1 text-left font-extrabold text-2xl md:text-3xl truncate pr-4">
              {a.answer}
            </span>
            <span className="text-4xl md:text-5xl font-black tabular-nums">
              {a.points}
            </span>
          </div>
        }
      />
    );
  };

  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-6xl space-y-4 rounded-xl border border-neutral-700/60 bg-neutral-900/40 p-5">
        <div className="grid grid-cols-2 gap-4 pt-2">
          {Array.from({ length: rows }).map((_, r) => (
            <div key={`row-${r}`} className="contents">
              {renderCell(col1[r])}
              {renderCell(col2[r])}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnswerBoard;
