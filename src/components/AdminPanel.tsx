import { useState } from "react";
import { useGameStore } from "@/store/useGameStore";
import { currentQuestionSelector } from "@/store/selectors";

const AdminPanel = () => {
  const {
    score1,
    score2,
    updateScore,
    currentTeam,
    setCurrentTeam,
    nextRound,
  } = useGameStore();
  const currentQuestion = useGameStore(currentQuestionSelector);

  // Track which answers are revealed for this round
  const [revealed, setRevealed] = useState<boolean[]>(
    currentQuestion ? Array(currentQuestion.answers.length).fill(false) : []
  );

  // Track strikes for the round
  const [strikes, setStrikes] = useState<number>(0);

  if (!currentQuestion) return <div>No question loaded.</div>;

  const handleReveal = (idx: number) => {
    setRevealed((prev) => {
      const copy = [...prev];
      copy[idx] = !copy[idx];
      return copy;
    });
  };

  const handleStrike = () => setStrikes((s) => Math.min(s + 1, 3));
  const handleUndoStrike = () => setStrikes((s) => Math.max(s - 1, 0));

  const handleAwardPoints = (team: "team1" | "team2", points: number) => {
    updateScore(team, points);
  };

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Admin Panel</h2>
      <div className="mb-6">
        <div className="font-semibold mb-2">Question:</div>
        <div className="bg-secondary text-primary rounded p-4 text-lg mb-4">
          {currentQuestion.question}
        </div>
        <div className="grid grid-cols-2 gap-4">
          {currentQuestion.answers.map((ans, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <button
                className={`px-4 py-2 rounded font-bold border-2 ${
                  revealed[idx]
                    ? "bg-success text-white border-success"
                    : "bg-slot text-slot-text border-slot"
                }`}
                onClick={() => handleReveal(idx)}
              >
                {revealed[idx] ? ans.answer + " (" + ans.points + ")" : idx + 1}
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="mb-6">
        <div className="font-semibold mb-2">Strikes:</div>
        <div className="flex items-center gap-2">
          {[...Array(strikes)].map((_, i) => (
            <span key={i} className="text-danger text-3xl font-black">
              X
            </span>
          ))}
          <button
            className="bg-danger text-white px-3 py-1 rounded"
            onClick={handleStrike}
            disabled={strikes >= 3}
          >
            +
          </button>
          <button
            className="bg-info text-white px-3 py-1 rounded"
            onClick={handleUndoStrike}
            disabled={strikes === 0}
          >
            -
          </button>
        </div>
      </div>
      <div className="mb-6">
        <div className="font-semibold mb-2">Award Points:</div>
        <div className="flex gap-4">
          <button
            className="bg-success text-white px-4 py-2 rounded"
            onClick={() => handleAwardPoints("team1", 10)}
          >
            +10 to Team 1 (Current: {score1})
          </button>
          <button
            className="bg-success text-white px-4 py-2 rounded"
            onClick={() => handleAwardPoints("team2", 10)}
          >
            +10 to Team 2 (Current: {score2})
          </button>
        </div>
      </div>
      <div className="mb-6">
        <div className="font-semibold mb-2">Current Team:</div>
        <div className="flex gap-4">
          <button
            className={`px-4 py-2 rounded border-2 ${
              currentTeam === "team1"
                ? "bg-primary text-white"
                : "bg-board-accent text-primary"
            }`}
            onClick={() => setCurrentTeam("team1")}
          >
            Team 1
          </button>
          <button
            className={`px-4 py-2 rounded border-2 ${
              currentTeam === "team2"
                ? "bg-primary text-white"
                : "bg-board-accent text-primary"
            }`}
            onClick={() => setCurrentTeam("team2")}
          >
            Team 2
          </button>
        </div>
      </div>
      <div>
        <button
          className="bg-tertiary text-white px-6 py-2 rounded"
          onClick={nextRound}
        >
          Next Round
        </button>
      </div>
    </div>
  );
};

export default AdminPanel;
