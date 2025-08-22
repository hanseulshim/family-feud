import { z } from "zod";

const QuestionSchema = z.object({
  question: z.string(),
  answers: z.array(
    z.object({
      answer: z.string(),
      points: z.coerce.number().int().nonnegative(),
    })
  ),
});

export const QuestionsSchema = z.array(QuestionSchema);
