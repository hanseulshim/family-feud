import { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useGameStore } from "@/store/useGameStore";
import { debouncePersist } from "@/lib/persistence";

export interface GameSnapshot {
  version: number;
  gameCode?: string | null;
  team1: string;
  team2: string;
  score1: number;
  score2: number;
  round: number;
  questions: ReturnType<typeof useGameStore.getState>["questions"];
  fastQuestions?: ReturnType<typeof useGameStore.getState>["fastQuestions"];
  isFastMoney?: boolean;
  currentTeam: "team1" | "team2";
  isQuestionVisible: boolean;
  revealed: boolean[];
  strikes: number;
  roundAwarded: boolean;
  gameFinished: boolean;
  pointMultiplier: number; // added
  fmTimer?: ReturnType<typeof useGameStore.getState>["fmTimer"];
  fmResponses?: ReturnType<typeof useGameStore.getState>["fmResponses"];
  // Legacy
  fmViewerMode?: ReturnType<typeof useGameStore.getState>["fmViewerMode"];
  fmAnswerVisible?: ReturnType<typeof useGameStore.getState>["fmAnswerVisible"];
  fmAwarded?: ReturnType<typeof useGameStore.getState>["fmAwarded"];
  fmAwardedIdx?: ReturnType<typeof useGameStore.getState>["fmAwardedIdx"];
  // New visibility flags
  fmAnswersVisible?: boolean;
  fmTimerVisible?: boolean;
}

let channel: ReturnType<typeof supabase.channel> | null = null;
let sharedVersion = 0; // global incrementing version

const getChannel = (code: string | null) => {
  const name = code ? `game-${code}` : "game"; // fallback if no code yet
  if (!channel || channel.topic !== name) {
    channel = supabase.channel(name);
  }
  return channel;
};

// Loosen: allow broadcasting when we at least have regular or fast questions
const hasData = () => {
  const s = useGameStore.getState();
  const haveQs =
    (s.questions?.length || 0) > 0 || (s.fastQuestions?.length || 0) > 0;
  return haveQs; // no longer require team names for realtime
};

const buildSnapshot = (): GameSnapshot => {
  const s = useGameStore.getState();
  return {
    version: ++sharedVersion,
    gameCode: s.gameCode,
    team1: s.team1,
    team2: s.team2,
    score1: s.score1,
    score2: s.score2,
    round: s.round,
    questions: s.questions,
    fastQuestions: s.fastQuestions,
    isFastMoney: s.isFastMoney,
    currentTeam: s.currentTeam,
    isQuestionVisible: s.isQuestionVisible,
    revealed: s.revealed,
    strikes: s.strikes,
    roundAwarded: s.roundAwarded,
    gameFinished: s.gameFinished,
    pointMultiplier: s.pointMultiplier,
    fmTimer: s.fmTimer,
    fmResponses: s.fmResponses,
    fmViewerMode: s.fmViewerMode,
    fmAnswerVisible: s.fmAnswerVisible,
    fmAwarded: s.fmAwarded,
    fmAwardedIdx: s.fmAwardedIdx,
    fmAnswersVisible: s.fmAnswersVisible,
    fmTimerVisible: s.fmTimerVisible,
  } as GameSnapshot;
};

export const broadcastState = () => {
  if (!hasData()) return;
  const snapshot = buildSnapshot();
  const ch = getChannel(useGameStore.getState().gameCode);
  if (!ch) return;
  ch.send({
    type: "broadcast",
    event: "state",
    payload: snapshot,
  });
};

export const broadcastReset = () => {
  const send = () => {
    const ch = getChannel(useGameStore.getState().gameCode);
    if (!ch) return;
    ch.send({
      type: "broadcast",
      event: "reset",
      payload: {},
    });
  };
  if (!channel) {
    getChannel(useGameStore.getState().gameCode);
    channel!.on("broadcast", { event: "reset" }, () => {
      useGameStore.getState().reset();
      sharedVersion = 0;
    });
    channel!.subscribe((status) => {
      if (status === "SUBSCRIBED") send();
    });
  } else {
    send();
  }
};

export const useRealtimeGame = (isAdmin: boolean) => {
  const versionRef = useRef(0);
  const gameCode = useGameStore((s) => s.gameCode);

  useEffect(() => {
    const ch = getChannel(gameCode);
    if (!ch) return;

    // Incoming full state
    ch.on("broadcast", { event: "state" }, (payload) => {
      const snap = payload.payload as GameSnapshot;
      if (!snap || typeof snap.version !== "number") return;
      if (snap.version <= versionRef.current) return; // stale
      versionRef.current = snap.version;
      sharedVersion = snap.version; // align global version
      useGameStore.setState(
        {
          team1: snap.team1,
          team2: snap.team2,
          score1: snap.score1,
          score2: snap.score2,
          round: snap.round,
          questions: snap.questions,
          fastQuestions: snap.fastQuestions || [],
          isFastMoney: snap.isFastMoney ?? false,
          currentTeam: snap.currentTeam,
          isQuestionVisible: snap.isQuestionVisible,
          revealed: snap.revealed || [],
          strikes: snap.strikes ?? 0,
          roundAwarded: snap.roundAwarded ?? false,
          gameFinished: snap.gameFinished ?? false,
          pointMultiplier: snap.pointMultiplier ?? 1,
          fmTimer: snap.fmTimer,
          fmResponses: snap.fmResponses || [],
          fmViewerMode: snap.fmViewerMode || "answers",
          fmAnswerVisible: snap.fmAnswerVisible || [],
          fmAwarded: snap.fmAwarded || [],
          fmAwardedIdx: snap.fmAwardedIdx || [],
          fmAnswersVisible: snap.fmAnswersVisible ?? true,
          fmTimerVisible: snap.fmTimerVisible ?? true,
        },
        false
      );
    });

    // Respond to state requests
    ch.on("broadcast", { event: "request_state" }, () => {
      if (!hasData()) return;
      const snapshot = buildSnapshot();
      versionRef.current = snapshot.version;
      ch.send({ type: "broadcast", event: "state", payload: snapshot });
    });

    // Handle resets
    ch.on("broadcast", { event: "reset" }, () => {
      useGameStore.getState().reset();
      sharedVersion = 0;
      versionRef.current = 0;
    });

    ch.subscribe((status) => {
      if (status !== "SUBSCRIBED") return;
      if (hasData()) {
        const snapshot = buildSnapshot();
        versionRef.current = snapshot.version;
        ch.send({ type: "broadcast", event: "state", payload: snapshot });
      } else {
        ch.send({ type: "broadcast", event: "request_state", payload: {} });
      }
    });

    // keep subscription
  }, [gameCode]);

  useEffect(() => {
    if (!isAdmin) return;
    const unsub = useGameStore.subscribe((state) => {
      // Broadcast any time we have at least some questions (regular or fast)
      const haveQs =
        (state.questions?.length || 0) > 0 ||
        (state.fastQuestions?.length || 0) > 0;
      if (!haveQs) return;
      const snapshot = buildSnapshot();
      const ch = getChannel(state.gameCode);
      if (ch)
        ch.send({
          type: "broadcast",
          event: "state",
          payload: snapshot,
        });
      debouncePersist();
    });
    return unsub;
  }, [isAdmin]);
};
