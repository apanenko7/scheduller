import React from "react";
import { AnimalSpec } from "../types";
import { Blush, jawClass, pivot, tailClass } from "./parts";

/** Цуценя: пісочне, з коричневою плямою на оці й висячими вухами */
export const puppy: AnimalSpec = {
  id: "puppy",
  name: "Цуценя",
  emoji: "🐶",
  gait: "walk",
  palette: {
    back: "#c98d4e",
    fur: "#e0ad72",
    bottom: "#f1d3a8",
    dark: "#8a5a2b",
    far: "#74481f",
    light: "#f7dcb4",
    belly: "#fbebd2",
    ink: "#2a1a10",
    sole: "#4a3021",
    inner: "#b5774a",
    blush: "#f0958a",
    lid: "#c99560",
    iris: "#4a2c17",
  },
  body: "M22 33 C22 24 30 20 43 20 C56 20 63 23 65 31 C66 41 58 46 44 46 C31 46 22 42 22 33 Z",
  bodyDetail: ({ p }) => (
    <>
      <ellipse cx="44" cy="47" rx="22" ry="7" fill={p.belly} opacity="0.85" />
      {/* Велика пляма на спині */}
      <path d="M30 20 C36 18 46 19 48 23 C49 28 41 30 34 28 C29 27 27 23 30 20 Z" fill={p.dark} opacity="0.55" />
    </>
  ),
  behind: (c) => (
    <path className={tailClass(c)} style={pivot(24, 29)} d="M24 30 C18 26 16 19 19.4 13.6" stroke={c.p.fur} strokeWidth="4" strokeLinecap="round" fill="none" />
  ),
  neck: { x: 60, y: 27 },
  head: (c) => (
    <>
      <path d="M61 19 C61 10 66 7 72 7 C79 7 83 11 83.4 16.4 C88 16.6 92.4 19 92.4 24 C92.4 29 87 31.4 81 31.4 C73 32 61 30 61 19 Z" fill={`url(#${c.id("head")})`} />
      <ellipse cx="86" cy="25" rx="6.6" ry="4.6" fill={c.p.light} />
      {/* Пляма навколо ока */}
      <ellipse cx="74.4" cy="15" rx="5.4" ry="4.8" fill={c.p.dark} opacity="0.5" />
      <Blush c={c} x={80} y={25} rx={2.8} ry={1.6} />
      <path className={jawClass(c)} style={pivot(80, 30)} d="M80 30 C84 32 88 31.5 90 29.4 C89 32 85 33.6 81 32.4 Z" fill={c.p.dark} />
      {/* Великий мокрий ніс */}
      <ellipse className={c.idle ? "pet-sniff" : undefined} cx="91" cy="21.6" rx="2.8" ry="2.1" fill={c.p.ink} />
      <ellipse cx="91.8" cy="20.9" rx="0.8" ry="0.5" fill="#fff" opacity="0.7" />
      <path d={c.sad ? "M90.6 27.4 q-1.6 -1.4 -3.6 0" : "M90.6 23.8 q-0.2 3 -3.4 3.2"} stroke={c.p.ink} strokeWidth="0.85" strokeLinecap="round" fill="none" />
      {/* Від радості язичок назовні */}
      {(c.happy || c.petted) && !c.sad && <path d="M86 27 q0.6 3.6 2.6 2.8 q1 -1 -0.2 -3.2 Z" fill="#ee7c8c" />}
    </>
  ),
  earPivot: { far: [65, 10], near: [68, 10] },
  farEar: ({ p }) => <path d="M63 9.6 C60 12 58.4 20 60 26 C62 27 64 22 66 13.6 Z" fill={p.far} />,
  nearEar: ({ p }) => <path d="M66 8.4 C62 11.6 61 21.6 64 29 C67 30 70 22 71 11.6 Z" fill={p.dark} />,
  eye: { x: 76, y: 16.4, r: 3 },
  legs: {
    near: [
      { hipX: 31, hipY: 41, thigh: 10, shin: 11, thighW: 9, shinW: 5, toes: 4 },
      { hipX: 56, hipY: 42, thigh: 10, shin: 10, thighW: 6, shinW: 4.6, toes: 4 },
    ],
    far: [
      { hipX: 38, hipY: 41, thigh: 10, shin: 11, thighW: 7, shinW: 4.6, toes: 4 },
      { hipX: 62, hipY: 42, thigh: 10, shin: 10, thighW: 5.4, shinW: 4.4, toes: 4 },
    ],
  },
  tuck: true,
  mouth: { x: 88, y: 29.6 },
  scruff: { x: 57, y: 20 },
  crown: { x: 72, y: 4 },
};
