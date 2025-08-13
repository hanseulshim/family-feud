import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGameContext } from "@/context/GameContext";
import FileUpload from "./FileUpload";
import QuestionList from "./QuestionList";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";

const TeamSetup = () => {
  const [team1, setTeam1] = useState("");
  const [team2, setTeam2] = useState("");
  const navigate = useNavigate();
  const { questions } = useGameContext();

  const handleStartGame = () => {
    if (team1 && team2) {
      navigate("/game");
    } else {
      alert("Please enter names for both teams.");
    }
  };

  return (
    <Card className="w-full max-w-xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl">Team Setup</CardTitle>
        <CardDescription>Enter Team Names</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-6">
          <div className="flex gap-4">
            <Input
              type="text"
              placeholder="Enter Team 1 Name"
              value={team1}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTeam1(e.target.value)
              }
              className="max-w-xs"
            />
            <Input
              type="text"
              placeholder="Enter Team 2 Name"
              value={team2}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setTeam2(e.target.value)
              }
              className="max-w-xs"
            />
          </div>
          <div className="mt-4">
            <h2 className="text-lg font-bold mb-2">Upload Questions</h2>
            <p className="text-sm text-muted-foreground mb-2">
              Upload a JSON file with your game questions.
            </p>
            <FileUpload />
          </div>
          <QuestionList questions={questions} />
          <Button
            onClick={handleStartGame}
            className="max-w-xs mt-4 self-end"
            disabled={!team1 || !team2 || questions.length === 0}
          >
            Start Game
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default TeamSetup;
