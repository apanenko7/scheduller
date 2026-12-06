"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Показники, що падають з часом */
export type PetStat = "satiety" | "energy" | "joy" | "cleanliness";

export interface PetState extends Record<PetStat, number> {
  /** Знання тільки ростуть: капібара набирає їх, сидячи на поточному уроці */
  knowledge: number;
  /** Коли вилупилася з яйця. null — ще яйце */
  bornAt: number | null;
  /** Чи розгорнута панель. null — користувач ще не вибирав */
  panelOpen: boolean | null;
  updatedAt: number;
}

export type PetChange = Partial<Record<PetStat | "knowledge", number>>;

export const PET_KEY = "capybaraPet";

export const PET_STATS: { key: PetStat; label: string; emoji: string }[] = [
  { key: "satiety", label: "Ситість", emoji: "🍊" },
  { key: "energy", label: "Енергія", emoji: "💤" },
  { key: "joy", label: "Настрій", emoji: "⚽" },
  { key: "cleanliness", label: "Чистота", emoji: "🛁" },
];

/** Скільки пунктів за годину втрачає кожен показник: ситість сідає з 100 до 0 за 8 годин */
const DECAY_PER_HOUR: Record<PetStat, number> = {
  satiety: 12.5,
  energy: 8,
  joy: 15,
  cleanliness: 6,
};
/** Кожна купка на екрані потроху знижує чистоту */
const POOP_DIRT_PER_HOUR = 6;
/** Уві сні енергія не падає, а відновлюється */
const SLEEP_ENERGY_PER_HOUR = 60;
/** За час, поки сторінка була закрита, віднімаємо не більше ніж за стільки годин... */
const OFFLINE_MAX_HOURS = 6;
/** ...і не нижче цього рівня: після вихідних капібара сумна, але не «на нулі» */
const OFFLINE_FLOOR = 20;
const TICK_MS = 10_000;
/** За стільки капібарка з немовляти виростає в дорослу */
export const GROW_MS = 7 * 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Нижче цього показник вважається потребою: капібара про нього мріє */
export const PET_NEED = 30;
/** Нижче цього капібара сумує */
export const PET_SAD = 20;

const clampStat = (value: number) => Math.min(100, Math.max(0, value));

const freshPet = (now: number): PetState => ({ satiety: 80, energy: 80, joy: 80, cleanliness: 80, knowledge: 0, bornAt: null, panelOpen: null, updatedAt: now });

const loadPet = (now: number): PetState => {
  try {
    const saved = JSON.parse(localStorage.getItem(PET_KEY) ?? "null") as Partial<PetState> | null;
    if (!saved || typeof saved.updatedAt !== "number") return freshPet(now);

    const pet = { ...freshPet(now), ...saved };
    // Яйце не голодує і не брудниться
    if (pet.bornAt === null) return { ...pet, updatedAt: now };
    const hours = Math.min(OFFLINE_MAX_HOURS, Math.max(0, (now - saved.updatedAt) / 3_600_000));
    for (const { key } of PET_STATS) {
      // Те, що вже нижче порогу, далі не опускаємо
      if (pet[key] > OFFLINE_FLOOR) pet[key] = Math.max(OFFLINE_FLOOR, pet[key] - DECAY_PER_HOUR[key] * hours);
    }
    return { ...pet, updatedAt: now };
  } catch {
    return freshPet(now);
  }
};

/** Найгостріша потреба: найнижчий показник під порогом */
export const petNeed = (pet: PetState | null) => {
  if (!pet) return null;
  const lowest = PET_STATS.reduce((min, stat) => (pet[stat.key] < pet[min.key] ? stat : min));
  return pet[lowest.key] < PET_NEED ? lowest : null;
};

/**
 * Наскільки виросла: 0 — щойно вилупилася, 1 — доросла.
 * Рахуємо від updatedAt, а не від Date.now(), щоб рендер лишався чистим
 */
export const petGrowth = (pet: PetState | null) => (pet?.bornAt ? Math.min(1, Math.max(0, (pet.updatedAt - pet.bornAt) / GROW_MS)) : 0);

/** Повних днів від народження */
export const petAgeDays = (pet: PetState | null) => (pet?.bornAt ? Math.floor((pet.updatedAt - pet.bornAt) / DAY_MS) : 0);

export const petStage = (growth: number) => (growth >= 1 ? "доросла" : growth >= 0.6 ? "підліток" : growth >= 0.25 ? "малюк" : "немовля");

export const petIsSad = (pet: PetState | null) => !!pet && PET_STATS.some(({ key }) => pet[key] < PET_SAD);

interface UsePetOptions {
  /** Під час уроку показники не падають */
  paused: boolean;
  sleeping: boolean;
  poops: number;
}

/**
 * Стан капібари-тамагочі. Показники падають раз на 10 секунд і зберігаються
 * в localStorage, тож React перемальовується рідко
 */
export function usePet({ paused, sleeping, poops }: UsePetOptions) {
  // До монтування localStorage недоступний: на сервері стан порожній
  const [pet, setPet] = useState<PetState | null>(null);
  const options = useRef({ paused, sleeping, poops });

  useEffect(() => {
    options.current = { paused, sleeping, poops };
  }, [paused, sleeping, poops]);

  useEffect(() => {
    const load = () => setPet(loadPet(Date.now()));
    // Відкладено на кадр, щоб не смикати рендер прямо в ефекті
    const frame = requestAnimationFrame(load);

    const tick = setInterval(() => {
      setPet((current) => {
        if (!current) return current;
        const now = Date.now();
        const hours = Math.min(TICK_MS * 3, now - current.updatedAt) / 3_600_000;
        const { paused: onLesson, sleeping: asleep, poops: poopCount } = options.current;
        const next = { ...current, updatedAt: now };

        if (current.bornAt === null) return next;
        if (!onLesson) {
          for (const { key } of PET_STATS) next[key] = clampStat(next[key] - DECAY_PER_HOUR[key] * hours);
          next.cleanliness = clampStat(next.cleanliness - POOP_DIRT_PER_HOUR * poopCount * hours);
        }
        if (asleep) next.energy = clampStat(current.energy + SLEEP_ENERGY_PER_HOUR * hours);
        return next;
      });
    }, TICK_MS);

    return () => {
      cancelAnimationFrame(frame);
      clearInterval(tick);
    };
  }, []);

  useEffect(() => {
    if (pet) localStorage.setItem(PET_KEY, JSON.stringify(pet));
  }, [pet]);

  const change = useCallback((delta: PetChange) => {
    setPet((current) => {
      if (!current) return current;
      const next = { ...current };
      for (const { key } of PET_STATS) if (delta[key]) next[key] = clampStat(next[key] + (delta[key] ?? 0));
      if (delta.knowledge) next.knowledge += delta.knowledge;
      return next;
    });
  }, []);

  /** Вилупилася: свіжа, весела й чиста, а голод уже трохи відчуває */
  const hatch = useCallback(() => {
    const now = Date.now();
    setPet((current) => (current ? { ...current, satiety: 70, energy: 90, joy: 95, cleanliness: 100, knowledge: 0, bornAt: now, updatedAt: now } : current));
  }, []);

  const setPanelOpen = useCallback((open: boolean) => setPet((current) => (current ? { ...current, panelOpen: open } : current)), []);

  return { pet, change, hatch, setPanelOpen };
}
