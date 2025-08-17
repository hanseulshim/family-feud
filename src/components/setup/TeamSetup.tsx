import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGameStore } from "@/store/useGameStore";
import FileUpload from "./FileUpload";
import QuestionList from "./QuestionList";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import type { Question } from "@/store/types";
import { broadcastState } from "@/hooks/useRealtimeGame";

const TeamSetup = () => {
  const {
    team1: contextTeam1,
    team2: contextTeam2,
    setTeam1,
    setTeam2,
    setQuestions,
    questions,
  } = useGameStore();
  const [team1, setTeam1Local] = useState(contextTeam1);
  const [team2, setTeam2Local] = useState(contextTeam2);
  const [localQuestions, setLocalQuestions] = useState<Question[]>(questions);
  const navigate = useNavigate();

  useEffect(() => {
    if (contextTeam1 && contextTeam2 && questions.length > 0) {
      navigate("/admin", { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleQuestionsLoaded = (questions: Question[]) => {
    setLocalQuestions(questions);
  };

  const handleStartGame = () => {
    if (team1 && team2 && localQuestions.length > 0) {
      setTeam1(team1);
      setTeam2(team2);
      setQuestions(localQuestions);
      // Defer broadcast until state has been set
      setTimeout(() => broadcastState(), 0);
      navigate("/admin");
    } else {
      alert("Please enter names for both teams and upload questions.");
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
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setTeam1Local(e.target.value);
              }}
              className="max-w-xs"
            />
            <Input
              type="text"
              placeholder="Enter Team 2 Name"
              value={team2}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setTeam2Local(e.target.value);
              }}
              className="max-w-xs"
            />
          </div>
          <div className="mt-4">
            <h2 className="text-lg font-bold mb-2">Upload Questions</h2>
            <p className="text-sm text-muted-foreground mb-2">
              Upload a JSON file with your game questions.
            </p>
            <FileUpload onQuestionsLoaded={handleQuestionsLoaded} />
            <QuestionList questions={localQuestions} />
          </div>
          <Button
            onClick={handleStartGame}
            className="max-w-xs mt-4 self-end"
            disabled={!team1 || !team2 || localQuestions.length === 0}
          >
            Start Game
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default TeamSetup;
