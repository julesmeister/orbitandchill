import React from "react";

export interface ThreadingLinesProps {
  isNested: boolean;
  isLastChild: boolean;
  hasMoreSiblings: boolean;
}

export const ThreadingLines: React.FC<ThreadingLinesProps> = ({
  isNested,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  isLastChild,
  hasMoreSiblings,
}) => {
  if (!isNested) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-0">
      <svg
        aria-hidden="true"
        className="absolute text-text-tertiary"
        style={{
          left: "-32px",
          top: "-10px",
          width: "32px",
          height: hasMoreSiblings ? "calc(100% + 32px)" : "42px",
        }}
      >
        <line
          x1="1"
          y1="0"
          x2="1"
          y2={hasMoreSiblings ? "100%" : "24"}
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M 1 24 Q 1 32 8 32 L 26 32"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
      </svg>
      <div
        className="absolute rounded-full border-2 border-background-full bg-accent-500 shadow-xs"
        style={{ left: "-6px", top: "16px", width: "10px", height: "10px" }}
      />
    </div>
  );
};

export default ThreadingLines;
