import { z } from "zod";
import type { Question } from "@/context/GameContext";

export const QuestionSchema = z.object({
  question: z.string(),
  answers: z.array(
    z.object({
      answer: z.string(),
      points: z.number(),
    })
  ),
});

export const QuestionsSchema = z.array(QuestionSchema);

export const validateQuestions = (data: any): data is Question[] => {
  if (!Array.isArray(data)) return false;
  return data.every(
    (item) =>
      typeof item.question === "string" &&
      Array.isArray(item.answers) &&
      item.answers.every(
        (answer: any) =>
          typeof answer.answer === "string" && typeof answer.points === "number"
      )
  );
};
