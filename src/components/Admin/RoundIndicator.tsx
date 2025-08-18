import { useGameStore } from "@/store/useGameStore";

export const RoundIndicator = () => {
  const { round, questions } = useGameStore();
  const total = questions.length;
  if (!total) return null;
  return (
    <div className="text-xs font-semibold tracking-wider text-neutral-300 bg-neutral-800/80 border border-neutral-600 rounded px-2 py-1">
      Round {Math.min(round, total)} / {total}
    </div>
  );
};
