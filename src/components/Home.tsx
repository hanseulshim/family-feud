import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.svg";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center text-center">
      <img
        src={logo}
        alt="Family Feud Logo"
        className="w-[32rem] h-auto mb-6"
      />
      <Button
        onClick={() => navigate("/setup")}
        variant="secondary"
        className="font-bold"
      >
        Start Game
      </Button>
    </div>
  );
};

export default Home;
