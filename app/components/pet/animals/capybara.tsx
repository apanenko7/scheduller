import React from "react";
import { AnimalSpec } from "../types";
import { Blush, Mouth, Whiskers, cheekClass, jawClass, pivot } from "./parts";

export const capybara: AnimalSpec = {
  id: "capybara",
  name: "Капібара",
  emoji: "🦫",
  gait: "walk",
  palette: {
    back: "#6c4c31",
    fur: "#8d6748",
    bottom: "#a98260",
    dark: "#6f4f34",
    far: "#5a3f27",
    light: "#b48d66",
    belly: "#c9a47c",
    ink: "#24180f",
    sole: "#5c3f28",
    inner: "#c98f7a",
    blush: "#e8907e",
    lid: "#7a573a",
    iris: "#4a2c17",
  },
  // Тулуб-бочка з високим заокругленим задом і шиєю, що переходить у голову
  body: "M16 36 C15 22 27 15 45 15 C56 15 63 17 67 22 L71 34 C70 45 61 50 44 50 C28 50 17 47 16 36 Z",
  bodyDetail: ({ p }) => (
    <>
      <ellipse cx="44" cy="51" rx="27" ry="8" fill={p.belly} opacity="0.75" />
      <path d="M22 26 C25 20 32 17.5 40 17.2" stroke={p.light} strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.55" />
    </>
  ),
  // Шерсть: штрихи різної довжини йдуть за формою тіла, на загривку пасма
  overlay: ({ p }) => (
    <>
      <g stroke={p.dark} strokeLinecap="round" fill="none" opacity="0.75">
        <path d="M24 22 q3 -2.4 6.4 -2" strokeWidth="0.9" />
        <path d="M34 19 q3 -2 6 -1.6" strokeWidth="0.9" />
        <path d="M45 18.6 q3 -1.6 5.6 -0.8" strokeWidth="0.9" />
        <path d="M19.5 30 q2.6 -2.6 5.6 -2.6" strokeWidth="0.8" />
        <path d="M29 27 q3 -2 6 -1.6" strokeWidth="0.8" />
        <path d="M40 25.5 q2.4 -1.6 5 -1.2" strokeWidth="0.8" />
        <path d="M51 25 q2.4 -1.4 4.6 -0.6" strokeWidth="0.8" />
        <path d="M19 39 q2.2 -2 4.6 -2.2" strokeWidth="0.7" />
        <path d="M27 35 q2.6 -1.8 5 -1.4" strokeWidth="0.7" />
        <path d="M37 33.5 q2.2 -1.4 4.4 -1" strokeWidth="0.7" />
        <path d="M47 32.5 q2.2 -1.2 4.2 -0.6" strokeWidth="0.7" />
        <path d="M57 31 q1.8 -1 3.6 -0.4" strokeWidth="0.7" />
        <path d="M32 42 q2 -1.2 4 -1" strokeWidth="0.6" />
        <path d="M44 41 q2 -1 4 -0.6" strokeWidth="0.6" />
      </g>
      <g stroke="#5e412a" strokeWidth="1" strokeLinecap="round" fill="none">
        <path d="M57 17.4 q1.6 -2.6 3.6 -2.8" />
        <path d="M60.5 18.2 q1.8 -2.4 3.8 -2.2" />
        <path d="M54 17 q1.2 -2.4 3 -3" />
      </g>
    </>
  ),
  neck: { x: 66, y: 29 },
  // Широка голова з тупою «прямокутною» мордою, ніс-подушечка, вуса
  head: (c) => (
    <>
      <path
        d="M62.25 19.5 C62.25 11.25 69 8.25 77.25 9 C84 9.6 89.25 12.75 93.75 18 C96.9 21.75 96.9 28.5 93 31.2 C89.25 33.9 79.5 34.8 72.75 33.6 C66 32.4 62.25 27 62.25 19.5 Z"
        fill={`url(#${c.id("head")})`}
      />
      <path d="M84 11.6 C88.5 13.4 93 17 95 21.4" stroke={c.p.light} strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.65" />
      <path d="M70 30.5 C74 32.4 80 32.8 84 32" stroke={c.p.dark} strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.5" />
      <ellipse className={cheekClass(c)} cx="82" cy="25.6" rx="5.6" ry="4" fill={c.p.light} opacity="0.45" />
      <Blush c={c} x={82.4} y={25} />
      <path className={jawClass(c)} style={pivot(79, 32)} d="M79 31.6 C83 34.4 89.4 34 93 30.6 C92.6 33.6 87 36 80.4 34 Z" fill={c.p.dark} />
      <ellipse cx="92.6" cy="21.8" rx="3.8" ry="3.2" fill={c.p.sole} />
      <g className={c.idle ? "pet-sniff" : undefined}>
        <ellipse cx="94.2" cy="20.8" rx="1.15" ry="0.75" fill={c.p.ink} />
        <ellipse cx="91.4" cy="21.4" rx="0.8" ry="0.55" fill={c.p.ink} opacity="0.7" />
      </g>
      <path d="M93.4 24.8 v2.6" stroke={c.p.ink} strokeWidth="0.7" strokeLinecap="round" />
      <Mouth c={c} x={93.4} y={27.4} />
      <Whiskers c={c} x={89} y={25} />
    </>
  ),
  earPivot: { far: [73, 11], near: [67, 13] },
  farEar: ({ p }) => <ellipse cx="73" cy="8.6" rx="3.6" ry="3.4" fill={p.far} />,
  nearEar: ({ p }) => (
    <>
      <ellipse cx="67.4" cy="10.6" rx="4.4" ry="4.1" fill={p.dark} />
      <ellipse cx="67.8" cy="11.1" rx="2.2" ry="2" fill={p.inner} />
    </>
  ),
  eye: { x: 80.4, y: 16.6, r: 3.2 },
  legs: {
    near: [
      { hipX: 25, hipY: 40, thigh: 12, shin: 10, thighW: 12, shinW: 5.6, toes: 3 },
      { hipX: 56, hipY: 43, thigh: 9, shin: 10, thighW: 7, shinW: 5, toes: 4 },
    ],
    far: [
      { hipX: 33, hipY: 42, thigh: 10, shin: 10, thighW: 8, shinW: 5, toes: 3 },
      { hipX: 63, hipY: 43, thigh: 9, shin: 10, thighW: 6, shinW: 4.6, toes: 4 },
    ],
  },
  tuck: true,
  mouth: { x: 91, y: 32.6 },
  scruff: { x: 60, y: 16 },
  crown: { x: 78, y: 4.4 },
};
