import { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useGameStore } from "@/store/useGameStore";

export interface GameSnapshot {
  version: number;
  team1: string;
  team2: string;
  score1: number;
  score2: number;
  round: number;
  questions: ReturnType<typeof useGameStore.getState>["questions"];
  currentTeam: "team1" | "team2";
  isQuestionVisible: boolean;
  revealed: boolean[];
  strikes: number;
  roundAwarded: boolean;
  gameFinished: boolean;
  pointMultiplier: number; // added
}

let channel: ReturnType<typeof supabase.channel> | null = null;
let sharedVersion = 0; // global incrementing version

const getChannel = () => {
  if (!channel) channel = supabase.channel("game");
  return channel;
};

const hasData = () => {
  const s = useGameStore.getState();
  return s.questions.length > 0 && !!s.team1 && !!s.team2;
};

const buildSnapshot = (): GameSnapshot => {
  const s = useGameStore.getState();
  return {
    version: ++sharedVersion,
    team1: s.team1,
    team2: s.team2,
    score1: s.score1,
    score2: s.score2,
    round: s.round,
    questions: s.questions,
    currentTeam: s.currentTeam,
    isQuestionVisible: s.isQuestionVisible,
    revealed: s.revealed,
    strikes: s.strikes,
    roundAwarded: s.roundAwarded,
    gameFinished: s.gameFinished,
    pointMultiplier: s.pointMultiplier,
  };
};

export const broadcastState = () => {
  if (!hasData()) return;
  const snapshot = buildSnapshot();
  getChannel().send({ type: "broadcast", event: "state", payload: snapshot });
};

export const broadcastReset = () => {
  const send = () =>
    getChannel().send({ type: "broadcast", event: "reset", payload: {} });
  if (!channel) {
    getChannel();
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

  useEffect(() => {
    const ch = getChannel();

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
          currentTeam: snap.currentTeam,
          isQuestionVisible: snap.isQuestionVisible,
          revealed: snap.revealed || [],
          strikes: snap.strikes ?? 0,
          roundAwarded: snap.roundAwarded ?? false,
          gameFinished: snap.gameFinished ?? false,
          pointMultiplier: snap.pointMultiplier ?? 1,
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

    // keep subscription (no cleanup to retain singleton across mounts)
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    const unsub = useGameStore.subscribe((state) => {
      if (!(state.questions.length > 0 && state.team1 && state.team2)) return;
      const snapshot = buildSnapshot();
      // versionRef only tracks latest applied remote; local increments fine
      getChannel().send({
        type: "broadcast",
        event: "state",
        payload: snapshot,
      });
    });
    return unsub;
  }, [isAdmin]);
};
