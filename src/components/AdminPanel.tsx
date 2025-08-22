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
import {
  toggleMute,
  isMuted,
  toggleTheme,
  isThemePlaying,
  playStrike,
} from "@/lib/sfx";
import { MultiplierPanel } from "./Admin/MultiplierPanel";
import { useEffect, useState as useReactState } from "react";
import { storeGameCode } from "@/lib/persistence";
import { FastMoneyGrid } from "./Admin/FastMoneyGrid";
import { FmTimerPanel } from "./Admin/FmTimerPanel";
import {
  FiPlay,
  FiPause,
  FiVolume2,
  FiVolumeX,
  FiXCircle,
} from "react-icons/fi";

const AdminPanel = () => {
  useRealtimeGame(true);
  useAutoResumeGame();
  const currentQuestion = useGameStore(currentQuestionSelector);
  const [muted, setMuted] = useState(isMuted());
  const [themeOn, setThemeOn] = useState(isThemePlaying());
  const gameCode = useGameStore((s) => s.gameCode);
  const lastSavedAt = useGameStore((s) => s.lastSavedAt);
  const [copied, setCopied] = useReactState(false);
  const isFastMoney = useGameStore((s) => s.isFastMoney);
  const fmMode = useGameStore((s) => s.fmViewerMode || "timer");
  const fast = useGameStore((s) => s.fastQuestions || []);
  const round = useGameStore((s) => s.round);
  const responses = useGameStore((s) => s.fmResponses || []);
  const vis = useGameStore((s) => s.fmAnswerVisible || []);
  const awardedIdx = useGameStore((s) => s.fmAwardedIdx || []);
  const revealAndAward = useGameStore((s) => s.revealAndAwardFmAt!);
  const fmPlayer = useGameStore((s) => s.fmPlayer || 1);
  const setFmPlayer = useGameStore((s) => s.setFmPlayer!);
  const toggleVis = useGameStore((s) => s.toggleFmAnswerVisibleAt!);
  const setFmViewerMode = useGameStore((s) => s.setFmViewerMode!);
  // New actions for zeroing or clearing awards
  const setFmAwardPointsAt = useGameStore((s) => s.setFmAwardPointsAt!);
  const clearFmAwardAt = useGameStore((s) => s.clearFmAwardAt!);
  const setAnswersVisible = useGameStore((s) => s.setFmAnswersVisible!);
  const answersVisible = useGameStore((s) => s.fmAnswersVisible ?? true);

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

  // Derive current FM index
  const fmIndex = Math.max(0, Math.min((fast.length || 1) - 1, round - 1));
  const fmQ = fast[fmIndex];
  const fmR = responses[fmIndex] || {};
  const fmVisRow = vis[fmIndex] || {};
  const fmIdxRow = awardedIdx[fmIndex] || {};

  return (
    <div className="w-full max-w-[1600px] bg-neutral-900 text-neutral-100 py-4 px-3 md:py-8 md:px-5">
      <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">
        <header className="space-y-4 md:space-y-6">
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
                className="p-2.5 rounded-md border border-neutral-600/60 bg-neutral-800/70 hover:bg-neutral-700/70 text-neutral-300 hover:text-neutral-100 transition focus:outline-none focus:ring-2 focus:ring-neutral-400/50 cursor-pointer"
              >
                {themeOn ? (
                  <FiPause className="w-5 h-5" />
                ) : (
                  <FiPlay className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={handleToggleMute}
                aria-label={muted ? "Unmute audio" : "Mute audio"}
                title={muted ? "Unmute audio" : "Mute audio"}
                className="p-2.5 rounded-md border border-neutral-600/60 bg-neutral-800/70 hover:bg-neutral-700/70 text-neutral-300 hover:text-neutral-100 transition focus:outline-none focus:ring-2 focus:ring-neutral-400/50 cursor-pointer"
              >
                {muted ? (
                  <FiVolumeX className="w-5 h-5" />
                ) : (
                  <FiVolume2 className="w-5 h-5" />
                )}
              </button>
              {/* Wrong buzzer */}
              <button
                onClick={() => playStrike()}
                aria-label="Play wrong buzzer"
                title="Wrong buzzer"
                className="p-2.5 rounded-md border border-red-700/60 bg-red-900/60 hover:bg-red-800/70 text-red-200 hover:text-red-100 transition focus:outline-none focus:ring-2 focus:ring-red-400/40 cursor-pointer"
              >
                <FiXCircle className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="grid gap-4 md:gap-6 md:grid-cols-3">
            {!isFastMoney && (
              <div className="md:col-span-2">
                <TeamScoreboard />
              </div>
            )}
            {!isFastMoney && <ViewerToggle />}
          </div>
        </header>
        <section className="rounded-xl border border-neutral-700/60 bg-neutral-800/60 p-4 md:p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.05),0_4px_20px_-5px_rgba(0,0,0,0.6)] space-y-4 md:space-y-6">
          <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-6">
            <div className="flex-1 space-y-4">
              {!isFastMoney && <AnswerGrid />}

              {/* Always-visible FM toggle row; add Show Answers button only in Question View */}
              {isFastMoney && (
                <div className="flex items-center justify-end gap-3">
                  <div className="inline-flex rounded-md overflow-hidden border border-neutral-600">
                    <button
                      type="button"
                      onClick={() => setFmViewerMode("answers")}
                      className={`px-3 py-1.5 text-xs uppercase tracking-wider cursor-pointer ${
                        fmMode === "answers"
                          ? "bg-amber-600/30 text-amber-100"
                          : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                      }`}
                      title="Show Question View"
                    >
                      Question View
                    </button>
                    <button
                      type="button"
                      onClick={() => setFmViewerMode("timer")}
                      className={`px-3 py-1.5 text-xs uppercase tracking-wider cursor-pointer border-l border-neutral-600 ${
                        fmMode === "timer"
                          ? "bg-amber-600/30 text-amber-100"
                          : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                      }`}
                      title="Show Answer Input"
                    >
                      Answer Input
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAnswersVisible(!answersVisible)}
                    className={`px-3 py-1.5 rounded border text-xs uppercase tracking-wider cursor-pointer ${
                      answersVisible
                        ? "bg-emerald-900/40 border-emerald-600 text-emerald-200"
                        : "bg-neutral-800 border-neutral-600 text-neutral-300"
                    }`}
                    title="Toggle visibility of answers on the viewer"
                  >
                    {answersVisible ? "Hide Answers Area" : "Show Answers Area"}
                  </button>
                </div>
              )}

              {isFastMoney && fmMode === "timer" && <FastMoneyGrid />}
              {isFastMoney && fmMode === "answers" && (
                <div className="rounded-lg border border-amber-700/40 bg-amber-900/20 p-3 md:p-4 space-y-3 md:space-y-4">
                  {/* Larger question text */}
                  <div className="text-2xl md:text-3xl font-extrabold text-neutral-100">
                    <span className="text-neutral-400 mr-3 text-base md:text-lg align-middle">
                      {fmIndex + 1}.
                    </span>
                    <span className="align-middle">
                      {fmQ?.question || "Fast Money"}
                    </span>
                  </div>
                  <div className="grid grid-cols-12 gap-3 items-start">
                    {/* Player 1 column */}
                    <div className="col-span-12 md:col-span-6">
                      <div className="text-xs uppercase tracking-wider text-amber-300 mb-1">
                        Player 1
                      </div>
                      {/* Answer box */}
                      <div className="flex-1 px-3 py-2 rounded bg-neutral-900 border text-lg text-center min-h-[48px] border-neutral-600 text-neutral-100">
                        {fmR.p1 || ""}
                      </div>
                      {/* Full-width button row below answer */}
                      <div className="mt-2 grid grid-cols-3 gap-2 w-full">
                        <button
                          type="button"
                          onClick={() => {
                            /* no mode change needed */ toggleVis(fmIndex, 1);
                          }}
                          className={`px-3 py-2 rounded border text-xs uppercase tracking-wider cursor-pointer ${
                            fmVisRow.p1
                              ? "bg-emerald-900/40 border-emerald-600 text-emerald-200"
                              : "bg-neutral-800 border-neutral-600 text-neutral-300"
                          }`}
                          title={
                            fmVisRow.p1 ? "Hide from viewer" : "Show on viewer"
                          }
                        >
                          {fmVisRow.p1 ? "Hide" : "Show"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFmViewerMode("answers");
                            setFmAwardPointsAt(fmIndex, 1, 0);
                          }}
                          className="w-full px-3 py-2 rounded border text-xs uppercase tracking-wider cursor-pointer bg-neutral-800 border-neutral-600 text-neutral-300 hover:bg-neutral-700"
                          title="Set Player 1 points to 0"
                        >
                          0
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFmViewerMode("answers");
                            clearFmAwardAt(fmIndex, 1);
                          }}
                          className="w-full px-3 py-2 rounded border text-xs uppercase tracking-wider cursor-pointer bg-neutral-800 border-neutral-600 text-neutral-300 hover:bg-neutral-700"
                          title="Clear Player 1 award"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    {/* Player 2 column */}
                    <div className="col-span-12 md:col-span-6">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="text-xs uppercase tracking-wider text-amber-300">
                          Player 2
                        </div>
                        {fmR.p2Duplicate && (
                          <div className="text-[10px] px-1.5 py-0.5 rounded bg-red-900/40 border border-red-700/50 text-red-200">
                            Duplicate
                          </div>
                        )}
                      </div>
                      {/* Answer box */}
                      <div
                        className={`flex-1 px-3 py-2 rounded bg-neutral-900 border text-lg text-center min-h-[48px] ${
                          fmR.p2Duplicate
                            ? "border-red-500/70 text-neutral-100"
                            : "border-neutral-600 text-neutral-100"
                        }`}
                      >
                        {fmR.p2 || ""}
                      </div>
                      {/* Full-width button row below answer */}
                      <div className="mt-2 grid grid-cols-3 gap-2 w-full">
                        <button
                          type="button"
                          onClick={() => {
                            /* no mode change needed */ toggleVis(fmIndex, 2);
                          }}
                          className={`px-3 py-2 rounded border text-xs uppercase tracking-wider cursor-pointer ${
                            fmVisRow.p2
                              ? "bg-emerald-900/40 border-emerald-600 text-emerald-200"
                              : "bg-neutral-800 border-neutral-600 text-neutral-300"
                          }`}
                          title={
                            fmVisRow.p2 ? "Hide from viewer" : "Show on viewer"
                          }
                        >
                          {fmVisRow.p2 ? "Hide" : "Show"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFmViewerMode("answers");
                            setFmAwardPointsAt(fmIndex, 2, 0);
                          }}
                          className="w-full px-3 py-2 rounded border text-xs uppercase tracking-wider cursor-pointer bg-neutral-800 border-neutral-600 text-neutral-300 hover:bg-neutral-700"
                          title="Set Player 2 points to 0"
                        >
                          0
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setFmViewerMode("answers");
                            clearFmAwardAt(fmIndex, 2);
                          }}
                          className="w-full px-3 py-2 rounded border text-xs uppercase tracking-wider cursor-pointer bg-neutral-800 border-neutral-600 text-neutral-300 hover:bg-neutral-700"
                          title="Clear Player 2 award"
                        >
                          Clear
                        </button>
                      </div>
                    </div>
                  </div>
                  {/* Canonical answers with points */}
                  {fmQ?.answers?.length ? (
                    <div className="pt-4">
                      <div className="text-xs uppercase tracking-wider text-amber-300">
                        Answers & Points
                      </div>
                      <div className="mt-2 divide-y divide-neutral-800 rounded-lg border border-neutral-700/60 bg-neutral-900/40">
                        {fmQ.answers.map((a, idx) => {
                          const selP1 = fmIdxRow.p1 === idx;
                          const selP2 = fmIdxRow.p2 === idx;
                          const handleAward = () => {
                            const target: 1 | 2 = fmPlayer;
                            const pts =
                              target === 2 && fmR.p2Duplicate ? 0 : a.points;
                            revealAndAward(fmIndex, target, idx, pts);
                          };
                          return (
                            <div
                              key={idx}
                              className={`w-full grid grid-cols-12 gap-2 px-3 py-2 items-center ${
                                selP1 || selP2 ? "bg-neutral-800/70" : ""
                              }`}
                            >
                              <div className="col-span-9 flex items-center gap-3 text-neutral-100">
                                <span className="w-6 h-6 text-[11px] font-black rounded bg-neutral-800 border border-neutral-700 flex items-center justify-center text-neutral-300">
                                  {idx + 1}
                                </span>
                                <span className="font-semibold">
                                  {a.answer}
                                </span>
                                {(selP1 || selP2) && (
                                  <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-amber-900/40 border border-amber-700/50 text-amber-200">
                                    {selP1 ? "P1" : "P2"}
                                  </span>
                                )}
                              </div>
                              <div className="col-span-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFmViewerMode("answers");
                                    handleAward();
                                  }}
                                  className="inline-flex items-center justify-center min-w-[64px] px-2 py-1.5 rounded border border-amber-700/60 bg-amber-900/30 hover:bg-amber-900/50 text-amber-200 font-extrabold tabular-nums cursor-pointer"
                                  title={`Award ${a.points} to ${
                                    fmPlayer === 1 ? "P1" : "P2"
                                  }`}
                                >
                                  {a.points}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {/* Move P1/P2 toggle below answers & points */}
                      <div className="mt-3 flex items-center justify-end gap-2">
                        <span className="text-[10px] text-neutral-300 uppercase tracking-wider">
                          Award to:
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setFmPlayer(1)}
                            className={`px-2 py-0.5 rounded text-[10px] border cursor-pointer ${
                              fmPlayer === 1
                                ? "bg-amber-600/30 border-amber-500 text-amber-100"
                                : "bg-neutral-800 border-neutral-600 text-neutral-300"
                            }`}
                          >
                            P1
                          </button>
                          <button
                            type="button"
                            onClick={() => setFmPlayer(2)}
                            className={`px-2 py-0.5 rounded text-[10px] border cursor-pointer ${
                              fmPlayer === 2
                                ? "bg-amber-600/30 border-amber-500 text-amber-100"
                                : "bg-neutral-800 border-neutral-600 text-neutral-300"
                            }`}
                          >
                            P2
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
            <div className="w-full md:w-72 space-y-4 md:space-y-6">
              {/* Hide strikes in Fast Money, put timer panel here */}
              {!isFastMoney && <StrikesPanel />}
              {isFastMoney && <FmTimerPanel />}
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
