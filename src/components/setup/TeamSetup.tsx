import { useState } from "react";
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
import {
  generateUniqueCode,
  persistGameState,
  storeGameCode,
} from "@/lib/persistence";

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

  const handleQuestionsLoaded = (questions: Question[]) => {
    setLocalQuestions(questions);
  };

  const [creating, setCreating] = useState(false);
  const [code, setCode] = useState<string | null>(null);

  const handleStartGame = async () => {
    if (!(team1 && team2 && localQuestions.length > 0)) {
      alert("Please enter names for both teams and upload questions.");
      return;
    }
    try {
      setCreating(true);
      const gameCode = await generateUniqueCode();
      setTeam1(team1);
      setTeam2(team2);
      setQuestions(localQuestions);
      useGameStore.getState().setGameCode(gameCode);
      storeGameCode(gameCode);
      // allow store to update before broadcasting/persisting
      setTimeout(async () => {
        broadcastState();
        await persistGameState({ gameCode, version: 1 });
      }, 0);
      setCode(gameCode);
      navigate("/admin");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      alert(msg || "Failed to start game");
    } finally {
      setCreating(false);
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
          <div className="flex items-center gap-4 justify-end">
            {code && (
              <div className="text-sm font-mono px-3 py-1 rounded bg-neutral-800 text-neutral-200 border border-neutral-700">
                Code: {code}
              </div>
            )}
            <Button
              onClick={handleStartGame}
              className="max-w-xs mt-4"
              disabled={
                !team1 || !team2 || localQuestions.length === 0 || creating
              }
            >
              {creating ? "Creating..." : "Start Game"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TeamSetup;
