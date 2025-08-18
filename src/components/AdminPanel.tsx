import { useState } from "react";
import { useGameStore } from "@/store/useGameStore";
import { currentQuestionSelector } from "@/store/selectors";
import { useRealtimeGame } from "@/hooks/useRealtimeGame";
import { useAutoResumeGame } from "@/hooks/useAutoResumeGame";
import { TeamScoreboard } from "./Admin/TeamScoreboard";
import { ViewerToggle } from "./Admin/ViewerToggle";
import { AnswerGrid } from "./Admin/AnswerGrid";
import { StrikesPanel } from "./Admin/StrikesPanel";
import { RoundPointsPanel } from "./Admin/RoundPointsPanel";
import { ProgressPanel } from "./Admin/ProgressPanel";
import { toggleMute, isMuted, toggleTheme, isThemePlaying } from "@/lib/sfx";
import { MultiplierPanel } from "./Admin/MultiplierPanel";
import { useEffect, useState as useReactState } from "react";
import { storeGameCode } from "@/lib/persistence";

const AdminPanel = () => {
  useRealtimeGame(true);
  useAutoResumeGame();
  const currentQuestion = useGameStore(currentQuestionSelector);
  const [muted, setMuted] = useState(isMuted());
  const [themeOn, setThemeOn] = useState(isThemePlaying());
  const gameCode = useGameStore((s) => s.gameCode);
  const lastSavedAt = useGameStore((s) => s.lastSavedAt);
  const [copied, setCopied] = useReactState(false);

  // ensure code persisted locally if admin reloads
  useEffect(() => {
    if (gameCode) storeGameCode(gameCode);
  }, [gameCode]);

  const handleToggleMute = () => {
    toggleMute();
    const next = isMuted();
    if (!next) {
      /* no auto theme play on unmute */
    }
    setMuted(next);
  };
  const handleToggleTheme = () => {
    toggleTheme();
    setThemeOn(isThemePlaying());
  };

  if (!currentQuestion) {
    return (
      <div className="w-full max-w-[1600px] flex items-center justify-center bg-neutral-900 text-neutral-100 py-12 px-6">
        <div className="max-w-md text-center space-y-4">
          <h2 className="text-2xl font-semibold tracking-wide">
            Control Board
          </h2>
          <p className="text-neutral-300 text-sm">
            No game data loaded. Start a game on the setup page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1600px] bg-neutral-900 text-neutral-100 py-8 px-5">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-3xl font-extrabold tracking-wide flex items-center gap-4">
              Control Board
              {gameCode && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(gameCode).then(() => {
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1200);
                      });
                    }}
                    className="text-base font-mono px-3 py-1 rounded bg-neutral-800 border border-neutral-600 tracking-widest cursor-pointer hover:bg-neutral-700 transition"
                    title="Copy game code"
                  >
                    {gameCode}
                  </button>
                  <span className="text-xs text-neutral-400 min-w-[70px]">
                    {copied
                      ? "Copied"
                      : lastSavedAt
                      ? `Saved ${Math.max(
                          0,
                          Math.floor((Date.now() - lastSavedAt) / 1000)
                        )}s ago`
                      : "Saving..."}
                  </span>
                </div>
              )}
            </h1>
            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleTheme}
                aria-label={themeOn ? "Pause theme music" : "Play theme music"}
                title={themeOn ? "Pause theme" : "Play theme"}
                className="p-2 rounded-md border border-neutral-600/60 bg-neutral-800/70 hover:bg-neutral-700/70 text-neutral-300 hover:text-neutral-100 transition focus:outline-none focus:ring-2 focus:ring-neutral-400/50 cursor-pointer"
              >
                {themeOn ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-5 h-5"
                  >
                    <path d="M6.75 5.25a.75.75 0 0 1 .75.75v12a.75.75 0 0 1-1.5 0v-12a.75.75 0 0 1 .75-.75Zm9.75.75a.75.75 0 0 0-1.5 0v12a.75.75 0 0 0 1.5 0v-12Z" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-5 h-5"
                  >
                    <path d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l11.54 6.347c1.295.712 1.295 2.574 0 3.286L7.279 19.99C6.029 20.677 4.5 19.773 4.5 18.347V5.653Z" />
                  </svg>
                )}
              </button>
              <button
                onClick={handleToggleMute}
                aria-label={muted ? "Unmute audio" : "Mute audio"}
                title={muted ? "Unmute audio" : "Mute audio"}
                className="p-2 rounded-md border border-neutral-600/60 bg-neutral-800/70 hover:bg-neutral-700/70 text-neutral-300 hover:text-neutral-100 transition focus:outline-none focus:ring-2 focus:ring-neutral-400/50 cursor-pointer"
              >
                {muted ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-5 h-5"
                  >
                    <path d="M16.5 12a4.5 4.5 0 0 0-4.5-4.5v9a4.5 4.5 0 0 0 4.5-4.5Zm-4.5-7.5a7.5 7.5 0 0 1 7.5 7.5 7.47 7.47 0 0 1-1.803 4.882l1.661 1.661a.75.75 0 1 1-1.06 1.06l-18-18a.75.75 0 0 1 1.06-1.06l5.159 5.159L12 4.5Zm-1.5 5.439 4.061 4.061A3 3 0 0 1 10.5 12v-2.061Z" />
                    <path d="M8.25 8.25v7.5H5.118a.75.75 0 0 1-.53-.22L2.47 15.41a.75.75 0 0 1-.22-.53V9.12a.75.75 0 0 1 .22-.53l2.118-2.118a.75.75 0 0 1 .53-.22H8.25Z" />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-5 h-5"
                  >
                    <path d="M12 4.5a.75.75 0 0 0-1.28-.53L7.94 6.75H5.118a.75.75 0 0 0-.53.22L2.47 9.088a.75.75 0 0 0-.22.53v4.764c0 .199.079.389.22.53l2.118 2.118c.141.141.331.22.53.22H7.94l2.78 2.78A.75.75 0 0 0 12 19.5v-15Z" />
                    <path d="M16.5 12a4.5 4.5 0 0 0-4.5-4.5v1.5a3 3 0 0 1 3 3 3 3 0 0 1-3 3v1.5a4.5 4.5 0 0 0 4.5-4.5Z" />
                    <path d="M12 5.25v1.5a5.25 5.25 0 0 1 0 10.5v1.5a6.75 6.75 0 0 0 0-13.5Z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="md:col-span-2">
              <TeamScoreboard />
            </div>
            <ViewerToggle />
          </div>
        </header>
        <section className="rounded-xl border border-neutral-700/60 bg-neutral-800/60 p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_4px_20px_-5px_rgba(0,0,0,0.6)] space-y-6">
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            <div className="flex-1 space-y-4">
              <AnswerGrid />
            </div>
            <div className="w-full md:w-64 space-y-6">
              <StrikesPanel />
              <MultiplierPanel />
              <RoundPointsPanel />
              <ProgressPanel />
            </div>
          </div>
        </section>
        <footer className="pt-2 text-center text-neutral-500 text-[10px] tracking-widest uppercase">
          Family Feud Control Board
        </footer>
      </div>
    </div>
  );
};

export default AdminPanel;
