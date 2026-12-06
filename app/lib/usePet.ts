"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_ANIMAL, isAnimalId } from "../components/pet/animals";
import { ILLNESS_IDS, IllnessId, isIllnessId } from "../components/pet/care";
import { AnimalId } from "../components/pet/types";

/** Показники, що падають з часом */
export type PetStat = "satiety" | "energy" | "joy" | "cleanliness";

export interface PetState extends Record<PetStat, number> {
  /** Знання тільки ростуть: тваринка набирає їх, сидячи на поточному уроці */
  knowledge: number;
  /** Коли вилупилася з яйця. null — ще яйце */
  bornAt: number | null;
  /** Чим захворіла. null — здорова */
  sick: IllnessId | null;
  updatedAt: number;
}

/** Кожна тваринка має свій прогрес. Видно лише активну, решта чекають на паузі */
export interface PetStore {
  active: AnimalId;
  pets: Partial<Record<AnimalId, PetState>>;
  /** Чи розгорнута панель. null — користувач ще не вибирав */
  panelOpen: boolean | null;
}

export type PetChange = Partial<Record<PetStat | "knowledge", number>>;

export const PETS_KEY = "pets";
/** Тут жила єдина капібара до появи вибору тваринок: її прогрес переносимо */
const LEGACY_KEY = "capybaraPet";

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
/** ...і не нижче цього рівня: після вихідних тваринка сумна, але не «на нулі» */
const OFFLINE_FLOOR = 20;
const TICK_MS = 10_000;
/**
 * Шанс захворіти за один тік (10 с). Доглянута тваринка хворіє рідко, приблизно раз на два дні активного часу,
 * а брудна чи голодна — приблизно раз на пів години
 */
const SICK_CHANCE = 1 / 17_000;
const SICK_CHANCE_NEGLECTED = 1 / 180;
/** Хвора тваринка швидше втомлюється і сумує */
const SICK_DECAY_FACTOR = 1.5;
/** За стільки тваринка з немовляти виростає в дорослу */
export const GROW_MS = 7 * 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Нижче цього показник вважається потребою: тваринка про нього мріє */
export const PET_NEED = 30;
/** Нижче цього тваринка сумує */
export const PET_SAD = 20;

const clampStat = (value: number) => Math.min(100, Math.max(0, value));

const freshPet = (now: number): PetState => ({ satiety: 80, energy: 80, joy: 80, cleanliness: 80, knowledge: 0, bornAt: null, sick: null, updatedAt: now });

const parsePet = (raw: unknown, now: number): PetState | null => {
  if (!raw || typeof raw !== "object" || typeof (raw as PetState).updatedAt !== "number") return null;
  const { satiety, energy, joy, cleanliness, knowledge, bornAt, sick, updatedAt } = { ...freshPet(now), ...(raw as Partial<PetState>) };
  return { satiety, energy, joy, cleanliness, knowledge, bornAt, sick: isIllnessId(sick) ? sick : null, updatedAt };
};

/** Поки сторінку не відкривали, показники падали, але не нижче порогу */
const catchUp = (pet: PetState, now: number): PetState => {
  // Яйце не голодує і не брудниться
  if (pet.bornAt === null) return { ...pet, updatedAt: now };
  const next = { ...pet, updatedAt: now };
  const hours = Math.min(OFFLINE_MAX_HOURS, Math.max(0, (now - pet.updatedAt) / 3_600_000));
  for (const { key } of PET_STATS) {
    // Те, що вже нижче порогу, далі не опускаємо
    if (next[key] > OFFLINE_FLOOR) next[key] = Math.max(OFFLINE_FLOOR, next[key] - DECAY_PER_HOUR[key] * hours);
  }
  return next;
};

/**
 * Тваринка поверталася з паузи: показники не змінилися, і ріст теж стояв.
 * Зсуваємо дату народження на час паузи, щоб вік рахувався лише за активний час
 */
const resume = (pet: PetState, now: number): PetState => {
  const paused = Math.max(0, now - pet.updatedAt);
  return { ...pet, bornAt: pet.bornAt === null ? null : pet.bornAt + paused, updatedAt: now };
};

const loadStore = (now: number): PetStore => {
  try {
    const saved = JSON.parse(localStorage.getItem(PETS_KEY) ?? "null") as Partial<PetStore> | null;
    if (saved && isAnimalId(saved.active)) {
      const pets: PetStore["pets"] = {};
      for (const [id, raw] of Object.entries(saved.pets ?? {})) {
        const pet = isAnimalId(id) ? parsePet(raw, now) : null;
        if (pet && isAnimalId(id)) pets[id] = pet;
      }
      const active = pets[saved.active];
      return { active: saved.active, pets: { ...pets, [saved.active]: active ? catchUp(active, now) : freshPet(now) }, panelOpen: saved.panelOpen ?? null };
    }

    // Перенос із часів, коли була лише капібара
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) ?? "null") as (Partial<PetState> & { panelOpen?: boolean | null }) | null;
    const pet = parsePet(legacy, now);
    return { active: DEFAULT_ANIMAL, pets: { [DEFAULT_ANIMAL]: pet ? catchUp(pet, now) : freshPet(now) }, panelOpen: legacy?.panelOpen ?? null };
  } catch {
    return { active: DEFAULT_ANIMAL, pets: { [DEFAULT_ANIMAL]: freshPet(now) }, panelOpen: null };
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
export const petGrowth = (pet: PetState | null | undefined) => (pet?.bornAt ? Math.min(1, Math.max(0, (pet.updatedAt - pet.bornAt) / GROW_MS)) : 0);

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
 * Стан тамагочі. Показники активної тваринки падають раз на 10 секунд і зберігаються
 * в localStorage, тож React перемальовується рідко
 */
export function usePet({ paused, sleeping, poops }: UsePetOptions) {
  // До монтування localStorage недоступний: на сервері стан порожній
  const [store, setStore] = useState<PetStore | null>(null);
  const options = useRef({ paused, sleeping, poops });

  useEffect(() => {
    options.current = { paused, sleeping, poops };
  }, [paused, sleeping, poops]);

  /** Змінює лише активну тваринку */
  const updateActive = useCallback((update: (pet: PetState) => PetState) => {
    setStore((current) => {
      const pet = current?.pets[current.active];
      if (!current || !pet) return current;
      return { ...current, pets: { ...current.pets, [current.active]: update(pet) } };
    });
  }, []);

  useEffect(() => {
    // Відкладено на кадр, щоб не смикати рендер прямо в ефекті
    const frame = requestAnimationFrame(() => setStore(loadStore(Date.now())));

    const tick = setInterval(() => {
      updateActive((current) => {
        const now = Date.now();
        const hours = Math.min(TICK_MS * 3, now - current.updatedAt) / 3_600_000;
        const { paused: onLesson, sleeping: asleep, poops: poopCount } = options.current;
        const next = { ...current, updatedAt: now };

        if (current.bornAt === null) return next;
        if (!onLesson) {
          for (const { key } of PET_STATS) {
            const factor = current.sick && (key === "energy" || key === "joy") ? SICK_DECAY_FACTOR : 1;
            next[key] = clampStat(next[key] - DECAY_PER_HOUR[key] * factor * hours);
          }
          next.cleanliness = clampStat(next.cleanliness - POOP_DIRT_PER_HOUR * poopCount * hours);

          // Хворіє частіше, коли про неї забувають: брудна, голодна або втомлена
          const neglected = next.cleanliness < PET_NEED || next.satiety < PET_SAD || next.energy < PET_SAD;
          if (!current.sick && Math.random() < (neglected ? SICK_CHANCE_NEGLECTED : SICK_CHANCE)) {
            next.sick = ILLNESS_IDS[Math.floor(Math.random() * ILLNESS_IDS.length)];
          }
        }
        if (asleep) next.energy = clampStat(current.energy + SLEEP_ENERGY_PER_HOUR * hours);
        return next;
      });
    }, TICK_MS);

    return () => {
      cancelAnimationFrame(frame);
      clearInterval(tick);
    };
  }, [updateActive]);

  useEffect(() => {
    if (!store) return;
    localStorage.setItem(PETS_KEY, JSON.stringify(store));
    localStorage.removeItem(LEGACY_KEY);
  }, [store]);

  const change = useCallback(
    (delta: PetChange) =>
      updateActive((current) => {
        const next = { ...current };
        for (const { key } of PET_STATS) if (delta[key]) next[key] = clampStat(next[key] + (delta[key] ?? 0));
        if (delta.knowledge) next.knowledge += delta.knowledge;
        return next;
      }),
    [updateActive],
  );

  /** Вилупилася: свіжа, весела й чиста, а голод уже трохи відчуває */
  const hatch = useCallback(() => {
    const now = Date.now();
    updateActive((current) => ({ ...current, satiety: 70, energy: 90, joy: 95, cleanliness: 100, knowledge: 0, bornAt: now, sick: null, updatedAt: now }));
  }, [updateActive]);

  /** Вилікували: одразу веселіша */
  const heal = useCallback(() => updateActive((current) => ({ ...current, sick: null, joy: clampStat(current.joy + 15) })), [updateActive]);

  /** Інша тваринка: поточна стає на паузу, вибрана продовжує з того, де зупинилася, або починає з яйця */
  const choose = useCallback((id: AnimalId) => {
    const now = Date.now();
    setStore((current) => {
      if (!current || current.active === id) return current;
      const leaving = current.pets[current.active];
      const chosen = current.pets[id];
      return {
        ...current,
        active: id,
        pets: {
          ...current.pets,
          ...(leaving ? { [current.active]: { ...leaving, updatedAt: now } } : {}),
          [id]: chosen ? resume(chosen, now) : freshPet(now),
        },
      };
    });
  }, []);

  const setPanelOpen = useCallback((open: boolean) => setStore((current) => (current ? { ...current, panelOpen: open } : current)), []);

  return {
    pet: store?.pets[store.active] ?? null,
    animalId: store?.active ?? DEFAULT_ANIMAL,
    pets: store?.pets ?? {},
    panelOpen: store?.panelOpen ?? null,
    change,
    hatch,
    heal,
    choose,
    setPanelOpen,
  };
}
