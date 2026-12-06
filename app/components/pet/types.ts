import { ReactNode } from "react";

export type AnimalId = "capybara" | "kitten" | "puppy" | "panda" | "fluffy" | "bunny" | "raccoon" | "seal" | "guineaPig" | "unicorn" | "dino" | "penguin";

export interface Palette {
  /** Градієнт тулуба: спина, середина, низ */
  back: string;
  fur: string;
  bottom: string;
  /** Ближні лапи, ближнє вухо, штрихи шерсті */
  dark: string;
  /** Дальні лапи й вухо: темніші, щоб читалася глибина */
  far: string;
  light: string;
  belly: string;
  ink: string;
  /** Ступні або копитця */
  sole: string;
  /** Всередині вуха */
  inner: string;
  blush: string;
  /** Повіка: колір шкіри навколо ока */
  lid: string;
  iris: string;
}

/** Усе, що потрібно частинам тваринки, щоб намалюватися в потрібному стані */
export interface PartCtx {
  p: Palette;
  animate: boolean;
  /** Стоїть без діла: можна поводити носом, тремтіти вусами */
  idle: boolean;
  chewing: boolean;
  sad: boolean;
  petted: boolean;
  /** Радіє або біжить: хвіст виляє швидше */
  happy: boolean;
  stepping: boolean;
  /** Унікальний id для градієнтів і масок усередині цього спрайта */
  id: (name: string) => string;
}

export interface LegSpec {
  hipX: number;
  hipY: number;
  thigh: number;
  shin: number;
  thighW: number;
  shinW: number;
  /** 0 — копитце без пальчиків */
  toes: number;
  /** Свій колір лапи, якщо не такий, як шерсть (лапки пінгвіна) */
  fill?: string;
}

export type Gait = "walk" | "hop" | "waddle" | "slide";

/** Пози всього тіла, які тваринка може задати по-своєму (SVG transform) */
export type PoseName = "sleep" | "study" | "squat" | "bath";

export interface AnimalSpec {
  id: AnimalId;
  name: string;
  emoji: string;
  palette: Palette;
  gait: Gait;
  /** Контур тулуба в координатах 99×69, морда праворуч, лапи на рівні 64 */
  body: string;
  /** Усередині контуру тулуба: живіт, плями, смужки */
  bodyDetail?: (c: PartCtx) => ReactNode;
  /** Поверх тулуба, без обрізання: шерсть, грива */
  overlay?: (c: PartCtx) => ReactNode;
  /** Позаду тулуба: хвіст, гребінь */
  behind?: (c: PartCtx) => ReactNode;
  /** Поверх ближніх лап: ласти, крильця */
  front?: (c: PartCtx) => ReactNode;
  /** Навколо цієї точки голова піднімається, опускається й росте в малюка */
  neck: { x: number; y: number };
  /** Голова без ока й вух: форма, ніс, рот, щоки, вуса */
  head: (c: PartCtx) => ReactNode;
  farEar?: (c: PartCtx) => ReactNode;
  nearEar?: (c: PartCtx) => ReactNode;
  /** Точки, навколо яких вуха притискаються й опускаються */
  earPivot?: { far: [number, number]; near: [number, number] };
  eye: { x: number; y: number; r: number };
  /** Колір цяток на яйці, якщо темний колір шерсті на ньому не видно */
  eggSpots?: string;
  /** Ближні й дальні лапи. Пінгвін і тюлень мають свої */
  legs: { near: LegSpec[]; far: LegSpec[] };
  /** Чи підбирати лапи під себе уві сні й на уроці: лише в чотирилапих */
  tuck: boolean;
  /** Рот: туди тягнеться за мандаринкою і там тримає траву */
  mouth: { x: number; y: number };
  /** Загривок: за нього несуть мишкою */
  scruff: { x: number; y: number };
  /** Маківка: тут мандаринка у ванні й чубчик у малюка */
  crown: { x: number; y: number };
  poses?: Partial<Record<PoseName, string>>;
}
