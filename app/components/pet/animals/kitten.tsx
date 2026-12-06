import React from "react";
import { AnimalSpec } from "../types";
import { Blush, Whiskers, jawClass, pivot, tailClass } from "./parts";

/** Руде смугасте кошеня з довгим хвостом-гачком */
export const kitten: AnimalSpec = {
  id: "kitten",
  name: "Кошеня",
  emoji: "🐱",
  gait: "walk",
  palette: {
    back: "#d9822b",
    fur: "#f0a04b",
    bottom: "#f7c98b",
    dark: "#b8651c",
    far: "#9a5316",
    light: "#ffd29a",
    belly: "#fde6c4",
    ink: "#2a1a10",
    sole: "#e8919a",
    inner: "#f4a9a8",
    blush: "#f49a9a",
    lid: "#e08f3e",
    iris: "#7cb342",
  },
  body: "M24 34 C24 25 31 21 44 21 C56 21 62 23 64 30 C66 40 57 45 44 45 C31 45 24 42 24 34 Z",
  bodyDetail: ({ p }) => (
    <>
      <ellipse cx="44" cy="46" rx="20" ry="6" fill={p.belly} opacity="0.85" />
      {/* Смужки поперек спини */}
      <g stroke={p.dark} strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.8">
        <path d="M31 21 q-1.6 5 0.4 9" />
        <path d="M38 20 q-1.6 5.4 0.4 9.6" />
        <path d="M45 20 q-1.4 5.4 0.4 9.4" />
        <path d="M52 21 q-1 5 0.6 8.6" />
      </g>
    </>
  ),
  behind: (c) => (
    <g className={tailClass(c)} style={pivot(25, 31)}>
      <path d="M26 31 C15 31 10 22 14 11 C15 8 18 8 18.6 10.6 C16 18 19 25 27 26" fill={c.p.fur} />
      <g stroke={c.p.dark} strokeWidth="2" strokeLinecap="round">
        <path d="M14 16 l3.6 0.6" />
        <path d="M14.6 21.6 l3.6 -0.6" />
        <path d="M17.6 26.4 l3 -2" />
      </g>
    </g>
  ),
  neck: { x: 61, y: 28 },
  head: (c) => (
    <>
      <path d="M61 21 C61 12 67 8 74 8 C81 8 86 12 86.6 19 C87 27 81 32 73 32 C66 32 61 28 61 21 Z" fill={`url(#${c.id("head")})`} />
      {/* Смужки на лобі */}
      <g stroke={c.p.dark} strokeWidth="1.3" strokeLinecap="round">
        <path d="M70 9.4 v3.4" />
        <path d="M73.6 8.8 v4" />
        <path d="M77 9.4 v3.4" />
      </g>
      <ellipse cx="81.4" cy="25.4" rx="5.2" ry="3.8" fill={c.p.light} />
      <Blush c={c} x={77} y={26} rx={2.6} ry={1.5} />
      <path className={jawClass(c)} style={pivot(78, 29)} d="M78 29 C80 31.4 84 31.4 85.4 29 C84.6 31.6 80.6 32.6 78.4 30.6 Z" fill={c.p.dark} />
      <path className={c.idle ? "pet-sniff" : undefined} d="M84 22 h3 l-1.5 1.9 Z" fill="#e8848f" />
      <path d={c.sad ? "M83 27.4 q1.2 -1.2 2.4 0 q1.2 -1.2 2.4 0" : "M83 26 q1.2 1.2 2.4 0 q1.2 1.2 2.4 0"} stroke={c.p.ink} strokeWidth="0.8" strokeLinecap="round" fill="none" />
      <path d="M85.5 23.9 v2" stroke={c.p.ink} strokeWidth="0.7" />
      <Whiskers c={c} x={85} y={24.4} len={11} count={3} />
    </>
  ),
  earPivot: { far: [69, 11], near: [76, 10] },
  farEar: ({ p }) => <path d="M65.6 13 L67.6 1.6 L74 9.4 Z" fill={p.far} strokeLinejoin="round" />,
  nearEar: ({ p }) => (
    <>
      <path d="M71 10.4 L77 0.6 L81.6 10.6 Z" fill={p.dark} strokeLinejoin="round" />
      <path d="M73.4 9.6 L76.8 3.6 L79.4 9.6 Z" fill={p.inner} />
    </>
  ),
  eye: { x: 77, y: 18, r: 3 },
  legs: {
    near: [
      { hipX: 31, hipY: 39, thigh: 12, shin: 12, thighW: 9, shinW: 4.4, toes: 4 },
      { hipX: 56, hipY: 40, thigh: 11, shin: 12, thighW: 5.6, shinW: 4.2, toes: 4 },
    ],
    far: [
      { hipX: 37, hipY: 39, thigh: 12, shin: 12, thighW: 7, shinW: 4, toes: 4 },
      { hipX: 61, hipY: 40, thigh: 11, shin: 12, thighW: 5, shinW: 4, toes: 4 },
    ],
  },
  tuck: true,
  mouth: { x: 84, y: 29 },
  scruff: { x: 58, y: 21 },
  crown: { x: 73, y: 5 },
};
