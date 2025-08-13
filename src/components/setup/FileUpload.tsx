import { useState } from "react";
import { Input } from "@/components/ui/input";
import { QuestionsSchema } from "@/utils/validation";
import { useGameContext } from "@/context/GameContext";
import { FaTimes } from "react-icons/fa";

const FileUpload = () => {
  const { setQuestions } = useGameContext();
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const uploadedQuestions = QuestionsSchema.parse(
          JSON.parse(event.target?.result as string)
        );
        setQuestions(uploadedQuestions);
        setUploadedFileName(file.name);
        setError(null);
      } catch (error) {
        setError(
          `Invalid JSON file format.\n\nExpected format:\n[
  {
    "question": "string",
    "answers": [
      { "answer": "string", "points": number },
      ...
    ]
  },
  ...
]`
        );
      }
    };
    reader.readAsText(file);
  };

  const handleRemoveFile = () => {
    setQuestions([]);
    setUploadedFileName(null);
    setError(null);
    const inputElement = document.getElementById(
      "questions"
    ) as HTMLInputElement;
    if (inputElement) {
      inputElement.value = ""; // Clear the file input value
    }
  };

  return (
    <div className="relative w-72 space-y-4 mx-auto">
      <div className="flex items-center justify-between w-full border border-gray-300 rounded-lg p-2 text-gray-700 bg-white focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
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
      {error && (
        <pre className="text-red-600 text-xs bg-red-50 border border-red-200 rounded p-2 whitespace-pre-wrap mt-2">
          {error}
        </pre>
      )}
    </div>
  );
};

export default FileUpload;
