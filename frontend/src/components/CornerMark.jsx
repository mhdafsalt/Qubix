import React from "react";

const ROTATION = {
  tl: 0,
  tr: 90,
  bl: -90,
  br: 180,
};

export function CornerMark({ position, className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`corner-mark corner-mark--${position} ${className}`.trim()}
    >
      <svg
        width="8"
        height="8"
        viewBox="0 0 8 8"
        fill="none"
        style={{
          display: "block",
          transform: `rotate(${ROTATION[position]}deg)`,
        }}
      >
        <path d="M0 8V0H8" stroke="var(--corner-mark)" strokeWidth="1" />
      </svg>
    </span>
  );
}
