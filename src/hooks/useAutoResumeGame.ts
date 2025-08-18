import { useEffect } from "react";
import { getStoredGameCode, loadPersistedGame } from "@/lib/persistence";
import { useGameStore } from "@/store/useGameStore";

// Automatically attempts to load a persisted game if store is empty on mount.
export const useAutoResumeGame = () => {
  const hasData = useGameStore(
    (s) => !!s.team1 && !!s.team2 && s.questions.length > 0
  );
  const gameCode = useGameStore((s) => s.gameCode);

  useEffect(() => {
    if (hasData || gameCode) return;
    const code = getStoredGameCode();
    if (!code || code.length !== 4) return;
    // Fire and forget; UI will update when state loads
    loadPersistedGame(code).catch(() => {
      // Silent: user can still manually enter code on Home
    });
  }, [hasData, gameCode]);
};

export default useAutoResumeGame;
