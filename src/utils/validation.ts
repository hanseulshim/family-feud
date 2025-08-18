import { z } from "zod";

const QuestionSchema = z.object({
  question: z.string(),
  answers: z.array(
    z.object({
      answer: z.string(),
      points: z.number(),
    })
  ),
});

export const QuestionsSchema = z.array(QuestionSchema);
