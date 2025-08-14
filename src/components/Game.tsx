import { useGameStore } from "@/store/useGameStore";
import { currentQuestionSelector } from "@/store/selectors";

const Game = () => {
  const currentQuestion = useGameStore(currentQuestionSelector);
  return (
    <div className="flex flex-col items-center justify-center bg-board text-center px-4 md:px-12 py-8 md:py-16 w-full min-h-[100vh] box-border">
      {currentQuestion ? (
        <div className="w-full max-w-7xl flex flex-col items-center px-4 md:px-12">
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary mb-12 drop-shadow-lg uppercase tracking-wide bg-secondary rounded-lg px-12 py-8 border-4 border-tertiary shadow-lg w-full max-w-4xl mx-auto">
            {currentQuestion.question}
          </h2>
          <div className="w-full flex justify-center">
            <div className="w-full max-w-6xl grid grid-cols-2 gap-12 bg-board-accent rounded-2xl p-14 shadow-2xl border-4 border-tertiary min-h-[260px] md:min-h-[220px]">
              {currentQuestion.answers.map((_, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-slot text-slot-text font-bold text-2xl md:text-3xl rounded-xl h-24 px-12 border-2 border-slot shadow-inner tracking-widest relative overflow-hidden min-w-[160px]"
                >
                  <span className="mx-auto text-slot-number text-4xl md:text-5xl font-extrabold drop-shadow select-none flex-1 flex items-center justify-center cursor-pointer">
                    {idx + 1}
                  </span>
                  {/* Answer hidden, slot only */}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-lg mt-4">No question selected.</p>
      )}
    </div>
  );
};

export default Game;
