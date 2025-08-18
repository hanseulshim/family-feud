import { useGameStore } from "@/store/useGameStore";

const MultiplierIndicator = () => {
  const multiplier = useGameStore((s) => s.pointMultiplier);
  const active = multiplier > 1;
  return (
    <div
      className={`mt-2 mb-4 px-4 py-1.5 rounded-full font-extrabold tracking-wider text-sm shadow-[0_0_0_1px_rgba(0,0,0,0.4),0_4px_12px_-2px_rgba(0,0,0,0.5)] transition-colors
        ${
          active
            ? "bg-amber-500 text-neutral-900 animate-pulse"
            : "bg-neutral-700/70 text-neutral-200"
        }
      `}
    >
      {multiplier}x POINTS
    </div>
  );
};

export default MultiplierIndicator;
