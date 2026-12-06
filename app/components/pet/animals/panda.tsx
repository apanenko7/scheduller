import React from "react";
import { AnimalSpec } from "../types";
import { Blush, Mouth, jawClass, pivot } from "./parts";

/** Панда: біла, з чорними лапами, «сідлом» на плечах, вухами й плямами навколо очей */
export const panda: AnimalSpec = {
  id: "panda",
  name: "Панда",
  emoji: "🐼",
  gait: "walk",
  palette: {
    back: "#e6e6e8",
    fur: "#fbfbfb",
    bottom: "#e2e2e6",
    dark: "#222226",
    far: "#151518",
    light: "#ffffff",
    belly: "#ffffff",
    ink: "#111114",
    sole: "#3a3a40",
    inner: "#4b4b52",
    blush: "#f4a7b0",
    lid: "#222226",
    iris: "#3a2a20",
  },
  body: "M18 34 C17 22 27 15 44 15 C60 15 69 21 70 33 C71 45 61 50 44 50 C28 50 18 46 18 34 Z",
  bodyDetail: ({ p }) => (
    <>
      {/* Чорне «сідло» на плечах переходить у передні лапи */}
      <path d="M50 14 C58 14 65 19 68 26 L72 36 C67 40 58 41 52 37 C48 31 47 22 50 14 Z" fill={p.dark} />
      <path d="M24 22 C28 18 34 16.5 40 16.4" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.8" />
    </>
  ),
  behind: () => <circle cx="18.6" cy="31" r="3.4" fill="#f4f4f4" />,
  neck: { x: 64, y: 27 },
  head: (c) => (
    <>
      <path d="M60 20 C60 10 68 6 77 6 C87 6 94 12 94 21 C94 30 87 34 77 34 C67 34 60 29 60 20 Z" fill={`url(#${c.id("head")})`} />
      {/* Плями навколо очей */}
      <ellipse cx="80.4" cy="17.4" rx="5" ry="6.4" fill={c.p.dark} transform="rotate(-25 80.4 17.4)" />
      <ellipse cx="88" cy="25" rx="6" ry="4.6" fill="#fff" />
      <Blush c={c} x={84} y={27} rx={2.8} ry={1.6} />
      <path className={jawClass(c)} style={pivot(83, 31)} d="M83 30.6 C86 32.6 90 32 92 29.6 C91.4 32.4 87.6 33.8 84 32.4 Z" fill="#d8d8dc" />
      <ellipse className={c.idle ? "pet-sniff" : undefined} cx="92.4" cy="22.6" rx="2.5" ry="1.8" fill={c.p.ink} />
      <path d="M92.2 24.4 v1.6" stroke={c.p.ink} strokeWidth="0.7" />
      <Mouth c={c} x={92.2} y={26} w={3.6} />
    </>
  ),
  earPivot: { far: [70, 8], near: [65, 11] },
  farEar: ({ p }) => <circle cx="70.6" cy="5.6" r="4.2" fill={p.far} />,
  nearEar: ({ p }) => (
    <>
      <circle cx="64.6" cy="8.6" r="4.8" fill={p.dark} />
      <circle cx="65" cy="9" r="2.2" fill={p.inner} />
    </>
  ),
  eye: { x: 80.6, y: 17, r: 2.4 },
  legs: {
    near: [
      { hipX: 27, hipY: 42, thigh: 11, shin: 9, thighW: 12, shinW: 6.6, toes: 3 },
      { hipX: 57, hipY: 43, thigh: 9, shin: 10, thighW: 8, shinW: 6, toes: 4 },
    ],
    far: [
      { hipX: 34, hipY: 42, thigh: 11, shin: 9, thighW: 9, shinW: 6, toes: 3 },
      { hipX: 63, hipY: 43, thigh: 9, shin: 10, thighW: 7, shinW: 5.6, toes: 4 },
    ],
  },
  tuck: true,
  mouth: { x: 89, y: 31.6 },
  scruff: { x: 60, y: 16 },
  crown: { x: 77, y: 2 },
};
