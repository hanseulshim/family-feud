import type { Question } from "@/context/GameContext";

interface QuestionListProps {
  questions: Question[];
}

const QuestionList = ({ questions }: QuestionListProps) => {
  return (
    <div className="space-y-4 flex flex-col items-center">
      {questions.map((q, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow-md p-4 border border-gray-200 w-72"
        >
          <div className="font-semibold mb-2 text-base text-gray-800">
            <span className="text-primary font-bold mr-2">{index + 1}.</span>
            {q.question}
          </div>
          <ul className="ml-2">
            {q.answers.map((a, i) => (
              <li
                key={i}
                className="flex justify-between items-center py-1 text-sm text-gray-700 w-full"
              >
                <span className="truncate">{a.answer}</span>
                <span className="font-bold text-base text-primary bg-gray-100 rounded px-3 py-1 text-right shadow-sm">
                  {a.points}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default QuestionList;
