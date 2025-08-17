import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.svg";
import { useNavigate } from "react-router-dom";
import { useGameStore } from "@/store/useGameStore";
import { broadcastReset } from "@/hooks/useRealtimeGame";
import { playTheme } from "@/lib/sfx";

const Home = () => {
  const navigate = useNavigate();
  const hasGame = useGameStore((state) =>
    Boolean(state.team1 && state.team2 && state.questions.length > 0)
  );

  const handleNewGame = () => {
    playTheme();
    useGameStore.getState().reset();
    broadcastReset();
    navigate("/setup");
  };

  const handleContinue = () => {
    playTheme();
    navigate("/game");
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-primary/75 rounded-2xl shadow-2xl p-12 flex flex-col items-center transition-transform duration-300 hover:scale-[1.02] hover:-translate-y-1">
      <img
        src={logo}
        alt="Family Feud Logo"
        className="w-[40rem] max-w-full h-auto mb-10"
      />
      <div className="flex flex-row gap-6 justify-center">
        <Button onClick={handleNewGame} variant="secondary">
          Start New Game
        </Button>
        {hasGame && (
          <Button onClick={handleContinue} variant="secondary">
            Continue Existing Game
          </Button>
        )}
      </div>
    </div>
  );
};

export default Home;
