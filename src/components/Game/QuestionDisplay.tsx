import { useGameStore } from "@/store/useGameStore";
import FlipCard from "@/components/shared/FlipCard";

interface QuestionDisplayProps {
  question: string;
}

const QuestionDisplay = ({ question }: QuestionDisplayProps) => {
  const isQuestionVisible = useGameStore((s) => s.isQuestionVisible);
  const round = useGameStore((s) => s.round);

  const frontCard = (
    <div
      className={`absolute inset-0 flex items-center justify-center px-8 rounded-lg border-4 bg-secondary border-tertiary shadow-white/40 transition-shadow duration-500 ${
        isQuestionVisible
          ? "shadow-lg"
          : "shadow-[0_0_10px_rgba(255,255,255,0.35),0_0_25px_rgba(255,255,255,0.25)]"
      }`}
    >
      <h2
        className={`text-4xl md:text-5xl font-extrabold uppercase tracking-wide text-primary whitespace-pre-line text-center transition-opacity duration-300 ${
          isQuestionVisible ? "opacity-0" : "opacity-100"
        }`}
      >
        Question {round}
      </h2>
    </div>
  );

  const backCard = (
    <div
      className={`absolute inset-0 flex items-center justify-center px-8 rounded-lg border-4 bg-secondary border-tertiary shadow-white/40 transition-shadow duration-500 ${
        isQuestionVisible
          ? "shadow-[0_0_18px_rgba(255,255,200,0.55),0_0_40px_rgba(255,255,200,0.35),0_0_65px_rgba(255,255,200,0.25)]"
          : "shadow-lg"
      }`}
    >
      <h2
        className={`text-3xl md:text-4xl font-extrabold uppercase tracking-wide text-primary whitespace-pre-line text-center transition-opacity duration-300 ${
          isQuestionVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        {question}
      </h2>
    </div>
  );

  return (
    <div
      className="w-full max-w-4xl mx-auto -mt-4 mb-10"
      aria-live="polite"
      aria-atomic="true"
    >
      <FlipCard
        flipped={isQuestionVisible}
        className="w-full h-32 md:h-40"
        // inner wrappers contain absolute positioning already
        front={frontCard}
        back={backCard}
      />
    </div>
  );
};

export default QuestionDisplay;
