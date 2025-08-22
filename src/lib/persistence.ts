import { supabase } from "./supabase";
import { useGameStore } from "@/store/useGameStore";
import { broadcastState } from "@/hooks/useRealtimeGame";
import { z } from "zod";
import type { Question } from "@/store/types";

export interface PersistedGameState {
  version: number;
  gameCode: string;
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
  pointMultiplier: number;
  // New: persist Fast Money responses
  fmResponses?: ReturnType<typeof useGameStore.getState>["fmResponses"];
  // New: persist FM visibility
  fmAnswerVisible?: ReturnType<typeof useGameStore.getState>["fmAnswerVisible"];
  // New: persist FM viewer mode
  fmViewerMode?: ReturnType<typeof useGameStore.getState>["fmViewerMode"];
  // New: persist FM awards and selections
  fmAwarded?: ReturnType<typeof useGameStore.getState>["fmAwarded"];
  fmAwardedIdx?: ReturnType<typeof useGameStore.getState>["fmAwardedIdx"];
  // New persisted flags
  fmAnswersVisible?: boolean;
  fmTimerVisible?: boolean;
}

export const SnapshotSchema = z.object({
  version: z.number().int().nonnegative(),
  gameCode: z.string(),
  team1: z.string(),
  team2: z.string(),
  score1: z.number().int(),
  score2: z.number().int(),
  round: z.number().int().min(1),
  questions: z.array(
    z.object({
      question: z.string(),
      answers: z.array(
        z.object({ answer: z.string(), points: z.number().int().nonnegative() })
      ),
    })
  ),
  fastQuestions: z
    .array(
      z.object({
        question: z.string(),
        answers: z.array(
          z.object({
            answer: z.string(),
            points: z.number().int().nonnegative(),
          })
        ),
      })
    )
    .optional(),
  isFastMoney: z.boolean().optional(),
  currentTeam: z.enum(["team1", "team2"]),
  isQuestionVisible: z.boolean(),
  revealed: z.array(z.boolean()),
  strikes: z.number().int().min(0).max(3),
  roundAwarded: z.boolean(),
  gameFinished: z.boolean(),
  pointMultiplier: z.number().int().min(1),
  // New: fmResponses persisted
  fmResponses: z
    .array(
      z.object({
        p1: z.string().optional(),
        p2: z.string().optional(),
        p2Duplicate: z.boolean().optional(),
      })
    )
    .optional(),
  // New: fmAnswerVisible persisted
  fmAnswerVisible: z
    .array(
      z.object({
        p1: z.boolean().optional(),
        p2: z.boolean().optional(),
      })
    )
    .optional(),
  // New: fmViewerMode persisted
  fmViewerMode: z.enum(["timer", "answers"]).optional(),
  // New: fmAwarded and fmAwardedIdx persisted
  fmAwarded: z
    .array(
      z.object({
        p1: z.number().int().nonnegative().optional(),
        p2: z.number().int().nonnegative().optional(),
      })
    )
    .optional(),
  fmAwardedIdx: z
    .array(
      z.object({
        p1: z.number().int().nonnegative().optional(),
        p2: z.number().int().nonnegative().optional(),
      })
    )
    .optional(),
  fmAnswersVisible: z.boolean().optional(),
  fmTimerVisible: z.boolean().optional(),
});

export const buildPersistSnapshot = (): PersistedGameState => {
  const s = useGameStore.getState();
  const globalAny = window as unknown as Record<string, unknown>;
  return {
    version:
      typeof globalAny.__ff_version === "number"
        ? (globalAny.__ff_version as number)
        : 1,
    gameCode: s.gameCode || "",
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
    // include fmResponses
    fmResponses: s.fmResponses,
    // include visibility
    fmAnswerVisible: s.fmAnswerVisible,
    // include viewer mode
    fmViewerMode: s.fmViewerMode,
    // include awards
    fmAwarded: s.fmAwarded,
    fmAwardedIdx: s.fmAwardedIdx,
    // include new flags
    fmAnswersVisible: s.fmAnswersVisible,
    fmTimerVisible: s.fmTimerVisible,
  };
};

// Helper to detect and trim appended fast questions in older saves
const areQuestionsEqual = (a: Question, b: Question) => {
  if (a.question !== b.question) return false;
  if (a.answers.length !== b.answers.length) return false;
  for (let i = 0; i < a.answers.length; i++) {
    const aa = a.answers[i];
    const bb = b.answers[i];
    if (aa.answer !== bb.answer || aa.points !== bb.points) return false;
  }
  return true;
};

const splitCombinedIfNeeded = (snap: PersistedGameState) => {
  const fast = (snap.fastQuestions || []) as Question[];
  const qs = (snap.questions || []) as Question[];
  if (!fast.length || qs.length <= fast.length) return { questions: qs };
  // Check if trailing segment matches fast questions exactly
  let matches = true;
  for (let i = 0; i < fast.length; i++) {
    const qA = qs[qs.length - fast.length + i];
    const qB = fast[i];
    if (!areQuestionsEqual(qA, qB)) {
      matches = false;
      break;
    }
  }
  if (matches) {
    const regularCount = qs.length - fast.length;
    return { questions: qs.slice(0, regularCount) };
  }
  return { questions: qs };
};

const GAME_CODE_STORAGE_KEY = "ff_game_code";

export const getStoredGameCode = () =>
  typeof window !== "undefined"
    ? window.localStorage.getItem(GAME_CODE_STORAGE_KEY)
    : null;
export const storeGameCode = (code: string | null) => {
  if (typeof window === "undefined") return;
  if (code) window.localStorage.setItem(GAME_CODE_STORAGE_KEY, code);
  else window.localStorage.removeItem(GAME_CODE_STORAGE_KEY);
};

export const generateUniqueCode = async (): Promise<string> => {
  for (let i = 0; i < 25; i++) {
    const code = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
    const { data, error } = await supabase
      .from("game_state")
      .select("code")
      .eq("code", code)
      .maybeSingle();
    if (!error && !data) return code;
  }
  throw new Error("Failed to generate unique code");
};

export const persistGameState = async (
  partial?: Partial<PersistedGameState>,
  attempt = 0
) => {
  const s = useGameStore.getState();
  if (!s.gameCode) return;
  const base = buildPersistSnapshot();
  const payload: PersistedGameState = { ...base, ...partial };
  const { error } = await supabase
    .from("game_state")
    .upsert({
      code: payload.gameCode,
      state: payload,
      finished: payload.gameFinished,
    })
    .select("updated_at")
    .single();
  if (error) {
    if (attempt < 3) {
      const delay = 300 * Math.pow(2, attempt);
      setTimeout(() => persistGameState(partial, attempt + 1), delay);
    } else {
      console.error("Persist failed after retries", error);
    }
  } else {
    useGameStore.setState({ lastSavedAt: Date.now() });
  }
};

export const loadPersistedGame = async (code: string) => {
  const { data, error } = await supabase
    .from("game_state")
    .select("state")
    .eq("code", code)
    .maybeSingle();
  if (error || !data) throw new Error("Game not found");
  const raw = (data as Record<string, unknown>).state;
  const parsed = SnapshotSchema.safeParse(raw);
  if (!parsed.success) throw new Error("Invalid state payload");
  const snap = parsed.data as PersistedGameState;

  // Migration: if older save had fast questions appended to questions, split them out
  const split = splitCombinedIfNeeded(snap);

  const set = useGameStore.setState;
  set({
    team1: snap.team1,
    team2: snap.team2,
    score1: snap.score1,
    score2: snap.score2,
    round: snap.round,
    questions: split.questions,
    fastQuestions: snap.fastQuestions || [],
    isFastMoney: snap.isFastMoney ?? false,
    currentTeam: snap.currentTeam,
    isQuestionVisible: snap.isQuestionVisible,
    revealed: snap.revealed || [],
    strikes: snap.strikes ?? 0,
    roundAwarded: snap.roundAwarded ?? false,
    gameFinished: snap.gameFinished ?? false,
    pointMultiplier: snap.pointMultiplier ?? 1,
    gameCode: code,
    // restore responses
    fmResponses: snap.fmResponses || [],
    // restore visibility
    fmAnswerVisible: snap.fmAnswerVisible || [],
    // restore FM viewer mode
    fmViewerMode: snap.fmViewerMode || "answers",
    // restore awards
    fmAwarded: snap.fmAwarded || [],
    fmAwardedIdx: snap.fmAwardedIdx || [],
    // restore new flags
    fmAnswersVisible: snap.fmAnswersVisible ?? true,
    fmTimerVisible: snap.fmTimerVisible ?? true,
  });
  broadcastState();
  storeGameCode(code);
  useGameStore.setState({ lastSavedAt: Date.now() });
  // Persist migrated state if we trimmed combined questions
  if (split.questions.length !== (snap.questions?.length || 0)) {
    try {
      await persistGameState();
    } catch (e) {
      console.warn("Failed to persist migrated state", e);
    }
  }
};

let debounceTimer: number | null = null;
export const debouncePersist = () => {
  if (debounceTimer) window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => {
    persistGameState().catch(console.error);
  }, 400);
};

export const finalizeGame = async () => {
  const s = useGameStore.getState();
  if (!s.gameCode) return;
  try {
    await supabase
      .from("game_state")
      .update({ finished: true })
      .eq("code", s.gameCode);
    await persistGameState();
  } catch (e) {
    console.warn("Failed to mark game finished", e);
  }
};

export const deleteGameState = async () => {
  const s = useGameStore.getState();
  if (!s.gameCode) return;
  try {
    await supabase.from("game_state").delete().eq("code", s.gameCode);
  } catch (e) {
    console.warn("Failed to delete game state", e);
  }
};
