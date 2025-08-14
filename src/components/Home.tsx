import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.svg";
import { useNavigate } from "react-router-dom";
import { useGameStore } from "@/store/useGameStore";

const Home = () => {
  const navigate = useNavigate();
  const hasGame = useGameStore((state) =>
    Boolean(state.team1 && state.team2 && state.questions.length > 0)
  );

  const handleNewGame = () => {
    useGameStore.getState().reset();
    navigate("/setup");
  };

  const handleContinue = () => {
    navigate("/game");
  };

  return (
    <div className="flex flex-col items-center justify-center text-center">
      <img
        src={logo}
        alt="Family Feud Logo"
        className="w-[32rem] h-auto mb-6"
      />
      <div className="flex flex-row gap-4 justify-center">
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
