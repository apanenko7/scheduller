import React from "react";
import { AnimalSpec } from "../types";
import { Blush, jawClass, pivot, tailClass } from "./parts";

const PLATES: [number, number][] = [
  [28, 24.6],
  [35, 21.6],
  [42, 20.6],
  [49, 21],
  [56, 23.4],
];

/** Динозаврик: зелений, з помаранчевим гребенем на спині й товстим хвостом */
export const dino: AnimalSpec = {
  id: "dino",
  name: "Динозаврик",
  emoji: "🦕",
  gait: "walk",
  palette: {
    back: "#3f9d4b",
    fur: "#5cbf5c",
    bottom: "#8fd88a",
    dark: "#2f7d3a",
    far: "#276b31",
    light: "#b8f0b0",
    belly: "#d7f5c8",
    ink: "#16301a",
    sole: "#276b31",
    inner: "#2f7d3a",
    blush: "#f59e9e",
    lid: "#4cae4c",
    iris: "#3b2a10",
  },
  body: "M22 38 C22 27 31 21 44 21 C57 21 65 26 66 35 C67 45 59 49 45 49 C32 49 22 46 22 38 Z",
  bodyDetail: ({ p }) => (
    <>
      <ellipse cx="46" cy="50" rx="21" ry="7.4" fill={p.belly} />
      <g stroke={p.belly} strokeWidth="0.6" opacity="0.7">
        <path d="M30 44.6 h30 M29 47 h32" />
      </g>
      <g fill={p.dark} opacity="0.55">
        <circle cx="34" cy="30" r="1.8" />
        <circle cx="44" cy="27" r="1.4" />
        <circle cx="52" cy="31" r="2" />
        <circle cx="40" cy="35" r="1.2" />
      </g>
    </>
  ),
  behind: (c) => (
    <>
      {/* Гребінь: основа ховається за спиною */}
      {PLATES.map(([x, y]) => (
        <path key={x} d={`M${x - 3.4} ${y + 3} L${x} ${y - 4.4} L${x + 3.4} ${y + 3} Z`} fill="#f6a03c" stroke="#d97f1e" strokeWidth="0.6" strokeLinejoin="round" />
      ))}
      <path className={tailClass(c)} style={pivot(24, 38)} d="M25 33 C15 33 6 39 0 47 C8 48.6 18 46.6 27 44 Z" fill={c.p.fur} />
    </>
  ),
  neck: { x: 61, y: 30 },
  head: (c) => (
    <>
      <path d="M57 26 C57 17 64 12 73 12 C83 12 90 17 92 24 C93 30 88 34 80 34 C68 35 57 33 57 26 Z" fill={`url(#${c.id("head")})`} />
      <g fill={c.p.dark} opacity="0.5">
        <circle cx="68" cy="16.6" r="1.2" />
        <circle cx="64" cy="20" r="0.9" />
      </g>
      <Blush c={c} x={81} y={27.4} rx={3} ry={1.7} />
      <path className={jawClass(c)} style={pivot(80, 32)} d="M78 31.6 C83 34.4 88 33.6 91 30 C90.6 33.6 85 36 79 34 Z" fill={c.p.dark} />
      <g className={c.idle ? "pet-sniff" : undefined} fill={c.p.ink}>
        <circle cx="89.6" cy="21.6" r="0.7" />
        <circle cx="91" cy="22.6" r="0.7" />
      </g>
      {/* Широка усмішка */}
      <path d={c.sad ? "M91 30 q-5 -3 -11 0" : "M91 27 q-5 4.4 -11 1.4"} stroke={c.p.ink} strokeWidth="0.9" strokeLinecap="round" fill="none" />
    </>
  ),
  eye: { x: 75, y: 20, r: 3 },
  legs: {
    near: [
      { hipX: 31, hipY: 44, thigh: 8, shin: 10, thighW: 10, shinW: 7, toes: 3 },
      { hipX: 56, hipY: 44, thigh: 8, shin: 10, thighW: 8, shinW: 6.6, toes: 3 },
    ],
    far: [
      { hipX: 38, hipY: 44, thigh: 8, shin: 10, thighW: 9, shinW: 6.6, toes: 3 },
      { hipX: 61, hipY: 44, thigh: 8, shin: 10, thighW: 7, shinW: 6.2, toes: 3 },
    ],
  },
  tuck: true,
  mouth: { x: 87, y: 32 },
  scruff: { x: 59, y: 24 },
  crown: { x: 73, y: 8 },
};
