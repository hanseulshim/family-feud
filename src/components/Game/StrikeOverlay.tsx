import { useEffect, useState } from "react";
import { useGameStore } from "@/store/useGameStore";

// Ephemeral strike overlay showing as many X's as current strike count
const StrikeOverlay = () => {
  const strikes = useGameStore((s) => s.strikes);
  const gameFinished = useGameStore((s) => s.gameFinished);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (gameFinished || strikes === 0) {
      setVisible(false);
      return;
    }
    // show overlay when strikes > 0 or increments
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 1200);
    return () => clearTimeout(t);
  }, [strikes, gameFinished]);

  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 flex items-center justify-center z-[200]">
      <div className="flex items-center gap-8">
        {Array.from({ length: strikes }).map((_, i) => (
          <div
            key={i}
            className="animate-[strikeFlash_1.2s_ease-out_forwards] flex items-center justify-center"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="border-8 border-rose-500 text-rose-300 font-black tracking-widest px-10 py-8 rounded-2xl bg-black/40 backdrop-blur-sm shadow-[0_0_0_4px_rgba(255,255,255,0.05),0_0_35px_-4px_rgba(220,38,38,0.55)]">
              <span className="text-[120px] md:text-[150px] leading-none select-none drop-shadow-[0_0_15px_rgba(255,0,0,0.5)]">
                X
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StrikeOverlay;
