import React from "react";
import { AnimalSpec } from "../types";
import { Blush, Whiskers, jawClass, pivot } from "./parts";

/** Морська свинка: триколірна булочка без шиї й без хвоста, на коротеньких лапках */
export const guineaPig: AnimalSpec = {
  id: "guineaPig",
  name: "Морська свинка",
  emoji: "🐹",
  gait: "walk",
  palette: {
    back: "#e9d8bf",
    fur: "#f6ead8",
    bottom: "#fff7ec",
    dark: "#8a5229",
    far: "#74431f",
    light: "#fffaf2",
    belly: "#fffaf2",
    ink: "#2a1b10",
    sole: "#e9a99a",
    inner: "#e9a99a",
    blush: "#f4a3a3",
    lid: "#e6d3b8",
    iris: "#1f140c",
  },
  body: "M16 42 C14 30 24 24 40 24 C56 24 66 28 70 38 C72 48 64 54 46 54 C28 54 17 52 16 42 Z",
  bodyDetail: () => (
    <>
      {/* Руда пляма на крупі й коричнева посередині */}
      <ellipse cx="27" cy="33" rx="14" ry="11" fill="#d8873f" />
      <ellipse cx="50" cy="30" rx="9" ry="7" fill="#6d4223" />
      <path d="M22 30 C26 26 32 25 38 25" stroke="#f4b77a" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
    </>
  ),
  overlay: () => (
    <g stroke="#8a5229" strokeWidth="0.7" strokeLinecap="round" fill="none" opacity="0.45">
      <path d="M24 30 q2.4 -1.6 5 -1.2" />
      <path d="M33 34 q2.4 -1.4 4.6 -1" />
      <path d="M58 33 q2 -1.2 4 -0.8" />
    </g>
  ),
  neck: { x: 65, y: 37 },
  head: (c) => (
    <>
      <path d="M62 34 C62 25 69 21 77 21 C86 21 92 26 93 33 C94 40 88 44 79 44 C69 44 62 41 62 34 Z" fill={`url(#${c.id("head")})`} />
      {/* Руда пляма через око до вуха */}
      <path d="M65 26 C69 21.6 77 21 81 24 C83 28 80 33 75 34 C69 35 64 32 65 26 Z" fill="#d8873f" />
      <Blush c={c} x={84.4} y={36.4} rx={2.6} ry={1.5} />
      <path className={jawClass(c)} style={pivot(85, 40)} d="M85 40 C87.6 41.6 90.6 41 92 39.4 C91.4 41.6 88.4 42.8 85.6 41.8 Z" fill="#e3cfb4" />
      <ellipse className={c.idle ? "pet-sniff" : undefined} cx="92.2" cy="33" rx="1.6" ry="1.2" fill="#e08a8a" />
      <path d={c.sad ? "M92 34.4 v1.6 M92 36.8 q-1.2 -0.8 -2.4 0" : "M92 34.4 v1.6 q-1 1.2 -2.4 0.4"} stroke={c.p.ink} strokeWidth="0.75" strokeLinecap="round" fill="none" />
      <Whiskers c={c} x={89.4} y={35} len={8} count={3} />
    </>
  ),
  earPivot: { far: [70, 24], near: [67, 26] },
  // Вушка-пелюстки
  farEar: ({ p }) => <path d="M70 24 C67 19.6 72.6 18.4 74 22.4 C73.4 24.2 71.6 24.6 70 24 Z" fill={p.inner} opacity="0.85" />,
  nearEar: ({ p }) => <path d="M66.4 25.6 C61.6 23.4 62 29.6 66 30.6 C67.6 29.8 68.2 27.6 66.4 25.6 Z" fill={p.inner} />,
  eye: { x: 77.6, y: 28.4, r: 2.6 },
  legs: {
    near: [
      { hipX: 26, hipY: 52, thigh: 4, shin: 6, thighW: 8, shinW: 5, toes: 3 },
      { hipX: 57, hipY: 52, thigh: 4, shin: 6, thighW: 6, shinW: 4.6, toes: 4 },
    ],
    far: [
      { hipX: 33, hipY: 52, thigh: 4, shin: 6, thighW: 7, shinW: 4.6, toes: 3 },
      { hipX: 63, hipY: 52, thigh: 4, shin: 6, thighW: 5.6, shinW: 4.4, toes: 4 },
    ],
  },
  tuck: false,
  mouth: { x: 89, y: 41 },
  scruff: { x: 62, y: 28 },
  crown: { x: 77, y: 18 },
  poses: {
    sleep: "translate(0 4)",
    study: "translate(0 3) rotate(-6 20 54)",
    squat: "translate(0 2)",
    bath: "translate(0 16)",
  },
};
