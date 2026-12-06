import React from "react";
import { AnimalSpec } from "../types";
import { Blush, jawClass, pivot, tailClass } from "./parts";

const RAINBOW = ["#f472b6", "#fb923c", "#facc15", "#4ade80", "#60a5fa", "#a78bfa"];

/** Єдиноріг: білий поні з золотим ріжком, веселковою гривою й хвостом, на копитцях */
export const unicorn: AnimalSpec = {
  id: "unicorn",
  name: "Єдиноріг",
  emoji: "🦄",
  gait: "walk",
  palette: {
    back: "#e9e2f3",
    fur: "#fdfcff",
    bottom: "#ebe4f3",
    dark: "#e2d8ee",
    far: "#cbbede",
    light: "#ffffff",
    belly: "#ffffff",
    ink: "#3b2a4a",
    sole: "#b28bd6",
    inner: "#f9a8d4",
    blush: "#f9a8d4",
    lid: "#efe8f6",
    iris: "#7c3aed",
  },
  // Тулуб поні з високою вигнутою шиєю
  body: "M20 32 C20 24 27 20 40 20 C47 20 51 18 54 11 L64 9 C64.6 18 63 26 61.4 31 C62 39 55 43 41 43 C28 43 20 40 20 32 Z",
  bodyDetail: ({ p }) => <path d="M24 26 C28 22 33 21 39 21" stroke={p.light} strokeWidth="2.2" strokeLinecap="round" fill="none" />,
  // Веселкова грива вздовж шиї
  overlay: () => (
    <g strokeWidth="2.6" strokeLinecap="round" fill="none">
      {RAINBOW.map((color, i) => (
        <path key={color} d={`M${59 - i * 0.8} ${3 + i * 2.6} C${54 - i} ${8 + i * 2.6} ${52 - i} ${12 + i * 2.4} ${49 - i * 1.4} ${17 + i * 1.6}`} stroke={color} />
      ))}
    </g>
  ),
  behind: (c) => (
    <g className={tailClass(c)} style={pivot(21, 28)} strokeWidth="2.6" strokeLinecap="round" fill="none">
      {RAINBOW.map((color, i) => (
        <path key={color} d={`M21 ${26 + i * 1.2} C${12 - i} ${28 + i} ${10 - i * 0.6} ${38 + i} ${13 - i * 0.4} ${48 + i * 0.6}`} stroke={color} />
      ))}
    </g>
  ),
  neck: { x: 60, y: 12 },
  head: (c) => (
    <>
      {/* Золотий ріжок зі спіраллю */}
      <path d="M64.6 3 L69.6 -13 L71.8 2 Z" fill="#f5c542" />
      <g stroke="#d99f1c" strokeWidth="0.7" strokeLinecap="round">
        <path d="M65.6 -0.6 l5.6 -1.4" />
        <path d="M66.8 -4.6 l4 -1" />
        <path d="M68 -8.6 l2.6 -0.6" />
      </g>
      <path d="M56 11 C56 4 62 1 68 2 C74 3 78 7 84 12 C88 15 89 20 86 22 C82 24 76 22 70 20 C62 18 56 16 56 11 Z" fill={`url(#${c.id("head")})`} />
      <Blush c={c} x={76} y={15.4} rx={2.6} ry={1.5} />
      <path className={jawClass(c)} style={pivot(78, 21)} d="M78 20.6 C81 22.4 84 22.6 86 21.6 C85 23.6 81.6 24 78.6 22.6 Z" fill={c.p.dark} />
      <ellipse className={c.idle ? "pet-sniff" : undefined} cx="85.4" cy="17.8" rx="1" ry="0.7" fill={c.p.ink} opacity="0.7" />
      <path d={c.sad ? "M86 21.6 q-2 -1 -4 0.2" : "M86 20.6 q-2 1.2 -4 0.4"} stroke={c.p.ink} strokeWidth="0.8" strokeLinecap="round" fill="none" />
      {/* Довгі вії */}
      <g stroke={c.p.ink} strokeWidth="0.7" strokeLinecap="round">
        <path d="M71.6 6 l1 -1.8" />
        <path d="M73.4 6.8 l1.6 -1.4" />
      </g>
    </>
  ),
  earPivot: { far: [62, 4], near: [65, 4] },
  farEar: ({ p }) => <path d="M60.6 5 L60.6 -1.6 L63.6 3.6 Z" fill={p.far} strokeLinejoin="round" />,
  nearEar: ({ p }) => (
    <>
      <path d="M62.6 4.4 L63.6 -3.4 L67 3.2 Z" fill={p.dark} strokeLinejoin="round" />
      <path d="M63.6 3.4 L64 -0.6 L65.6 2.8 Z" fill={p.inner} />
    </>
  ),
  eye: { x: 71, y: 9, r: 2.6 },
  eggSpots: "#f472b6",
  legs: {
    near: [
      { hipX: 28, hipY: 38, thigh: 12, shin: 12, thighW: 8, shinW: 4.6, toes: 0 },
      { hipX: 54, hipY: 38, thigh: 12, shin: 12, thighW: 6, shinW: 4.4, toes: 0 },
    ],
    far: [
      { hipX: 34, hipY: 38, thigh: 12, shin: 12, thighW: 7, shinW: 4.4, toes: 0 },
      { hipX: 59, hipY: 38, thigh: 12, shin: 12, thighW: 5.4, shinW: 4.2, toes: 0 },
    ],
  },
  tuck: true,
  mouth: { x: 84, y: 22 },
  scruff: { x: 55, y: 13 },
  crown: { x: 62, y: -1 },
  poses: {
    sleep: "translate(0 20)",
    study: "translate(0 20) rotate(-18 22 42)",
    bath: "translate(0 20)",
  },
};
