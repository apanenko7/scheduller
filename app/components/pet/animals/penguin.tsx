import React from "react";
import { AnimalSpec } from "../types";
import { Blush, jawClass, pivot } from "./parts";

/** Пінгвін: стоїть на двох лапках і перевалюється з боку на бік, змахує крильцями */
export const penguin: AnimalSpec = {
  id: "penguin",
  name: "Пінгвін",
  emoji: "🐧",
  gait: "waddle",
  palette: {
    back: "#1f2937",
    fur: "#2f3a4c",
    bottom: "#374357",
    dark: "#18202c",
    far: "#111827",
    light: "#ffffff",
    belly: "#ffffff",
    ink: "#0b0f17",
    sole: "#f59e0b",
    inner: "#18202c",
    blush: "#f9a8b4",
    lid: "#2f3a4c",
    iris: "#1a1a1a",
  },
  // Тулуб стоїть вертикально, голова зверху
  body: "M34 58 C30 48 31 32 37 26 C42 21 56 21 61 26 C67 32 68 48 63 58 C58 63 40 63 34 58 Z",
  bodyDetail: ({ p }) => <ellipse cx="53" cy="45" rx="10" ry="16" fill={p.belly} />,
  // Крильце змахує, коли радіє або йде
  front: (c) => (
    <path
      className={c.animate && (c.happy || c.stepping) ? "pet-flap" : undefined}
      style={pivot(41, 31)}
      d="M41 30 C35 37 33.4 45 35.6 50 C39 46.4 42.4 38 43 31 Z"
      fill={c.p.dark}
    />
  ),
  neck: { x: 50, y: 26 },
  head: (c) => (
    <>
      <path d="M38.6 17 C38.6 9.6 43.6 5.6 50 5.6 C57 5.6 61.4 10 61.4 17 C61.4 23.4 57 27.4 50 27.4 C43.6 27.4 38.6 23.4 38.6 17 Z" fill={`url(#${c.id("head")})`} />
      {/* Біла «маска» навколо ока */}
      <path d="M51.4 11.6 C56.6 9.4 61.4 13.6 60.8 19 C59.4 23.4 55 24 51.6 22 C50 19 50 14 51.4 11.6 Z" fill="#fff" />
      <Blush c={c} x={57.4} y={20.6} rx={2} ry={1.3} />
      {/* Дзьобик: нижня половинка рухається, коли жує */}
      <path d="M60 16.6 L67.6 18.4 L60 19.6 Z" fill="#f59e0b" />
      <path className={jawClass(c)} style={pivot(60, 19.6)} d={c.sad ? "M60 19.6 L66 21.4 L60 21.4 Z" : "M60 19.6 L66.4 19.4 L60 21.2 Z"} fill="#d97706" />
    </>
  ),
  eye: { x: 55.4, y: 15.6, r: 2.1 },
  legs: {
    near: [
      { hipX: 45, hipY: 58, thigh: 1.5, shin: 3, thighW: 4, shinW: 5, toes: 3, fill: "#f59e0b" },
      { hipX: 55, hipY: 58, thigh: 1.5, shin: 3, thighW: 4, shinW: 5, toes: 3, fill: "#f59e0b" },
    ],
    far: [],
  },
  tuck: false,
  mouth: { x: 64, y: 20 },
  scruff: { x: 46, y: 22 },
  crown: { x: 50, y: 3 },
  poses: {
    sleep: "translate(0 4)",
    study: "translate(0 2)",
    squat: "translate(0 3)",
    bath: "translate(0 8)",
  },
};
