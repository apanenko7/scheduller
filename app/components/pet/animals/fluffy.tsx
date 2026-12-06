import React from "react";
import { AnimalSpec } from "../types";
import { Blush, jawClass, pivot, tailClass } from "./parts";

/** Коло з пухнастим краєм: bumps горбиків шерсті по колу */
const fluff = (cx: number, cy: number, r: number, bumps: number) => {
  const step = (Math.PI * 2) / bumps;
  const point = (angle: number, radius: number) => `${(cx + Math.cos(angle) * radius).toFixed(2)} ${(cy + Math.sin(angle) * radius).toFixed(2)}`;
  let d = `M${point(0, r)}`;
  for (let i = 0; i < bumps; i++) {
    const mid = (i + 0.5) * step;
    d += ` Q${point(mid, r * 1.13)} ${point((i + 1) * step, r)}`;
  }
  return `${d} Z`;
};

const BODY = fluff(44, 42, 18, 16);
const HEAD = fluff(68, 25, 15, 14);

/**
 * Пухнастик — своє створіння, не копія чужого персонажа: бузкова пухнаста кулька
 * з вушками-китичками, великими очима й носиком-сердечком. Не ходить, а підскакує
 */
export const fluffy: AnimalSpec = {
  id: "fluffy",
  name: "Пухнастик",
  emoji: "💜",
  gait: "hop",
  palette: {
    back: "#9a7ef0",
    fur: "#c4b5fd",
    bottom: "#ddd6fe",
    dark: "#7c5cd6",
    far: "#6a4cc2",
    light: "#ede9fe",
    belly: "#f5f3ff",
    ink: "#2e1065",
    sole: "#6a4cc2",
    inner: "#f9a8d4",
    blush: "#f9a8d4",
    lid: "#b59cf7",
    iris: "#0ea5e9",
  },
  body: BODY,
  bodyDetail: ({ p }) => <ellipse cx="50" cy="48" rx="11" ry="9" fill={p.belly} opacity="0.9" />,
  behind: (c) => <path className={tailClass(c)} style={pivot(27, 40)} d={fluff(24, 40, 5, 8)} fill={c.p.light} />,
  neck: { x: 62, y: 34 },
  head: (c) => (
    <>
      <path d={HEAD} fill={`url(#${c.id("head")})`} />
      <Blush c={c} x={76} y={31} rx={3} ry={1.8} />
      {/* Носик-сердечко */}
      <path className={c.idle ? "pet-sniff" : undefined} d="M80.6 29.2 c-1.2 -1.6 -3.4 -0.4 -2 1.4 l2 1.8 l2 -1.8 c1.4 -1.8 -0.8 -3 -2 -1.4 Z" fill="#f472b6" />
      <path
        className={jawClass(c)}
        style={pivot(80, 34)}
        d={c.sad ? "M77.6 35.4 q2.6 -1.6 5 0" : "M77.6 33.6 q2.6 2 5 0"}
        stroke={c.p.ink}
        strokeWidth="0.9"
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  earPivot: { far: [64, 13], near: [71, 12] },
  // Вушка-китички
  farEar: ({ p }) => <path d="M61 15 C57 7 57.6 -1 62.4 -5 C63.6 2 65.6 8 67.6 12 Z" fill={p.far} />,
  nearEar: ({ p }) => (
    <>
      <path d="M67.6 13 C66.6 4 70 -3 76 -5 C74.4 2 74.4 8 74.6 13 Z" fill={p.dark} />
      <path d="M70 11 C70 5 71.6 1 74 -1.4 C72.8 4 72.8 8 73 11 Z" fill={p.inner} opacity="0.8" />
    </>
  ),
  eye: { x: 71, y: 23.4, r: 5 },
  legs: {
    near: [
      { hipX: 36, hipY: 54, thigh: 3, shin: 5, thighW: 7, shinW: 7, toes: 3 },
      { hipX: 54, hipY: 54, thigh: 3, shin: 5, thighW: 7, shinW: 7, toes: 3 },
    ],
    far: [
      { hipX: 42, hipY: 54, thigh: 3, shin: 5, thighW: 6, shinW: 6, toes: 3 },
      { hipX: 60, hipY: 54, thigh: 3, shin: 5, thighW: 6, shinW: 6, toes: 3 },
    ],
  },
  tuck: false,
  mouth: { x: 80, y: 35 },
  scruff: { x: 58, y: 24 },
  crown: { x: 68, y: 9 },
  poses: {
    sleep: "translate(0 6)",
    study: "translate(0 4)",
    squat: "translate(0 3)",
    bath: "translate(0 14)",
  },
};
