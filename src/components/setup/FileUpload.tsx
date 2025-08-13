import { useState } from "react";
import { Input } from "@/components/ui/input";
import { QuestionsSchema } from "@/utils/validation";
import { FaTimes } from "react-icons/fa";
import type { Question } from "@/context/types";

const FileUpload = ({
  onQuestionsLoaded,
}: {
  onQuestionsLoaded: (questions: Question[]) => void;
}) => {
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [hasError, setHasError] = useState(false);

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const uploadedQuestions = QuestionsSchema.parse(
          JSON.parse(event.target?.result as string)
        );
        onQuestionsLoaded(uploadedQuestions);
        setUploadedFileName(file.name);
        setHasError(false);
      } catch (error) {
        console.error(error);
        onQuestionsLoaded([]);
        setUploadedFileName(null);
        setHasError(true);
      }
    };
    reader.readAsText(file);
  };

  const handleRemoveFile = () => {
    onQuestionsLoaded([]);
    setUploadedFileName(null);
    setHasError(false);
    const inputElement = document.getElementById(
      "questions"
    ) as HTMLInputElement;
    if (inputElement) {
      inputElement.value = ""; // Clear the file input value
    }
  };

  return (
    <div className="relative w-72 space-y-4 mx-auto">
      <div className="flex items-center justify-between w-full border border-gray-300 rounded-lg p-2 text-gray-700 bg-white focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 mb-2">
        <label className="flex-grow cursor-pointer">
          <Input
            id="questions"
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
          <div className="text-xs text-gray-700 mb-1">Expected format:</div>
          <pre className="text-xs bg-gray-100 border border-gray-300 rounded p-2 overflow-x-auto font-mono leading-5 whitespace-normal font-normal">
            {`[
  {
    "question": "string",
    "answers": [
      { "answer": "string", "points": number },
      ...
    ]
  },
  ...
]`}
          </pre>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
