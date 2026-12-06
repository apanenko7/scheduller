import React from "react";
import { AnimalSpec } from "../types";
import { Blush, Mouth, Whiskers, jawClass, pivot, tailClass } from "./parts";

/** Єнот: сірий, з чорною «маскою» на очах і пухнастим смугастим хвостом */
export const raccoon: AnimalSpec = {
  id: "raccoon",
  name: "Єнот",
  emoji: "🦝",
  gait: "walk",
  palette: {
    back: "#5f636a",
    fur: "#8e939a",
    bottom: "#b6bac0",
    dark: "#4a4e55",
    far: "#3d4046",
    light: "#d2d5da",
    belly: "#d4d7db",
    ink: "#1b1c1f",
    sole: "#2b2d31",
    inner: "#e9e2dc",
    blush: "#f2a3a3",
    lid: "#1b1c1f",
    iris: "#2b1d12",
  },
  body: "M18 35 C17 24 27 18 42 18 C56 18 64 22 66 31 C68 42 59 48 43 48 C28 48 19 45 18 35 Z",
  bodyDetail: ({ p }) => (
    <>
      <ellipse cx="44" cy="49" rx="22" ry="7" fill={p.belly} opacity="0.8" />
      <path d="M23 26 C27 21 33 19 40 19" stroke={p.light} strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.5" />
    </>
  ),
  overlay: ({ p }) => (
    <g stroke={p.dark} strokeLinecap="round" fill="none" opacity="0.6" strokeWidth="0.8">
      <path d="M26 24 q3 -2 6 -1.6" />
      <path d="M38 21 q3 -1.6 6 -1" />
      <path d="M24 33 q2.6 -2 5.4 -2" />
      <path d="M35 29 q2.6 -1.6 5 -1.2" />
      <path d="M48 27 q2.4 -1.4 4.6 -0.8" />
    </g>
  ),
  // Пухнастий смугастий хвіст
  behind: (c) => (
    <g className={tailClass(c)} style={pivot(21, 31)}>
      <g transform="rotate(-32 20 31)">
        <clipPath id={c.id("tail")}>
          <ellipse cx="8" cy="31" rx="14" ry="5.6" />
        </clipPath>
        <ellipse cx="8" cy="31" rx="14" ry="5.6" fill={c.p.fur} />
        <g clipPath={`url(#${c.id("tail")})`} fill={c.p.ink}>
          <rect x="-7" y="24" width="4" height="14" />
          <rect x="1" y="24" width="3.6" height="14" />
          <rect x="9" y="24" width="3.2" height="14" />
        </g>
      </g>
    </g>
  ),
  neck: { x: 61, y: 26 },
  head: (c) => (
    <>
      <path d="M57 22 C57 13 64 9 71 9 C78 9 82 13 86 17 C90 20 94 22 94 25 C93 29 86 31 78 31 C66 32 57 30 57 22 Z" fill={`url(#${c.id("head")})`} />
      <ellipse cx="85" cy="25.4" rx="7" ry="4.6" fill="#ecebe8" />
      {/* Біла брова над маскою і сама маска */}
      <path d="M64 15 C69 11 78 11 84 15.4" stroke="#f1f0ee" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <path d="M63.6 17.4 C68 14 78 14 84.6 18.4 C83.4 22.4 77 22.6 73.4 20.6 C70 22.6 65.6 22.4 63.6 17.4 Z" fill={c.p.ink} />
      <Blush c={c} x={80.4} y={26} rx={2.6} ry={1.5} />
      <path className={jawClass(c)} style={pivot(82, 30)} d="M82 29.6 C86 31.6 90 31 92.4 28.6 C91.6 31.4 87.6 32.8 83 31.6 Z" fill={c.p.dark} />
      <circle className={c.idle ? "pet-sniff" : undefined} cx="93.4" cy="23.8" r="1.8" fill={c.p.ink} />
      <Mouth c={c} x={93} y={25.8} w={3.6} />
      <Whiskers c={c} x={89} y={25.6} len={7} count={3} />
    </>
  ),
  earPivot: { far: [67, 10], near: [71, 10] },
  farEar: ({ p }) => <path d="M62.6 12.4 L64.2 3 L70 8.4 Z" fill={p.far} strokeLinejoin="round" />,
  nearEar: ({ p }) => (
    <>
      <path d="M66.4 11 C66.4 5 69 2 72 2 C74.2 4 75.2 8 74.4 11 Z" fill={p.dark} />
      <path d="M68.4 10 C68.6 6.4 70.2 4.4 72 4.4 C73 6.4 73.2 8.6 72.6 10 Z" fill={p.inner} />
    </>
  ),
  eye: { x: 75.6, y: 17.6, r: 2.4 },
  legs: {
    near: [
      { hipX: 27, hipY: 40, thigh: 11, shin: 11, thighW: 10, shinW: 5, toes: 4 },
      { hipX: 55, hipY: 41, thigh: 10, shin: 11, thighW: 6, shinW: 5, toes: 4 },
    ],
    far: [
      { hipX: 34, hipY: 40, thigh: 11, shin: 11, thighW: 8, shinW: 4.6, toes: 4 },
      { hipX: 61, hipY: 41, thigh: 10, shin: 11, thighW: 5.4, shinW: 4.6, toes: 4 },
    ],
  },
  tuck: true,
  mouth: { x: 89, y: 30.6 },
  scruff: { x: 57, y: 19 },
  crown: { x: 72, y: 5 },
};
