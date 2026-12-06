import React from "react";
import { AnimalSpec } from "../types";
import { Blush, jawClass, pivot, tailClass } from "./parts";

/** Тюлень: лежить на животі, голова піднята, повзе хвилею. Лап немає — лише ласти */
export const seal: AnimalSpec = {
  id: "seal",
  name: "Тюлень",
  emoji: "🦭",
  gait: "slide",
  palette: {
    back: "#6f7c8b",
    fur: "#9ba8b6",
    bottom: "#c9d2dc",
    dark: "#5d6875",
    far: "#4b5560",
    light: "#e3e9ef",
    belly: "#dfe5eb",
    ink: "#1d232a",
    sole: "#5d6875",
    inner: "#5d6875",
    blush: "#f2a6b0",
    lid: "#8794a3",
    iris: "#16181c",
  },
  body: "M12 57 C9 51 17 45 30 43 C44 41 55 38 63 35 C72 32 79 38 79 47 C79 57 71 62 56 62.6 C40 63.4 18 62.6 12 57 Z",
  bodyDetail: ({ p }) => (
    <>
      <ellipse cx="50" cy="64" rx="30" ry="6" fill={p.belly} opacity="0.85" />
      {/* Плямки на спині */}
      <g fill={p.dark} opacity="0.45">
        <ellipse cx="30" cy="47" rx="2" ry="1.3" />
        <ellipse cx="40" cy="44" rx="1.6" ry="1.1" />
        <ellipse cx="48" cy="47.6" rx="2.2" ry="1.4" />
        <ellipse cx="58" cy="42" rx="1.6" ry="1.1" />
        <ellipse cx="22" cy="52" rx="1.4" ry="1" />
      </g>
      <path d="M22 48 C32 44 46 42 58 38" stroke={p.light} strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.5" />
    </>
  ),
  // Задні ласти
  behind: (c) => <path className={tailClass(c)} style={pivot(13, 57)} d="M13 56 C8 51 2 50 0 53 C2 55.6 4 57 2.6 60.6 C6 61 10 59.4 13 58.6 Z" fill={c.p.dark} />,
  // Передня ласта змахує, коли повзе
  front: (c) => (
    <path className={c.animate && (c.stepping || c.happy) ? "pet-flap" : undefined} style={pivot(62, 52)} d="M61 51 C65 55 70 59 75 61.6 C71 63.4 64 61.4 59.4 56.6 Z" fill={c.p.dark} />
  ),
  neck: { x: 70, y: 40 },
  head: (c) => (
    <>
      <path d="M65 30 C65 21 72 17 80 17 C88 17 93.4 22 93.4 29 C93.4 35 88 39 80 39 C72 39 65 36 65 30 Z" fill={`url(#${c.id("head")})`} />
      {/* Пухкі подушечки з вусами */}
      <ellipse className={jawClass(c)} style={pivot(84, 33)} cx="88" cy="32" rx="4.4" ry="3" fill={c.p.light} />
      <Blush c={c} x={82} y={32} rx={2.6} ry={1.6} />
      <ellipse className={c.idle ? "pet-sniff" : undefined} cx="92" cy="29.2" rx="1.5" ry="1" fill={c.p.ink} />
      <path d={c.sad ? "M91.4 35.4 q-2 -1.2 -4 0" : "M91.6 33 q-1.6 1.6 -4 1"} stroke={c.p.ink} strokeWidth="0.8" strokeLinecap="round" fill="none" />
      <g fill={c.p.ink} opacity="0.5">
        <circle cx="86.6" cy="31" r="0.4" />
        <circle cx="88.4" cy="31.2" r="0.4" />
        <circle cx="87.4" cy="32.6" r="0.4" />
      </g>
      <g className={c.idle || c.chewing ? "pet-whisker" : undefined} style={pivot(89, 32)} stroke={c.p.ink} strokeWidth="0.45" strokeLinecap="round" fill="none" opacity="0.6">
        <path d="M89 31 q5 -1.6 9.4 -2.6" />
        <path d="M89 32 q5 0 9.6 0.6" />
        <path d="M89 33 q4.6 1.4 9 3" />
      </g>
    </>
  ),
  eye: { x: 80, y: 25.4, r: 3.6 },
  legs: { near: [], far: [] },
  tuck: false,
  mouth: { x: 89, y: 35 },
  scruff: { x: 68, y: 33 },
  crown: { x: 80, y: 13 },
  poses: {
    sleep: "translate(0 3)",
    study: "translate(0 2)",
    squat: "translate(0 1)",
    bath: "translate(0 8)",
  },
};
