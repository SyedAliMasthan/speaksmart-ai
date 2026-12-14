import React from "react";

// Lia's face: a round, friendly character drawn in the app's own colour, so
// the learner has someone to talk to and can see what she is doing.
// mood: idle | listening | speaking | thinking | happy | oops
// It is decoration: the words on screen always say the same thing.
export function LiaFace({ size = 96, mood = "idle", ring = false }) {
  const eyesShut = mood === "happy";
  const look = mood === "thinking" ? { x: -2.5, y: -3 } : { x: 0, y: 0 };
  const eye = mood === "listening" ? 7.5 : 6.5;
  return (
    <span className={`lia ${mood} ${ring ? "ring" : ""}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 100 100" width={size} height={size} focusable="false">
        <circle cx="50" cy="50" r="46" fill="#5b5ff0" />
        <path d="M14 38 A40 40 0 0 1 86 38 A44 30 0 0 0 14 38Z" fill="#7b7ff6" />
        {/* headset */}
        <path d="M10 54 A40 40 0 0 1 90 54" fill="none" stroke="#14162b" strokeWidth="5" strokeLinecap="round" />
        <rect x="3" y="48" width="12" height="20" rx="6" fill="#14162b" />
        <rect x="85" y="48" width="12" height="20" rx="6" fill="#14162b" />
        <path d="M12 66 Q14 84 36 82" fill="none" stroke="#14162b" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="38" cy="82" r="4" fill="#14162b" />
        {/* cheeks */}
        <circle cx="27" cy="62" r="7" fill="#ff9fb8" opacity="0.55" />
        <circle cx="73" cy="62" r="7" fill="#ff9fb8" opacity="0.55" />
        {/* eyes */}
        {eyesShut ? (
          <g fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round">
            <path d="M28 50 Q35 41 42 50" />
            <path d="M58 50 Q65 41 72 50" />
          </g>
        ) : (
          <g className="lia-eyes">
            <circle cx="35" cy="48" r={eye} fill="#fff" />
            <circle cx="65" cy="48" r={eye} fill="#fff" />
            <circle cx={35 + look.x} cy={48 + look.y} r="3.2" fill="#14162b" />
            <circle cx={65 + look.x} cy={48 + look.y} r="3.2" fill="#14162b" />
          </g>
        )}
        {mood === "oops" && (
          <g stroke="#fff" strokeWidth="3" strokeLinecap="round">
            <path d="M27 37 L41 34" />
            <path d="M73 37 L59 34" />
          </g>
        )}
        {/* mouth */}
        {mood === "speaking" && <ellipse className="lia-mouth" cx="50" cy="68" rx="8" ry="6" fill="#fff" />}
        {mood === "happy" && <path d="M36 62 Q50 82 64 62 Z" fill="#fff" />}
        {mood === "oops" && <ellipse cx="50" cy="69" rx="5" ry="4.5" fill="#fff" />}
        {mood === "thinking" && <path d="M43 68 L57 68" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />}
        {(mood === "idle" || mood === "listening") && <path d="M38 64 Q50 75 62 64" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" />}
      </svg>
    </span>
  );
}
