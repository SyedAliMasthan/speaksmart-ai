import React from "react";

// Lia's face: a pale bunny wearing a call headset, so the learner has someone
// to talk to and can see what she is doing. Her ears do most of the acting.
// mood: idle | listening | speaking | thinking | happy | oops
// It is decoration: the words on screen always say the same thing.
const FUR = "#eeedfe";
const EDGE = "#afa9ec";
const PINK = "#ff9fb8";
const INK = "#14162b";
const BAND = "#3b3fd8";

// How far each ear leans, in degrees from straight up: [left, right].
// At rest one ear is flopped over; that is her look.
const EARS = {
  idle: [-4, 58],
  listening: [-6, 6],
  speaking: [-4, 58],
  thinking: [-24, 62],
  happy: [-12, 12],
  oops: [-64, 64],
};

function Ear({ x, lean }) {
  return (
    <g className="lia-ear" style={{ transform: `rotate(${lean}deg)`, transformOrigin: `${x}px 50px` }}>
      <ellipse cx={x} cy="26" rx="10" ry="25" fill={FUR} stroke={EDGE} strokeWidth="2" />
      <ellipse cx={x} cy="28" rx="4.5" ry="17" fill={PINK} />
    </g>
  );
}

// band: the headset colour. Indigo by default; pass a dark one where she sits on indigo.
export function LiaFace({ size = 96, mood = "idle", band = BAND }) {
  const [left, right] = EARS[mood] || EARS.idle;
  const look = mood === "thinking" ? { x: -2, y: -3 } : { x: 0, y: 0 };
  const eye = mood === "listening" ? 6 : 5;
  return (
    <span className={`lia ${mood}`} style={{ width: size, height: Math.round((size * 112) / 120) }} aria-hidden="true">
      <svg viewBox="-10 0 120 112" width={size} height={Math.round((size * 112) / 120)} focusable="false" overflow="visible">
        <Ear x={36} lean={left} />
        <Ear x={64} lean={right} />
        <circle cx="50" cy="68" r="38" fill={FUR} stroke={EDGE} strokeWidth="2" />
        {/* headset */}
        <path d="M13 70 A37 37 0 0 1 87 70" fill="none" stroke={band} strokeWidth="5" strokeLinecap="round" />
        <rect x="6" y="64" width="12" height="20" rx="6" fill={band} />
        <rect x="82" y="64" width="12" height="20" rx="6" fill={band} />
        <path d="M14 82 Q16 98 36 96" fill="none" stroke={band} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="38" cy="96" r="4" fill={band} />
        {/* cheeks */}
        <circle cx="26" cy="78" r="5" fill={PINK} opacity="0.7" />
        <circle cx="74" cy="78" r="5" fill={PINK} opacity="0.7" />
        {/* eyes */}
        {mood === "happy" ? (
          <g fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round">
            <path d="M29 67 Q36 58 43 67" />
            <path d="M57 67 Q64 58 71 67" />
          </g>
        ) : (
          <g className="lia-eyes">
            <circle cx={36 + look.x} cy={66 + look.y} r={eye} fill={INK} />
            <circle cx={64 + look.x} cy={66 + look.y} r={eye} fill={INK} />
            <circle cx={37.5 + look.x} cy={64 + look.y} r="1.7" fill="#fff" />
            <circle cx={65.5 + look.x} cy={64 + look.y} r="1.7" fill="#fff" />
          </g>
        )}
        {mood === "oops" && (
          <g stroke={INK} strokeWidth="2.5" strokeLinecap="round">
            <path d="M29 56 L41 53" />
            <path d="M71 56 L59 53" />
          </g>
        )}
        {/* nose and mouth */}
        <path d="M46 76 L54 76 L50 81Z" fill="#ff7fa3" />
        {(mood === "idle" || mood === "listening" || mood === "thinking") && (
          <path d="M50 81 Q45 88 40 84 M50 81 Q55 88 60 84" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        )}
        {mood === "speaking" && <ellipse className="lia-mouth" cx="50" cy="87" rx="6" ry="5" fill={INK} />}
        {mood === "happy" && <path d="M41 83 Q50 96 59 83Z" fill={INK} />}
        {mood === "oops" && <ellipse cx="50" cy="87" rx="3.6" ry="3.4" fill={INK} />}
      </svg>
    </span>
  );
}
