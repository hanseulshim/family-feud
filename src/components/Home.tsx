import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.svg";
import { useNavigate } from "react-router-dom";
import { useGameStore } from "@/store/useGameStore";
import { broadcastReset } from "@/hooks/useRealtimeGame";
import { loadPersistedGame, getStoredGameCode } from "@/lib/persistence";
import { playTheme } from "@/lib/sfx";
import { useState, useEffect, useCallback } from "react";
import { Input } from "./ui/input";

const Home = () => {
  const navigate = useNavigate();
  const hasGame = useGameStore((state) =>
    Boolean(state.team1 && state.team2 && state.questions.length > 0)
  );
  const [resumeCode, setResumeCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stored = getStoredGameCode();

  const handleResumeByCode = useCallback(
    async (codeOverride?: string) => {
      const code = (codeOverride || resumeCode).trim();
      setError(null);
      if (!code || code.length !== 4) return;
      try {
        setLoading(true);
        await loadPersistedGame(code);
        navigate("/game");
      } catch {
        setError("Code not found");
      } finally {
        setLoading(false);
      }
    },
    [resumeCode, navigate]
  );

  // Only run on mount or when stored/hasGame changes so user can edit the input.
  useEffect(() => {
    if (stored && !hasGame) setResumeCode(stored);
    const params = new URLSearchParams(window.location.search);
    const p = params.get("code");
    if (p && /^\d{4}$/.test(p)) {
      setResumeCode(p);
      if (!hasGame) {
        // attempt auto-resume once
        (async () => {
          try {
            await loadPersistedGame(p);
            navigate("/game");
          } catch {
            /* ignore */
          }
        })();
      }
    }
  }, [stored, hasGame, navigate]);

  const handleNewGame = () => {
    useGameStore.getState().reset();
    broadcastReset();
    playTheme();
    navigate("/setup");
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-primary/75 rounded-2xl shadow-2xl p-12 flex flex-col items-center transition-transform duration-300 hover:scale-[1.02] hover:-translate-y-1">
      <img
        src={logo}
        alt="Family Feud Logo"
        className="w-[40rem] max-w-full h-auto mb-10"
      />
      <div className="flex flex-row gap-6 justify-center flex-wrap items-stretch">
        <Button onClick={handleNewGame} variant="secondary" className="h-10">
          Start New Game
        </Button>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Game Code"
            maxLength={4}
            value={resumeCode}
            onChange={(e) => {
              setResumeCode(e.target.value.replace(/\D/g, "").slice(0, 4));
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && resumeCode.length === 4 && !loading) {
                void handleResumeByCode();
              }
            }}
            className="w-24 h-10 text-center tracking-widest font-mono"
          />
          <Button
            variant="secondary"
            disabled={resumeCode.length !== 4 || loading}
            onClick={() => void handleResumeByCode()}
            className="h-10"
          >
            {loading ? "Loading..." : "Resume"}
          </Button>
          {error && <span className="text-xs text-red-300 ml-2">{error}</span>}
        </div>
      </div>
    </div>
  );
};

export default Home;
