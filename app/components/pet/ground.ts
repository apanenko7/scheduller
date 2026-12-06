// Без "use client": GROUND_H потрібен і серверній сторінці для відступу знизу

/** Висота смуги внизу сторінки, де живе тваринка: розклад над нею не ховається */
export const GROUND_H = 100;

export interface Ground {
  id: string;
  emoji: string;
  name: string;
  /** CSS-фон смуги */
  background: string;
}

export const GROUNDS: Ground[] = [
  {
    id: "grass",
    emoji: "🌿",
    name: "Трава",
    background: "linear-gradient(#22c55e 0 4px, #4ade80 4px, #16a34a)",
  },
  {
    id: "meadow",
    emoji: "🌼",
    name: "Луг",
    background:
      "radial-gradient(circle at 20% 40%, #fde047 0 3px, transparent 4px) 0 0 / 70px 50px, radial-gradient(circle at 70% 75%, #f9a8d4 0 3px, transparent 4px) 0 0 / 90px 60px, linear-gradient(#22c55e 0 4px, #86efac 4px, #22c55e)",
  },
  {
    id: "sand",
    emoji: "🏖️",
    name: "Пляж",
    background:
      "linear-gradient(#38bdf8 0 22%, #7dd3fc 22% 30%, #fde68a 30%, #f59e0b)",
  },
  {
    id: "snow",
    emoji: "❄️",
    name: "Сніг",
    background: "linear-gradient(#ffffff 0 4px, #f1f5f9 4px, #cbd5e1)",
  },
  {
    id: "autumn",
    emoji: "🍂",
    name: "Осінь",
    background:
      "radial-gradient(ellipse at 30% 50%, #ea580c 0 4px, transparent 5px) 0 0 / 60px 40px, radial-gradient(ellipse at 75% 30%, #facc15 0 3px, transparent 4px) 0 0 / 80px 45px, linear-gradient(#a16207 0 4px, #854d0e 4px, #713f12)",
  },
  {
    id: "wood",
    emoji: "🪵",
    name: "Підлога",
    background:
      "repeating-linear-gradient(90deg, transparent 0 118px, #78350f 118px 120px), linear-gradient(#92400e 0 4px, #b45309 4px, #92400e)",
  },
  {
    id: "moon",
    emoji: "🌕",
    name: "Місяць",
    background:
      "radial-gradient(circle at 25% 60%, #64748b 0 7px, transparent 8px) 0 0 / 140px 100px, radial-gradient(circle at 70% 35%, #64748b 0 4px, transparent 5px) 0 0 / 90px 100px, linear-gradient(#cbd5e1 0 4px, #94a3b8 4px, #64748b)",
  },
  {
    id: "none",
    emoji: "🌌",
    name: "Без фону",
    background: "transparent",
  },
];
