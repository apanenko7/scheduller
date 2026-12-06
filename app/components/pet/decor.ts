"use client";

import { useCallback, useEffect, useState } from "react";
import { GROUNDS, Ground } from "./ground";

export type DecorCategory = "houses" | "plants" | "toys";

export interface DecorKind {
  id: string;
  emoji: string;
  name: string;
  category: DecorCategory;
  /** Розмір емодзі в пікселях: будиночок більший за квітку */
  size: number;
}

const kind = (category: DecorCategory, size: number) => (id: string, emoji: string, name: string): DecorKind => ({ id, emoji, name, category, size });
const house = kind("houses", 60);
const plant = kind("plants", 44);
const toy = kind("toys", 36);

export const DECOR_CATEGORIES: { id: DecorCategory; emoji: string; name: string }[] = [
  { id: "houses", emoji: "🏠", name: "Будиночки" },
  { id: "plants", emoji: "🌳", name: "Рослини" },
  { id: "toys", emoji: "🎈", name: "Інше" },
];

export const DECOR: DecorKind[] = [
  house("house", "🏠", "Будиночок"),
  house("cottage", "🏡", "Будинок із садом"),
  house("hut", "🛖", "Хатинка"),
  house("tent", "⛺", "Намет"),
  house("castle", "🏰", "Замок"),
  house("pagoda", "🏯", "Пагода"),
  plant("tree", "🌳", "Дерево"),
  plant("fir", "🌲", "Ялинка"),
  plant("palm", "🌴", "Пальма"),
  plant("cactus", "🌵", "Кактус"),
  plant("sunflower", "🌻", "Соняшник"),
  plant("tulip", "🌷", "Тюльпан"),
  plant("mushroom", "🍄", "Грибочок"),
  plant("sprout", "🌱", "Паросток"),
  toy("rock", "🪨", "Камінь"),
  toy("log", "🪵", "Колода"),
  toy("fountain", "⛲", "Фонтан"),
  toy("slide", "🛝", "Гірка"),
  toy("balloon", "🎈", "Кулька"),
  toy("teddy", "🧸", "Ведмедик"),
  toy("ball", "⚽", "М'яч"),
  toy("lamp", "🏮", "Ліхтарик"),
];

export const DECOR_BY_ID = Object.fromEntries(DECOR.map((item) => [item.id, item])) as Record<string, DecorKind>;

/** Більше не влізе: двір не має закривати весь розклад */
export const MAX_DECOR = 15;

export interface PlacedDecor {
  id: number;
  kind: string;
  /** Положення від 0 (лівий край) до 1 (правий): так двір не з'їжджає, коли змінюється ширина вікна */
  x: number;
}

const DECOR_KEY = "petDecor";

const loadDecor = (): PlacedDecor[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(DECOR_KEY) ?? "[]") as unknown;
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((item): item is PlacedDecor => typeof item?.id === "number" && typeof item?.x === "number" && item.kind in DECOR_BY_ID)
      .slice(0, MAX_DECOR)
      .map((item) => ({ id: item.id, kind: item.kind, x: Math.min(1, Math.max(0, item.x)) }));
  } catch {
    return [];
  }
};

/** Двір спільний для всіх тваринок: будиночки й рослини лишаються, коли міняєш тваринку */
export function useDecor() {
  const [items, setItems] = useState<PlacedDecor[] | null>(null);

  useEffect(() => {
    // Відкладено на кадр, щоб не смикати рендер прямо в ефекті
    const frame = requestAnimationFrame(() => setItems(loadDecor()));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (items) localStorage.setItem(DECOR_KEY, JSON.stringify(items));
  }, [items]);

  const place = useCallback(
    (kindId: string, x: number) =>
      setItems((current) => {
        if (!current || current.length >= MAX_DECOR) return current;
        const id = current.reduce((max, item) => Math.max(max, item.id), 0) + 1;
        return [...current, { id, kind: kindId, x }];
      }),
    [],
  );

  const move = useCallback((id: number, x: number) => setItems((current) => current?.map((item) => (item.id === id ? { ...item, x } : item)) ?? current), []);

  const remove = useCallback((id: number) => setItems((current) => current?.filter((item) => item.id !== id) ?? current), []);

  return { items: items ?? [], place, move, remove };
}

/** Ширина місця під прикрасу: емодзі трохи ширше за свій кегль */
export const decorWidth = (item: DecorKind) => Math.round(item.size * 1.25);

/** Точка відпускання по горизонталі → положення від 0 до 1 */
export const decorFraction = (clientX: number, item: DecorKind) => {
  const width = decorWidth(item);
  return Math.min(1, Math.max(0, (clientX - width / 2) / Math.max(1, window.innerWidth - width)));
};

/** id лотка: туди перетягують прикрасу, щоб прибрати */
export const DECOR_TRAY_ID = "decor-tray";

const GROUND_BY_ID = Object.fromEntries(GROUNDS.map((item) => [item.id, item])) as Record<string, Ground>;
const GROUND_KEY = "petGround";
const DEFAULT_GROUND = "grass";

/** Фон смуги, як і двір, спільний для всіх тваринок */
export function useGround() {
  const [ground, setGround] = useState<string | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const saved = localStorage.getItem(GROUND_KEY);
      setGround(saved && saved in GROUND_BY_ID ? saved : DEFAULT_GROUND);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (ground) localStorage.setItem(GROUND_KEY, ground);
  }, [ground]);

  // До завантаження null: смуга без фону, щоб не блимала трава замість збереженого
  return { ground: ground ? GROUND_BY_ID[ground] : null, setGround };
}
