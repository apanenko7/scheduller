import React from "react";
import { AnimalSpec } from "../types";
import { Blush, Whiskers, jawClass, pivot, tailClass } from "./parts";

/** Зайчик: довгі вуха, хвостик-помпон, велике заднє стегно. Не крокує, а скаче */
export const bunny: AnimalSpec = {
  id: "bunny",
  name: "Зайчик",
  emoji: "🐰",
  gait: "hop",
  palette: {
    back: "#b9a58f",
    fur: "#dccdbb",
    bottom: "#efe5d8",
    dark: "#a8937c",
    far: "#8f7b66",
    light: "#fbf6f0",
    belly: "#fbf7f2",
    ink: "#2b2018",
    sole: "#c7a594",
    inner: "#f3b6c0",
    blush: "#f5a3b3",
    lid: "#d2c0ab",
    iris: "#3b2618",
  },
  body: "M22 40 C20 28 28 20 40 20 C52 20 60 26 61 36 C62 46 54 50 41 50 C29 50 23 47 22 40 Z",
  bodyDetail: ({ p }) => (
    <>
      <ellipse cx="44" cy="51" rx="18" ry="7" fill={p.belly} opacity="0.9" />
      <path d="M27 28 C30 23 35 21 41 21" stroke={p.light} strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.7" />
    </>
  ),
  behind: (c) => <circle className={tailClass(c)} style={pivot(23, 37)} cx="21" cy="36" r="5" fill="#fff" />,
  neck: { x: 56, y: 30 },
  head: (c) => (
    <>
      <path d="M54 26 C54 17 60 13 67 13 C75 13 80 18 81.4 24 C82.4 30 77 34 69 34 C61 34 54 32 54 26 Z" fill={`url(#${c.id("head")})`} />
      <ellipse cx="77" cy="27.4" rx="4.4" ry="3.6" fill={c.p.light} />
      <Blush c={c} x={72.4} y={27.6} rx={2.6} ry={1.6} />
      <path className={jawClass(c)} style={pivot(75, 31)} d="M75 30.6 C77 32.6 80 32 81 30.4 C80.4 32.6 77.6 33.6 75.6 32.4 Z" fill={c.p.dark} />
      <ellipse className={c.idle ? "pet-sniff" : undefined} cx="80.8" cy="25.2" rx="1.4" ry="1.05" fill="#e88a9a" />
      <path
        d={c.sad ? "M80.6 26.4 v1.4 M80.6 28.6 q-1.2 -0.8 -2.2 0 M80.6 28.6 q1 -0.8 2 0" : "M80.6 26.4 v1.4 M80.6 27.8 q-1.2 1 -2.2 0.2 M80.6 27.8 q1 1 2 0.2"}
        stroke={c.p.ink}
        strokeWidth="0.75"
        strokeLinecap="round"
        fill="none"
      />
      <Whiskers c={c} x={79} y={26.4} len={9} count={3} />
    </>
  ),
  earPivot: { far: [63, 15], near: [66, 15] },
  // Довгі вуха: сумний зайчик їх опускає
  farEar: ({ p }) => <path d="M60.6 15.6 C57.6 6 58.6 -6 62.6 -10 C66 -6 66.4 5 65 15.6 Z" fill={p.far} />,
  nearEar: ({ p }) => (
    <>
      <path d="M64 15.6 C63 4 66 -8 71 -11 C74 -6 72.4 6 69 16.4 Z" fill={p.dark} />
      <path d="M66 13 C65.6 4 67.6 -5 70.6 -7.6 C71.6 -3 70 6 68 13 Z" fill={p.inner} />
    </>
  ),
  eye: { x: 69.4, y: 21.4, r: 2.8 },
  legs: {
    near: [
      { hipX: 32, hipY: 45, thigh: 8, shin: 9, thighW: 14, shinW: 5, toes: 3 },
      { hipX: 54, hipY: 46, thigh: 8, shin: 8, thighW: 5, shinW: 4, toes: 3 },
    ],
    far: [
      { hipX: 39, hipY: 45, thigh: 8, shin: 9, thighW: 11, shinW: 4.6, toes: 3 },
      { hipX: 59, hipY: 46, thigh: 8, shin: 8, thighW: 4.6, shinW: 4, toes: 3 },
    ],
  },
  tuck: true,
  mouth: { x: 78, y: 31 },
  scruff: { x: 54, y: 22 },
  crown: { x: 66, y: 10 },
};
