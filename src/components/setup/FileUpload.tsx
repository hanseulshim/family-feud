import { useState } from "react";
import { Input } from "@/components/ui/input";
import { QuestionsSchema } from "@/utils/validation";
import { FaTimes } from "react-icons/fa";
import type { Question } from "@/store/types";

const FileUpload = ({
  onQuestionsLoaded,
  inputId,
}: {
  onQuestionsLoaded: (questions: Question[]) => void;
  inputId?: string;
}) => {
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const extractQuestions = (raw: unknown): Question[] => {
    // Accept either an array at root, or an object with `questions` or `fastMoney` arrays
    const candidate = Array.isArray(raw)
      ? raw
      : typeof raw === "object" && raw
      ? // @ts-expect-error - dynamic access
        raw.questions || raw.fastMoney || raw.data || raw.items
      : null;
    return QuestionsSchema.parse(candidate);
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const uploadedQuestions = extractQuestions(parsed);
        onQuestionsLoaded(uploadedQuestions);
        setUploadedFileName(file.name);
        setHasError(false);
        setErrorDetail(null);
      } catch (error) {
        console.error(error);
        onQuestionsLoaded([]);
        setUploadedFileName(null);
        setHasError(true);
        setErrorDetail(
          error instanceof Error ? error.message : "Invalid file structure"
        );
      }
    };
    reader.readAsText(file);
  };

  const handleRemoveFile = () => {
    onQuestionsLoaded([]);
    setUploadedFileName(null);
    setHasError(false);
    setErrorDetail(null);
    const inputElement = document.getElementById(
      inputId ?? "questions"
    ) as HTMLInputElement;
    if (inputElement) {
      inputElement.value = ""; // Clear the file input value
    }
  };

  return (
    <div className="relative w-72 space-y-4 mx-auto">
      <div className="flex items-center justify-between w-full border border-gray-300 rounded-lg p-2 text-gray-700 bg-white focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 mb-2">
        <label
          className="flex-grow cursor-pointer"
          htmlFor={inputId ?? "questions"}
        >
          <Input
            id={inputId ?? "questions"}
            type="file"
            accept="application/json,.json"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              if (e.target.files && e.target.files[0]) {
                handleFileUpload(e.target.files[0]);
              }
            }}
            className="hidden"
          />
          <span className="text-gray-500">
            {uploadedFileName
              ? `Uploaded: ${uploadedFileName}`
              : "Choose a file..."}
          </span>
        </label>
        {uploadedFileName && (
          <button
            onClick={handleRemoveFile}
            className="text-red-500 text-lg font-bold hover:text-red-700 transition focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer"
            aria-label="Remove file"
          >
            <FaTimes />
          </button>
        )}
      </div>
      {hasError && (
        <div>
          <div className="text-red-600 text-sm font-semibold mb-1">
            Invalid JSON file format.
          </div>
          {errorDetail && (
            <div className="text-xs text-gray-600 mb-1">{errorDetail}</div>
          )}
          <div className="text-xs text-gray-700 mb-1">Accepted formats:</div>
          <pre className="text-xs bg-gray-100 border border-gray-300 rounded p-2 overflow-x-auto font-mono leading-5 whitespace-normal font-normal">
            {`[
  {
    "question": "string",
    "answers": [
      { "answer": "string", "points": number|string }
    ]
  }
]
—or—
{
  "questions": [ /* same as above */ ]
}
—or—
{
  "fastMoney": [ /* same as above */ ]
}`}
          </pre>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
