import type { PropsWithChildren } from "react";
import React from "react";

interface FlipCardProps {
  flipped: boolean;
  className?: string;
  innerClassName?: string;
  front: React.ReactNode;
  back: React.ReactNode;
  durationMs?: number;
}

const join = (...cls: (string | false | null | undefined)[]) =>
  cls.filter(Boolean).join(" ");

// Generic 3D flip container (Y axis)
const FlipCard: React.FC<PropsWithChildren<FlipCardProps>> = ({
  flipped,
  className,
  innerClassName,
  front,
  back,
  durationMs = 500,
}) => {
  return (
    <div
      className={join("relative [perspective:1200px]", className)}
      aria-live="polite"
      aria-atomic="true"
    >
      <div
        className={join(
          "relative h-full w-full transition-transform [transform-style:preserve-3d]",
          flipped && "[transform:rotateY(180deg)]"
        )}
        style={{ transitionDuration: `${durationMs}ms` }}
      >
        <div
          className={join(
            "absolute inset-0 [backface-visibility:hidden]",
            innerClassName
          )}
        >
          {front}
        </div>
        <div
          className={join(
            "absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden]",
            innerClassName
          )}
        >
          {back}
        </div>
      </div>
    </div>
  );
};

export default FlipCard;
