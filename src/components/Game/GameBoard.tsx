import type { ReactNode } from "react";

interface GameBoardProps {
  children: ReactNode;
}

const GameBoard = ({ children }: GameBoardProps) => {
  return (
    <div className="w-full max-w-[1600px] mx-auto bg-background opacity-90 py-8 md:py-16 shadow-2xl rounded-2xl md:rounded-3xl px-4 md:px-12">
      {children}
    </div>
  );
};

export default GameBoard;
