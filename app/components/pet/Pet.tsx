"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import CrocodileSprite, { CROC_H, CROC_W } from "../CrocodileSprite";
import PetSprite, { EGG_W, PET_FEET_Y, PET_H, PET_W, PetEgg, PetEggShell } from "./PetSprite";
import DecorTray from "./DecorTray";
import FoodTray, { DropPoint } from "./FoodTray";
import GamesDialog from "./GamesDialog";
import MedicineDialog from "./MedicineDialog";
import PetPanel, { PetAction } from "./PetPanel";
import PetPicker from "./PetPicker";
import Yard from "./Yard";
import HouseDialog from "./house/HouseDialog";
import { FOODS, Food, ILLNESSES } from "./care";
import { DECOR_BY_ID, DECOR_TRAY_ID, DecorKind, PlacedDecor, decorWidth, useDecor, useGround } from "./decor";
import { GROUND_H } from "./ground";
import { ANIMAL_BY_ID } from "./animals";
import { AnimalId, AnimalSpec } from "./types";
import { DaySchedule, isLessonNow } from "../../lib/schedule";
import { subjectIcon } from "../../lib/subjectIcons";
import { PetChange, PetState, petGrowth, petIsSad, petNeed, usePet } from "../../lib/usePet";

/** Настрої, які тваринка вибирає сама */
type AutoMood = "walk" | "sleep" | "eat" | "chase" | "seek" | "tangerine" | "poop" | "bath" | "hop" | "butterfly" | "think" | "sneeze" | "stargaze";
/** carried — у руці, fall — падає після того, як відпустили, study — сидить на уроці,
 *  visit — біжить до будиночка, inside — у будиночку */
type Mood = AutoMood | "carried" | "fall" | "study" | "visit" | "inside";

const FLOOR_GAP = 10;
const PET_SPEED = 38;
const PET_CHASE_SPEED = 135;
/** До будиночка, куди покликали, біжить швидко: дитина чекає на інтер'єр */
const HOME_SPEED = 240;
/** Стільки тваринка «заходить у двері», перш ніж відкриється будиночок */
const ENTER_MS = 450;
/** Сумна тваринка плентається повільніше */
const SAD_SPEED_FACTOR = 0.6;

const GAME_CAPY_SPEED = 250;
const GAME_CAPY_MAX_SPEED = 470;
const FRUIT_BOOST = 22; // кожна зібрана мандаринка додає тваринці стільки px/s
const CROC_START_SPEED = 145;
const CROC_RAMP = 6; // на скільки px/s крокодил прискорюється за кожну секунду гри
const CROC_MAX_SPEED = 430;
const CATCH_DISTANCE = 45;
const CROC_TURN = 3.2; // як швидко крокодил доводить курс до цілі: менше — ширші розвороти
const CROC_LUNGE_RANGE = 150;
const CROC_LUNGE_BOOST = 1.7;
const CROC_LUNGE_MS = 380;
const CROC_LUNGE_COOLDOWN = 2200;
const CROC_MAX_TILT = 0.45; // радіан: нахил тулуба вгору-вниз по курсу

/** Гра й перетягування керуються мишею, тож на сенсорних і вузьких екранах їх немає */
const NO_GAME_QUERY = "(pointer: coarse), (max-width: 767px)";

const FRUIT_W = 18;
const FRUIT_H = 20;
const FRUIT_MAX = 3;
const FRUIT_TTL = 9000;
const FRUIT_TICK = 700;
const FRUIT_SPAWN_CHANCE = 0.6;
const COLLECT_DISTANCE = 45;

const MAX_POOPS = 6;
const POOP_LIFETIME = 18000;
const LESSON_CHECK_MS = 5000;
const BEST_TIME_KEY = "capybaraBestScore";
const BEST_FRUIT_KEY = "capybaraBestFruit";

/** Скільки пікселів треба протягнути, щоб це було перетягування, а не клік-погладжування */
const DRAG_THRESHOLD = 5;
const GRAVITY = 2400;
/** Швидше за це тваринка ще раз підскакує від підлоги */
const BOUNCE_MIN_SPEED = 260;
const BOUNCE = 0.32;
const MAX_SWING = 28; // градусів: наскільки тваринку заносить у руці
/** На неточному уроці посидить стільки й зістрибне */
const WRONG_LESSON_MS: [number, number] = [15000, 20000];
const STUDY_TICK_MS = 60_000;
const PETTED_MS = 1200;
/** Прокинеться сама, коли енергія відновиться до цього рівня */
const RESTED_ENERGY = 95;
/** Нижче цього тваринка, задрімавши сама, спить по-справжньому, поки не відпочине */
const TIRED_ENERGY = 35;
/** Стільки без миші й клавіатури — і втомлена тваринка лягає спати */
const IDLE_MS = 3 * 60_000;
/** Ці настрої дають нагороду, коли завершаться: заради сну їх не перериваємо */
const REWARDING_MOODS = new Set<Mood>(["seek", "tangerine", "eat", "bath"]);

/** Щойно вилуплена тваринка вдвічі менша за дорослу і доростає за тиждень */
const BABY_SIZE = 0.5;
const HATCH_MS = 1100;
const SHELL_MS = 6000;
const BORN_MS = 900;
/** Зріст рахується від лінії лап: так маленька тваринка стоїть на тій самій підлозі */
const FEET_ORIGIN = `50% ${(PET_FEET_Y / PET_H) * 100}%`;
/** Підказки над головою розставлені під маківку на цій висоті */
const BUBBLE_HEAD_TOP = 8;

/** На скільки пікселів зсунути підказки, щоб вони сиділи над маківкою саме цієї тваринки цього зросту */
const bubbleShift = (animal: AnimalSpec, size: number) => {
  const headTop = animal.crown.y + 3.6;
  return PET_FEET_Y - (PET_FEET_Y - headTop) * size - BUBBLE_HEAD_TOP;
};

const DURATION: Record<AutoMood, [number, number]> = {
  walk: [3500, 7000],
  sleep: [5000, 10000],
  eat: [3000, 5500],
  chase: [3000, 6000],
  seek: [11000, 13000], // запобіжник, якщо до мандаринки чомусь не дійти
  tangerine: [2400, 3400],
  poop: [2000, 2800],
  bath: [7000, 11000],
  hop: [1800, 2600],
  butterfly: [5000, 8000],
  think: [3500, 5500],
  sneeze: [1600, 1900],
  stargaze: [4000, 7000],
};

const MOOD_POOL: AutoMood[] = [
  "walk",
  "walk",
  "walk",
  "walk",
  "sleep",
  "eat",
  "chase",
  "seek",
  "seek",
  "poop",
  "bath",
  "hop",
  "butterfly",
  "think",
  "sneeze",
  "stargaze",
];

/** Що дає тамагочі завершений настрій: доїла, вимилася, награлася */
const MOOD_REWARD: Partial<Record<AutoMood, PetChange>> = {
  eat: { satiety: 8 },
  tangerine: { satiety: 30, joy: 4 },
  bath: { cleanliness: 60, joy: 5 },
  hop: { joy: 20, energy: -6 },
  chase: { joy: 20, energy: -8 },
  butterfly: { joy: 6 },
  stargaze: { joy: 4 },
};

/** Під час цих настроїв тваринка зайнята, і догляд з панелі почекає */
const BUSY_MOODS = new Set<Mood>(["carried", "fall", "study", "visit", "inside"]);
/** А під час цих вона не сумує на виду: зайнята приємним */
const CHEERFUL_MOODS = new Set<Mood>(["bath", "eat", "tangerine", "hop", "chase", "study", "carried", "fall", "poop", "sleep"]);

// Про що мріє тваринка в бульбашці думок
const THOUGHTS = ["🍊", "🍉", "🪐", "⭐", "📚", "🛁", "🐊", "🌈", "🍎", "💤"];

interface Poop {
  id: number;
  x: number;
}

interface Fruit {
  id: number;
  x: number;
  y: number;
  bornAt: number;
}

/** Їжа на підлозі: мандаринка, яку тваринка знайшла сама (food: null), або та, що їй дали */
interface Snack {
  x: number;
  food: Food | null;
}

interface Perch {
  el: HTMLElement;
  /** Чи урок іде саме зараз: тільки тоді тваринка набирається знань */
  now: boolean;
  icon: string;
}

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Наступний настрій. Чого тваринці бракує, того вона й шукає частіше */
const pickMood = (current: Mood, pet: PetState | null) => {
  const pool = [...MOOD_POOL];
  if (pet) {
    if (pet.satiety < 45) pool.push("seek", "seek", "eat", "eat");
    if (pet.energy < 35) pool.push("sleep", "sleep", "sleep");
    if (pet.cleanliness < 45) pool.push("bath", "bath");
    if (pet.joy > 70) pool.push("hop");
    if (petNeed(pet)) pool.push("think", "think");
    if (pet.sick) pool.push("sleep", "sleep");
    if (pet.sick === "cold") pool.push("sneeze", "sneeze", "sneeze");
  }
  const options = pool.filter((mood) => mood !== current);
  return options[Math.floor(Math.random() * options.length)];
};

function Tangerine() {
  return (
    <svg width={FRUIT_W} height={FRUIT_H} viewBox="0 0 18 20">
      <rect x="8.3" y="4.5" width="1.6" height="3.5" rx="0.8" fill="#6b4a2b" />
      <path d="M9 6.5 q3.5 -3 6 -2 q-2 3 -5.5 3" fill="#4ca64c" />
      <circle cx="9" cy="13" r="6.5" fill="#f59027" />
      <circle cx="6.8" cy="11" r="1.8" fill="#ffb45c" />
    </svg>
  );
}

/**
 * Тваринка-тамагочі: гуляє внизу екрана, втікає від крокодила, сідає на урок.
 * Вигляд бере з опису тваринки, поведінка однакова для всіх
 */
export default function Pet({ scheduleData }: { scheduleData: DaySchedule[] }) {
  const [mood, setMood] = useState<Mood>("walk");
  const [gameOn, setGameOn] = useState(false);
  const [lessonNow, setLessonNow] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [gameAvailable, setGameAvailable] = useState(false);
  const [ready, setReady] = useState(false);
  const [snack, setSnack] = useState<Snack | null>(null);
  const [poops, setPoops] = useState<Poop[]>([]);
  const [thought, setThought] = useState(THOUGHTS[0]);
  const [fruit, setFruit] = useState<Fruit[]>([]);
  const [collected, setCollected] = useState(0);
  const [bestTime, setBestTime] = useState(0);
  const [bestFruit, setBestFruit] = useState(0);
  const [result, setResult] = useState<{ time: number; fruit: number } | null>(null);
  const [perchInfo, setPerchInfo] = useState<{ icon: string; now: boolean } | null>(null);
  const [petted, setPetted] = useState(false);
  const [hearts, setHearts] = useState<number[]>([]);
  const [eggX, setEggX] = useState(0);
  const [hatching, setHatching] = useState(false);
  const [justHatched, setJustHatched] = useState(false);
  const [shellX, setShellX] = useState<number | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [feedOpen, setFeedOpen] = useState(false);
  const [decorOpen, setDecorOpen] = useState(false);
  const decor = useDecor();
  const { ground, setGround } = useGround();
  const [gamesOpen, setGamesOpen] = useState(false);
  const [medicineOpen, setMedicineOpen] = useState(false);
  const [houseOpen, setHouseOpen] = useState(false);
  /** Будиночок у дворі, до якого тваринка йде або в якому сидить */
  const [house, setHouse] = useState<DecorKind | null>(null);

  /** Вклали спати з панелі: спить, поки не відновить енергію або поки не розбудять */
  const bedtime = useRef(false);
  const { pet, animalId, pets, panelOpen: savedPanelOpen, change, hatch, heal, choose, setPanelOpen } = usePet({
    paused: lessonNow,
    sleeping: mood === "sleep" && !gameOn,
    bedtime,
    poops: poops.length,
  });

  const capyRef = useRef<HTMLDivElement>(null);
  const swingRef = useRef<HTMLDivElement>(null);
  const turnRef = useRef<HTMLDivElement>(null);
  const capyFaceRef = useRef<HTMLDivElement>(null);
  const crocRef = useRef<HTMLDivElement>(null);
  const crocFaceRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<HTMLSpanElement>(null);

  const moodRef = useRef<Mood>("walk");
  const petRef = useRef<PetState | null>(null);
  const reduceMotionRef = useRef(false);
  const snackRef = useRef<Snack | null>(null);
  const fruitRef = useRef<Fruit[]>([]);
  const collectedRef = useRef(0);
  const capyPos = useRef({ x: 0, y: 0 });
  const crocPos = useRef({ x: 0, y: 0 });
  const capyDir = useRef<1 | -1>(1);
  const paintedDir = useRef<1 | -1>(1);
  const crocDir = useRef<1 | -1>(1);
  const crocVel = useRef({ x: 0, y: 0 });
  const crocTilt = useRef(0);
  const lungeUntil = useRef(0);
  const lungeReadyAt = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const startedAt = useRef(0);
  const caught = useRef(false);
  const poopId = useRef(0);
  const fruitId = useRef(0);
  const heartId = useRef(0);
  const fallVel = useRef(0);
  const carryVel = useRef(0);
  const swing = useRef(0);
  const perch = useRef<Perch | null>(null);
  /** Центр дверей будиночка, до якого тваринка біжить, у пікселях */
  const homeX = useRef<number | null>(null);

  const animal = ANIMAL_BY_ID[animalId];
  const animalRef = useRef(animal);
  const egg = pet !== null && pet.bornAt === null;
  const growth = petGrowth(pet);
  const size = BABY_SIZE + (1 - BABY_SIZE) * growth;
  const sizeRef = useRef(size);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    petRef.current = pet;
  }, [pet]);

  useEffect(() => {
    reduceMotionRef.current = reduceMotion;
  }, [reduceMotion]);

  useEffect(() => {
    sizeRef.current = size;
  }, [size]);

  useEffect(() => {
    animalRef.current = animal;
  }, [animal]);

  useEffect(() => {
    snackRef.current = snack;
  }, [snack]);

  const floorY = () => window.innerHeight - PET_H - FLOOR_GAP;

  /**
   * Загривок у координатах обгортки. Спрайт масштабується від лінії лап,
   * тож у маленької тваринки загривок нижче й ближче до центру
   */
  const scruffPoint = () => {
    const s = sizeRef.current;
    const { scruff } = animalRef.current;
    const x = PET_W / 2 + (scruff.x - PET_W / 2) * s;
    return { x: capyDir.current > 0 ? x : PET_W - x, y: PET_FEET_Y - (PET_FEET_Y - scruff.y) * s };
  };

  /**
   * Пише позицію й розворот прямо в DOM. Розворот не миттєвий:
   * на мить стискається по ширині, ніби обертається боком
   */
  const paintCapy = useCallback(() => {
    if (capyRef.current) capyRef.current.style.transform = `translate3d(${capyPos.current.x}px, ${capyPos.current.y}px, 0)`;
    if (capyFaceRef.current) capyFaceRef.current.style.transform = `scaleX(${capyDir.current})`;

    const turn = turnRef.current;
    if (paintedDir.current !== capyDir.current) {
      paintedDir.current = capyDir.current;
      if (turn && !reduceMotionRef.current) {
        turn.classList.remove("pet-turn");
        void turn.offsetWidth; // перезапуск анімації
        turn.classList.add("pet-turn");
      }
    }
  }, []);

  // Стартові координати, курсор, реакція на prefers-reduced-motion
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMedia = () => setReduceMotion(media.matches);
    syncMedia();
    media.addEventListener("change", syncMedia);

    const noGame = window.matchMedia(NO_GAME_QUERY);
    const syncGame = () => setGameAvailable(!noGame.matches);
    syncGame();
    noGame.addEventListener("change", syncGame);

    capyPos.current = { x: Math.random() * Math.max(0, window.innerWidth - PET_W), y: floorY() };
    crocPos.current = { x: -CROC_W, y: floorY() };
    pointer.current = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    // Яйце лежить посередині підлоги, подалі від панелі в лівому куті
    setEggX(Math.max(300, window.innerWidth * 0.45));
    paintCapy();
    setBestTime(Number(localStorage.getItem(BEST_TIME_KEY)) || 0);
    setBestFruit(Number(localStorage.getItem(BEST_FRUIT_KEY)) || 0);
    setReady(true);

    const handlePointer = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener("pointermove", handlePointer);

    return () => {
      window.removeEventListener("pointermove", handlePointer);
      media.removeEventListener("change", syncMedia);
      noGame.removeEventListener("change", syncGame);
    };
  }, [paintCapy]);

  const finishGame = useCallback((time: number, fruitCount: number) => {
    setGameOn(false);
    setResult({ time, fruit: fruitCount });
    setFruit([]);
    fruitRef.current = [];

    setBestTime((current) => {
      if (time <= current) return current;
      localStorage.setItem(BEST_TIME_KEY, String(time));
      return time;
    });
    setBestFruit((current) => {
      if (fruitCount <= current) return current;
      localStorage.setItem(BEST_FRUIT_KEY, String(fruitCount));
      return fruitCount;
    });
  }, []);

  const switchMood = useCallback((next: Mood) => {
    moodRef.current = next;
    setMood(next);
  }, []);

  /** Відпустили не над уроком або урок скінчився: падає вниз на підлогу */
  const startFall = useCallback(() => {
    perch.current = null;
    setPerchInfo(null);
    fallVel.current = 0;
    if (reduceMotionRef.current) {
      capyPos.current.y = floorY();
      paintCapy();
      switchMood("walk");
      return;
    }
    switchMood("fall");
  }, [paintCapy, switchMood]);

  /** Сідає на верхній край кнопки уроку, з правого боку, щоб не закривати назву предмета */
  const placeOnPerch = useCallback(() => {
    const seat = perch.current;
    if (!seat) return;
    if (!seat.el.isConnected) {
      startFall();
      return;
    }
    const rect = seat.el.getBoundingClientRect();
    capyPos.current = {
      x: clamp(rect.right - PET_W + 6, 0, Math.max(0, window.innerWidth - PET_W)),
      y: rect.top - PET_FEET_Y + 1,
    };
    paintCapy();
  }, [paintCapy, startFall]);

  const sitOn = useCallback(
    (el: HTMLElement) => {
      const now = el.dataset.lessonNow === "true";
      const icon = subjectIcon(el.dataset.lessonSubject ?? "") || "📚";
      perch.current = { el, now, icon };
      setPerchInfo({ icon, now });
      bedtime.current = false;
      // Мордою до назви предмета
      capyDir.current = -1;
      placeOnPerch();
      switchMood("study");
    },
    [placeOnPerch, switchMood],
  );

  // Головний цикл руху: позиції пишемо в DOM напряму, щоб не смикати React щокадру
  useEffect(() => {
    if (reduceMotion && !gameOn) {
      paintCapy();
      return;
    }

    let frame = 0;
    let last = performance.now();

    const paint = () => {
      paintCapy();
      if (crocRef.current) crocRef.current.style.transform = `translate3d(${crocPos.current.x}px, ${crocPos.current.y}px, 0)`;
      if (crocFaceRef.current) crocFaceRef.current.style.transform = `scaleX(${crocDir.current}) rotate(${crocTilt.current}rad)`;
    };

    // У руці тваринку заносить у бік, протилежний рухові, і вона погойдується за загривок
    const paintSwing = (delta: number) => {
      const carried = moodRef.current === "carried";
      const target = carried ? clamp(carryVel.current * 0.03, -MAX_SWING, MAX_SWING) : 0;
      carryVel.current *= Math.exp(-6 * delta);
      swing.current += (target - swing.current) * Math.min(1, 10 * delta);
      if (Math.abs(swing.current) < 0.05 && !carried) swing.current = 0;

      const el = swingRef.current;
      if (!el) return;
      const scruff = scruffPoint();
      el.style.transformOrigin = `${scruff.x}px ${scruff.y}px`;
      el.style.transform = swing.current ? `rotate(${swing.current}deg)` : "";
    };

    const loop = (time: number) => {
      const delta = Math.min(50, time - last) / 1000;
      last = time;

      const maxX = Math.max(0, window.innerWidth - PET_W);
      const capy = capyPos.current;

      if (gameOn) {
        const maxY = Math.max(0, window.innerHeight - PET_H);
        const targetX = clamp(pointer.current.x - PET_W / 2, 0, maxX);
        const targetY = clamp(pointer.current.y - PET_H / 2, 0, maxY);
        const dx = targetX - capy.x;
        const dy = targetY - capy.y;
        const gap = Math.hypot(dx, dy);

        // Кожна зібрана мандаринка робить тваринку швидшою
        const capySpeed = Math.min(GAME_CAPY_MAX_SPEED, GAME_CAPY_SPEED + collectedRef.current * FRUIT_BOOST);

        if (gap > 0.5) {
          const stride = Math.min(gap, capySpeed * delta);
          capy.x += (dx / gap) * stride;
          capy.y += (dy / gap) * stride;
          if (Math.abs(dx) > 1) capyDir.current = dx > 0 ? 1 : -1;
        }

        // Збір мандаринок
        const capyCx = capy.x + PET_W / 2;
        const capyCy = capy.y + PET_H / 2;
        const eaten = fruitRef.current.filter((item) => Math.hypot(capyCx - (item.x + FRUIT_W / 2), capyCy - (item.y + FRUIT_H / 2)) < COLLECT_DISTANCE);

        if (eaten.length > 0) {
          const eatenIds = new Set(eaten.map((item) => item.id));
          fruitRef.current = fruitRef.current.filter((item) => !eatenIds.has(item.id));
          collectedRef.current += eaten.length;
          setFruit(fruitRef.current);
          setCollected(collectedRef.current);
        }

        const elapsed = (time - startedAt.current) / 1000;
        const croc = crocPos.current;
        const cdx = capyCx - (croc.x + CROC_W / 2);
        const cdy = capyCy - (croc.y + CROC_H / 2);
        const chase = Math.hypot(cdx, cdy);

        // Зблизька крокодил робить короткий ривок, потім мусить перепочити
        if (chase < CROC_LUNGE_RANGE && time >= lungeReadyAt.current) {
          lungeUntil.current = time + CROC_LUNGE_MS;
          lungeReadyAt.current = time + CROC_LUNGE_COOLDOWN;
        }
        const lunging = time < lungeUntil.current;
        crocFaceRef.current?.classList.toggle("croc-lunge", lunging);

        const crocSpeed = Math.min(CROC_MAX_SPEED, CROC_START_SPEED + CROC_RAMP * elapsed) * (lunging ? CROC_LUNGE_BOOST : 1);

        if (chase > 0.5) {
          // Не повертає миттєво, а плавно доводить швидкість до бажаної:
          // різкий маневр тваринки дає кілька кроків фори
          const vel = crocVel.current;
          const turn = Math.min(1, CROC_TURN * delta);
          vel.x += ((cdx / chase) * crocSpeed - vel.x) * turn;
          vel.y += ((cdy / chase) * crocSpeed - vel.y) * turn;

          const step = Math.hypot(vel.x, vel.y) * delta;
          const scale = step > chase ? chase / step : 1;
          croc.x += vel.x * delta * scale;
          croc.y += vel.y * delta * scale;

          // Розвертається лише при помітному русі вбік, щоб не смикався на місці
          if (vel.x > 25) crocDir.current = 1;
          else if (vel.x < -25) crocDir.current = -1;
          crocTilt.current = clamp(Math.atan2(vel.y, Math.abs(vel.x) + 1), -CROC_MAX_TILT, CROC_MAX_TILT);
        }

        if (timerRef.current) timerRef.current.textContent = elapsed.toFixed(1);

        if (chase < CATCH_DISTANCE && !caught.current) {
          caught.current = true;
          paint();
          finishGame(Number(elapsed.toFixed(1)), collectedRef.current);
          return;
        }
      } else {
        const current = moodRef.current;
        const speed = PET_SPEED * (petIsSad(petRef.current) || petRef.current?.sick ? SAD_SPEED_FACTOR : 1);

        if (current === "carried" || current === "study") {
          // Позицію задає мишка або кнопка уроку
        } else if (current === "fall") {
          const floor = floorY();
          fallVel.current += GRAVITY * delta;
          capy.y += fallVel.current * delta;
          if (capy.y >= floor) {
            capy.y = floor;
            if (fallVel.current > BOUNCE_MIN_SPEED) {
              fallVel.current = -fallVel.current * BOUNCE;
            } else {
              fallVel.current = 0;
              moodRef.current = "walk";
              setMood("walk");
            }
          }
        } else {
          capy.y = floorY();
          capy.x = Math.min(capy.x, maxX);

          if (current === "walk") {
            capy.x += capyDir.current * speed * delta;
            if (capy.x <= 0) {
              capy.x = 0;
              capyDir.current = 1;
            } else if (capy.x >= maxX) {
              capy.x = maxX;
              capyDir.current = -1;
            }
          } else if (current === "chase") {
            const target = clamp(pointer.current.x - PET_W / 2, 0, maxX);
            const dx = target - capy.x;
            if (Math.abs(dx) > 1) {
              capyDir.current = dx > 0 ? 1 : -1;
              capy.x += capyDir.current * Math.min(Math.abs(dx), PET_CHASE_SPEED * delta);
            }
          } else if (current === "visit" && homeX.current !== null) {
            // Стає посередині будиночка, наче біля дверей, і заходить
            const target = clamp(homeX.current - PET_W / 2, 0, maxX);
            const dx = target - capy.x;
            if (Math.abs(dx) > 2) {
              capyDir.current = dx > 0 ? 1 : -1;
              capy.x += capyDir.current * Math.min(Math.abs(dx), HOME_SPEED * delta);
            } else {
              capy.x = target;
              moodRef.current = "inside";
              setMood("inside");
            }
          } else if (current === "seek" && snackRef.current !== null) {
            // Підходить так, щоб їжа опинилася під ротом, а не під животом.
            // До їжі, яку дали, біжить, а не плентається
            const fruitX = snackRef.current.x + FRUIT_W / 2;
            const seekSpeed = snackRef.current.food ? PET_CHASE_SPEED : speed * 1.6;
            const dir = fruitX > capy.x + PET_W / 2 ? 1 : -1;
            const mouth = PET_W / 2 + (animalRef.current.mouth.x - PET_W / 2) * sizeRef.current;
            const target = clamp(fruitX - (dir > 0 ? mouth : PET_W - mouth), 0, maxX);
            const dx = target - capy.x;
            if (Math.abs(dx) > 2) {
              capyDir.current = dx > 0 ? 1 : -1;
              capy.x += capyDir.current * Math.min(Math.abs(dx), seekSpeed * delta);
            } else {
              // Дійшла до мандаринки. Ref міняємо теж, щоб не викликати setState щокадру
              capyDir.current = dir;
              moodRef.current = "tangerine";
              setMood("tangerine");
            }
          }
        }
      }

      paintSwing(delta);
      paint();
      frame = requestAnimationFrame(loop);
    };

    paint();
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [gameOn, reduceMotion, finishGame, paintCapy]);

  // Під час уроку гра недоступна: setState з тим самим значенням React відкидає,
  // тому щоп'ятисекундна перевірка не викликає лишніх перемальовувань.
  // Коли урок скінчився, тваринка зістрибує з парти
  useEffect(() => {
    const check = () => {
      const now = isLessonNow(scheduleData, new Date());
      setLessonNow(now);
      if (!now && moodRef.current === "study" && perch.current?.now) startFall();
    };
    check();
    const timer = setInterval(check, LESSON_CHECK_MS);
    return () => clearInterval(timer);
  }, [scheduleData, startFall]);

  // Якщо урок почався посеред гри або екран став сенсорним чи вузьким,
  // гра зупиняється без запису результату
  useEffect(() => {
    if ((!lessonNow && gameAvailable) || !gameOn) return;
    setGameOn(false);
    setFruit([]);
    fruitRef.current = [];
  }, [lessonNow, gameAvailable, gameOn]);

  // Настрій змінюється сам, поки гра не увімкнена. Завершений настрій годує тамагочі.
  // Поки тваринка в яйці, нічого не відбувається
  useEffect(() => {
    if (egg || gameOn || reduceMotion || !(mood in DURATION)) return;
    if (mood === "sleep" && bedtime.current) return;

    const [min, max] = DURATION[mood as AutoMood];
    const timer = setTimeout(() => {
      // До їжі, яку дали, тваринка йде, скільки б не знадобилося
      if (mood === "seek" && snackRef.current?.food) return;
      // Дрімала сама, а тут її вклали: тепер спить, поки не відпочине
      if (mood === "sleep" && bedtime.current) return;

      const given = mood === "tangerine" ? snackRef.current?.food : null;
      const reward = given ? { satiety: given.satiety, joy: given.joy } : MOOD_REWARD[mood as AutoMood];
      if (reward) change(reward);
      if (mood === "tangerine") {
        snackRef.current = null;
        setSnack(null);
      }

      const next = pickMood(mood, petRef.current);
      // Втомлена засинає надовго, а не на кілька секунд
      if (next === "sleep" && (petRef.current?.energy ?? 100) < TIRED_ENERGY) bedtime.current = true;
      // Щоразу нова думка в бульбашці, а якщо чогось бракує — саме про це
      if (next === "think") setThought(petNeed(petRef.current)?.emoji ?? THOUGHTS[Math.floor(Math.random() * THOUGHTS.length)]);
      switchMood(next);
    }, randomBetween(min, max));
    return () => clearTimeout(timer);
  }, [mood, gameOn, reduceMotion, change, switchMood, egg]);

  // Вклали спати: прокидається сама, коли відпочила
  useEffect(() => {
    if (mood !== "sleep") return;
    const timer = setInterval(() => {
      if (bedtime.current && (petRef.current?.energy ?? 100) >= RESTED_ENERGY) {
        bedtime.current = false;
        switchMood("walk");
      }
    }, LESSON_CHECK_MS);
    return () => clearInterval(timer);
  }, [mood, switchMood]);

  // Кілька хвилин нікого немає поруч: втомлена тваринка лягає спати й спить, поки не відпочине
  useEffect(() => {
    if (egg || gameOn) return;
    let lastInput = Date.now();
    const onInput = () => {
      lastInput = Date.now();
    };
    const inputs = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"] as const;
    for (const type of inputs) window.addEventListener(type, onInput, { passive: true });

    const timer = setInterval(() => {
      const current = moodRef.current;
      if (Date.now() - lastInput < IDLE_MS || BUSY_MOODS.has(current) || REWARDING_MOODS.has(current)) return;
      if ((current === "sleep" && bedtime.current) || (petRef.current?.energy ?? 100) >= RESTED_ENERGY) return;
      bedtime.current = true;
      switchMood("sleep");
    }, LESSON_CHECK_MS);

    return () => {
      for (const type of inputs) window.removeEventListener(type, onInput);
      clearInterval(timer);
    };
  }, [egg, gameOn, switchMood]);

  // Зайшла у двері: будиночок відкривається, коли тваринка зникла
  useEffect(() => {
    if (mood !== "inside") return;
    const timer = setTimeout(() => setHouseOpen(true), reduceMotion ? 0 : ENTER_MS);
    return () => clearTimeout(timer);
  }, [mood, reduceMotion]);

  // Сидить на уроці: тримається за кнопку під час прокрутки, набирається знань,
  // а на неточному уроці трохи посидить і зістрибне
  useEffect(() => {
    if (mood !== "study") return;
    const seat = perch.current;
    if (!seat) return;

    window.addEventListener("scroll", placeOnPerch, true);
    window.addEventListener("resize", placeOnPerch);

    const timer = seat.now
      ? setInterval(() => change({ knowledge: 1, joy: 2 }), STUDY_TICK_MS)
      : setTimeout(startFall, randomBetween(...WRONG_LESSON_MS));

    return () => {
      window.removeEventListener("scroll", placeOnPerch, true);
      window.removeEventListener("resize", placeOnPerch);
      clearInterval(timer);
      clearTimeout(timer);
    };
  }, [mood, placeOnPerch, startFall, change]);

  // Їжа на підлозі живе лише поки тваринка по неї йде або її їсть.
  // Сама тваринка знаходить мандаринку, а дану їжу не підміняє
  useEffect(() => {
    if (gameOn) return;
    if (mood === "seek") {
      if (snackRef.current === null) setSnack({ x: randomBetween(30, Math.max(40, window.innerWidth - 30)), food: null });
    } else if (mood !== "tangerine") {
      setSnack(null);
    }
  }, [mood, gameOn]);

  // У грі мандаринки з'являються самі й через час зникають
  useEffect(() => {
    if (!gameOn) return;

    const tick = setInterval(() => {
      const now = performance.now();
      let next = fruitRef.current.filter((item) => now - item.bornAt < FRUIT_TTL);

      if (next.length < FRUIT_MAX && Math.random() < FRUIT_SPAWN_CHANCE) {
        next = [
          ...next,
          {
            id: ++fruitId.current,
            x: randomBetween(40, Math.max(60, window.innerWidth - 40 - FRUIT_W)),
            y: randomBetween(90, Math.max(120, window.innerHeight - 90 - FRUIT_H)),
            bornAt: now,
          },
        ];
      }

      if (next.length !== fruitRef.current.length) {
        fruitRef.current = next;
        setFruit(next);
      }
    }, FRUIT_TICK);

    return () => clearInterval(tick);
  }, [gameOn]);

  // Купка з'являється не одразу, а трохи згодом позаду тваринки, і потім тане
  useEffect(() => {
    if (mood !== "poop" || gameOn) return;
    const drop = setTimeout(() => {
      const id = ++poopId.current;
      const x = capyPos.current.x + PET_W / 2 - capyDir.current * 32 * sizeRef.current - 7;
      setPoops((current) => [...current, { id, x }].slice(-MAX_POOPS));
      setTimeout(() => setPoops((current) => current.filter((poop) => poop.id !== id)), POOP_LIFETIME);
    }, 900);
    return () => clearTimeout(drop);
  }, [mood, gameOn]);

  /** Короткий клік без руху: погладити, а сплячу — розбудити */
  const handleTap = () => {
    if (moodRef.current === "sleep") {
      bedtime.current = false;
      switchMood("walk");
      return;
    }
    change({ joy: 3 });
    setPetted(true);
    setTimeout(() => setPetted(false), PETTED_MS);
    const id = ++heartId.current;
    setHearts((current) => [...current, id]);
    setTimeout(() => setHearts((current) => current.filter((heart) => heart !== id)), PETTED_MS);
  };

  /** Урок під точкою відпускання: під курсором або під лапами тваринки */
  const findLesson = (clientX: number, clientY: number) => {
    const feet = { x: capyPos.current.x + PET_W / 2, y: capyPos.current.y + PET_FEET_Y };
    for (const [x, y] of [
      [clientX, clientY],
      [feet.x, feet.y],
    ]) {
      for (const el of document.elementsFromPoint(x, y)) {
        const slot = el.closest<HTMLElement>("[data-lesson-index]");
        if (slot) return slot;
      }
    }
    return null;
  };

  const dragEnabled = ready && gameAvailable && !gameOn && !egg;

  const handlePointerDown = (event: React.PointerEvent) => {
    if (!dragEnabled || event.button !== 0) return;
    event.preventDefault();

    const start = { x: event.clientX, y: event.clientY };
    let moved = false;
    let lastX = event.clientX;
    let lastT = performance.now();

    const move = (e: PointerEvent) => {
      if (!moved) {
        if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < DRAG_THRESHOLD) return;
        moved = true;
        perch.current = null;
        setPerchInfo(null);
        bedtime.current = false;
        carryVel.current = 0;
        switchMood("carried");
      }

      const scruff = scruffPoint();
      capyPos.current = {
        x: clamp(e.clientX - scruff.x, 0, Math.max(0, window.innerWidth - PET_W)),
        y: clamp(e.clientY - scruff.y, 0, floorY()),
      };

      const now = performance.now();
      const dt = now - lastT;
      if (dt > 0) carryVel.current = carryVel.current * 0.7 + ((e.clientX - lastX) / dt) * 1000 * 0.3;
      lastX = e.clientX;
      lastT = now;
      paintCapy();
    };

    const finish = (e: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);

      if (!moved) {
        if (e.type === "pointerup") handleTap();
        return;
      }

      const lesson = e.type === "pointerup" ? findLesson(e.clientX, e.clientY) : null;
      if (lesson) sitOn(lesson);
      else startFall();
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  };

  /** Клік по яйцю: тріщина, трясіння, і з шкаралупи вискакує тваринка */
  const handleHatch = () => {
    if (hatching || !egg) return;
    setHatching(true);
    setTimeout(
      () => {
        capyPos.current = { x: clamp(eggX + EGG_W / 2 - PET_W / 2, 0, Math.max(0, window.innerWidth - PET_W)), y: floorY() };
        capyDir.current = 1;
        paintCapy();
        hatch();
        setHatching(false);
        setShellX(eggX);
        setJustHatched(true);
        switchMood("hop");
        setTimeout(() => setJustHatched(false), BORN_MS);
        setTimeout(() => setShellX(null), SHELL_MS);
      },
      reduceMotion ? 0 : HATCH_MS,
    );
  };

  /** Інша тваринка: попередня стає на паузу, а нова з'являється на підлозі або лежить яйцем */
  const handleChoose = (id: AnimalId) => {
    setPickerOpen(false);
    if (id === animalId) return;
    choose(id);
    perch.current = null;
    setPerchInfo(null);
    bedtime.current = false;
    setPoops([]);
    snackRef.current = null;
    setSnack(null);
    setFeedOpen(false);
    setShellX(null);
    capyPos.current.y = floorY();
    paintCapy();
    switchMood("walk");
  };

  const handleAction = (action: PetAction) => {
    if (action === "hatch") {
      handleHatch();
      return;
    }
    if (action === "choose") {
      setPickerOpen(true);
      return;
    }
    if (action === "heal") {
      setMedicineOpen(true);
      return;
    }
    if (action === "decor") {
      setFeedOpen(false);
      setDecorOpen(true);
      return;
    }
    if (gameOn) return;

    if (action === "feed") {
      setDecorOpen(false);
      setFeedOpen(true);
      return;
    }

    if (action === "play") {
      setGamesOpen(true);
      return;
    }

    if (action === "clean") {
      change({ cleanliness: 5 * poops.length, joy: 5 });
      setPoops([]);
      return;
    }

    if (action === "study") {
      const lesson = document.querySelector<HTMLElement>('[data-lesson-now="true"]');
      if (lesson) sitOn(lesson);
      return;
    }

    if (BUSY_MOODS.has(moodRef.current)) return;

    const target: AutoMood = action === "bath" ? "bath" : "sleep";
    bedtime.current = action === "sleep";

    // Без анімацій тваринка спить на місці, тож догляд діє одразу
    if (reduceMotion && action !== "sleep") {
      const reward = MOOD_REWARD[target];
      if (reward) change(reward);
      return;
    }
    switchMood(target);
  };

  /**
   * Дали їжу з лотка. Впустили на тваринку або просто натиснули — їжа лягає під рот і тваринка одразу їсть,
   * кинули деінде — падає на підлогу, і тваринка біжить до неї
   */
  const handleFeed = (food: Food, point: DropPoint) => {
    if (gameOn || BUSY_MOODS.has(moodRef.current)) return;
    bedtime.current = false;
    if (reduceMotion) {
      change({ satiety: food.satiety, joy: food.joy });
      return;
    }

    const rect = capyRef.current?.getBoundingClientRect();
    const onPet = !point || (rect && point.x >= rect.left - 15 && point.x <= rect.right + 15 && point.y >= rect.top - 30 && point.y <= rect.bottom + 15);
    let x: number;
    if (onPet || !point) {
      const mouth = PET_W / 2 + (animalRef.current.mouth.x - PET_W / 2) * sizeRef.current;
      x = capyPos.current.x + (capyDir.current > 0 ? mouth : PET_W - mouth) - FRUIT_W / 2;
    } else {
      x = point.x - FRUIT_W / 2;
    }
    const next = { x: clamp(x, 0, Math.max(0, window.innerWidth - FRUIT_W)), food };
    snackRef.current = next;
    setSnack(next);
    switchMood("seek");
  };

  const closeFeed = useCallback(() => {
    setFeedOpen(false);
    // Фокус назад на «Годувати»: лоток зник разом з кнопкою, на якій був фокус
    requestAnimationFrame(() => document.querySelector<HTMLElement>('#pet-panel button[aria-label="Годувати"]')?.focus());
  }, []);

  /** Нова прикраса. Без точки (клік, клавіатура) — туди, де найбільше вільного місця */
  const handlePlace = (kind: DecorKind, x: number | null) => {
    if (x !== null) {
      decor.place(kind.id, x);
      return;
    }
    const usable = Math.max(1, window.innerWidth);
    // Під лотком у лівому куті прикрасу не видно: шукаємо праворуч від нього, якщо там є місце
    const trayRight = document.getElementById(DECOR_TRAY_ID)?.getBoundingClientRect().right ?? 0;
    const minX = trayRight + decorWidth(kind) < usable * 0.8 ? (trayRight + 8) / Math.max(1, usable - decorWidth(kind)) : 0;
    let best = 0.5;
    let bestGap = -1;
    for (let i = 0; i <= 20; i++) {
      const candidate = minX + ((1 - minX) * i) / 20;
      const gap = Math.min(
        Infinity,
        ...decor.items.map((item) => Math.abs(candidate - item.x) * usable - (decorWidth(DECOR_BY_ID[item.kind]) + decorWidth(kind)) / 2),
      );
      if (gap > bestGap) {
        bestGap = gap;
        best = candidate;
      }
    }
    decor.place(kind.id, best);
  };

  const closeDecor = useCallback(() => {
    setDecorOpen(false);
    requestAnimationFrame(() => document.querySelector<HTMLElement>('#pet-panel button[aria-label="Двір"]')?.focus());
  }, []);

  /** Клік по будиночку у дворі: тваринка біжить до нього й заходить, а тоді відкривається інтер'єр */
  const visitHouse = (item: PlacedDecor) => {
    if (gameOn || egg || moodRef.current === "carried" || moodRef.current === "inside") return;
    const kind = DECOR_BY_ID[item.kind];
    const width = decorWidth(kind);
    homeX.current = (window.innerWidth - width) * item.x + width / 2;
    setHouse(kind);
    perch.current = null;
    setPerchInfo(null);
    bedtime.current = false;
    snackRef.current = null;
    setSnack(null);
    setFeedOpen(false);
    // З парти чи з повітря — одразу на підлогу
    capyPos.current.y = floorY();
    if (reduceMotion) {
      capyPos.current.x = clamp(homeX.current - PET_W / 2, 0, Math.max(0, window.innerWidth - PET_W));
      paintCapy();
      switchMood("inside");
      return;
    }
    switchMood("visit");
  };

  /** Будиночок закрили: тваринка виходить з дверей */
  const leaveHouse = useCallback(() => {
    setHouseOpen(false);
    homeX.current = null;
    if (moodRef.current === "inside") switchMood("walk");
  }, [switchMood]);

  /** М'ячик: побігати за курсором або пострибати */
  const playBall = () => {
    if (gameOn || BUSY_MOODS.has(moodRef.current)) return;
    bedtime.current = false;
    const target: AutoMood = Math.random() < 0.5 ? "hop" : "chase";
    if (reduceMotion) {
      const reward = MOOD_REWARD[target];
      if (reward) change(reward);
      return;
    }
    switchMood(target);
  };

  const handleHeal = () => {
    heal();
    const id = ++heartId.current;
    setHearts((current) => [...current, id]);
    setTimeout(() => setHearts((current) => current.filter((heart) => heart !== id)), PETTED_MS);
  };

  const toggleGame = () => {
    if (gameOn) {
      setGameOn(false);
      setFruit([]);
      fruitRef.current = [];
      return;
    }

    if (lessonNow) return;

    perch.current = null;
    setPerchInfo(null);
    bedtime.current = false;
    capyPos.current.y = floorY();
    setResult(null);
    setPoops([]);
    snackRef.current = null;
    setSnack(null);
    setFeedOpen(false);
    switchMood("walk");
    setCollected(0);
    setFruit([]);
    fruitRef.current = [];
    collectedRef.current = 0;
    caught.current = false;
    startedAt.current = performance.now();

    // Крокодил заходить з протилежного від тваринки боку екрана
    const fromLeft = capyPos.current.x > window.innerWidth / 2;
    crocPos.current = {
      x: fromLeft ? -CROC_W : window.innerWidth,
      y: clamp(capyPos.current.y - randomBetween(-120, 120), 0, Math.max(0, window.innerHeight - CROC_H)),
    };
    crocDir.current = fromLeft ? 1 : -1;
    crocVel.current = { x: crocDir.current * CROC_START_SPEED, y: 0 };
    crocTilt.current = 0;
    lungeUntil.current = 0;
    lungeReadyAt.current = performance.now() + CROC_LUNGE_COOLDOWN;
    setGameOn(true);
  };

  const handled = BUSY_MOODS.has(mood);
  const asleep = !gameOn && !handled && (reduceMotion || mood === "sleep");
  const stepping = gameOn || (!asleep && (mood === "walk" || mood === "chase" || mood === "seek" || mood === "visit"));
  const calm = !gameOn && !asleep;
  const sick = pet?.sick ?? null;
  const sad = calm && (petIsSad(pet) || !!sick) && !CHEERFUL_MOODS.has(mood);
  const speedNow = Math.min(GAME_CAPY_MAX_SPEED, GAME_CAPY_SPEED + collected * FRUIT_BOOST);
  const panelOpen = pet ? (savedPanelOpen ?? gameAvailable) : false;

  return (
    <>
      <div
        ref={capyRef}
        aria-hidden="true"
        className={`fixed left-0 top-0 z-40 pointer-events-none will-change-transform transition-opacity duration-300 ${ready && !egg && mood !== "inside" ? "opacity-100" : "opacity-0"}`}
      >
        {/* Заходить у будиночок: зменшується до дверей і зникає, а виходячи — виростає назад */}
        <div className="transition-transform duration-300" style={mood === "inside" ? { transform: "scale(0.35)", transformOrigin: FEET_ORIGIN } : undefined}>
        {/* Гойдання в руці: точка обертання — загривок. Позиція на capyRef, тож transform тут вільний */}
        <div
          ref={swingRef}
          onPointerDown={handlePointerDown}
          className={dragEnabled ? `[&_svg_*]:pointer-events-auto touch-none ${mood === "carried" ? "cursor-grabbing" : "cursor-grab"}` : undefined}
        >
          {/* Чхання — анімація на окремій обгортці: capyFaceRef крутить transform для розвороту */}
          <div className={calm && mood === "sneeze" ? "pet-sneeze" : undefined}>
            <div className={justHatched ? "pet-born" : undefined}>
              <div ref={turnRef}>
                <div ref={capyFaceRef}>
                  {/* Зріст: масштаб від лінії лап, щоб маленька стояла на тій самій підлозі */}
                  <div style={size < 1 ? { transform: `scale(${size})`, transformOrigin: FEET_ORIGIN } : undefined}>
                <PetSprite
                  animal={animal}
                  stepping={stepping}
                  fast={gameOn || mood === "chase" || mood === "visit" || (mood === "seek" && !!snack?.food)}
                  asleep={asleep}
                  chewing={calm && (mood === "eat" || mood === "tangerine")}
                  grass={calm && mood === "eat"}
                  squatting={calm && mood === "poop"}
                  excited={gameOn || (calm && (mood === "chase" || mood === "hop"))}
                  bathing={calm && mood === "bath"}
                  lookingUp={calm && (mood === "stargaze" || mood === "butterfly")}
                  squinting={calm && mood === "sneeze"}
                  hopping={calm && mood === "hop"}
                  carried={!gameOn && (mood === "carried" || mood === "fall")}
                  studying={!gameOn && mood === "study"}
                  sad={sad}
                  petted={calm && petted}
                  still={reduceMotion && !gameOn}
                  growth={growth}
                />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>

        {/* Підказки над тваринкою не розвертаються разом з нею, тому вони поза capyFaceRef.
            У маленької тваринки вони опускаються до її маківки */}
        <div className="absolute inset-0" style={{ transform: `translateY(${bubbleShift(animal, size)}px)` }}>
        {calm && mood === "butterfly" && (
          <span className="pet-butterfly absolute left-1/2 -top-5 text-lg leading-none">
            <span className="pet-flap inline-block">🦋</span>
          </span>
        )}

        {calm && mood === "think" && (
          <span className="critter-pop absolute left-1/2 -top-8 -ml-5 flex size-10 items-center justify-center rounded-full bg-white text-xl shadow-md">{thought}</span>
        )}

        {calm && mood === "sneeze" && (
          <span className="pet-achoo absolute left-1/2 -top-5 -ml-7 whitespace-nowrap rounded-lg bg-white px-2 py-0.5 text-xs font-black text-amber-700 shadow-md">
            Апчхи!
          </span>
        )}

        {calm && mood === "stargaze" && (
          <span className="critter-snore absolute left-1/2 -top-4 text-base leading-none" style={{ animationDuration: "1.8s" }}>
            ✨
          </span>
        )}

        {/* На уроці над головою — предмет, а на неточному уроці — сумнів */}
        {mood === "study" && perchInfo && (
          <span className="critter-pop absolute left-1 -top-9 flex h-9 items-center justify-center whitespace-nowrap rounded-full bg-white px-2 text-sm font-bold text-gray-700 shadow-md">
            {perchInfo.now ? perchInfo.icon : "⏰ ще не час"}
          </span>
        )}

        {calm && sick && !["think", "sneeze", "butterfly", "stargaze"].includes(mood) && (
          <span className="critter-pop absolute left-1/2 -top-6 text-base leading-none">{ILLNESSES[sick].emoji}</span>
        )}

        {hearts.map((id) => (
          <span key={id} className="pet-heart absolute left-1/2 -top-3 text-lg leading-none">
            ❤️
          </span>
        ))}
        </div>
      </div>

      {/* Смуга-земля внизу. Місце під неї резервує сторінка відступом GROUND_H, щоб тваринка й двір не закривали розклад */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-10" style={{ height: GROUND_H, background: ground?.background }} />

      {/* Двір: за тваринкою, а поки відкритий лоток — над нею, щоб прикраси можна було тягнути */}
      <Yard
        items={decor.items}
        editing={decorOpen && !gameOn && !egg}
        floor={FLOOR_GAP + PET_H - PET_FEET_Y}
        onMove={decor.move}
        onRemove={decor.remove}
        canVisit={ready && !gameOn && !egg}
        onVisit={visitHouse}
      />

      {/* Яйце — справжня кнопка: його можна розбити й з клавіатури */}
      {egg && ready && (
        <button
          type="button"
          onClick={handleHatch}
          aria-label={`Яйце: ${animal.name}. Натисни, щоб тваринка вилупилась`}
          className="fixed z-40 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow-300"
          style={{ left: eggX, bottom: FLOOR_GAP }}
        >
          {!hatching && (
            <span aria-hidden="true" className="egg-hint absolute -top-9 left-1/2 -ml-8 w-16 rounded-lg bg-white px-1.5 py-0.5 text-center text-[11px] font-black text-amber-700 shadow-md">
              Натисни!
            </span>
          )}
          <span className={`block cursor-pointer ${hatching ? "egg-crack" : "egg-wobble"}`}>
            <PetEgg spots={animal.eggSpots ?? animal.palette.dark} cracking={hatching} />
          </span>
        </button>
      )}

      {shellX !== null && (
        <div aria-hidden="true" className="fixed z-30 pointer-events-none egg-shell-fade" style={{ left: shellX, bottom: FLOOR_GAP }}>
          <PetEggShell />
        </div>
      )}

      {gameOn && (
        <div ref={crocRef} aria-hidden="true" className="fixed left-0 top-0 z-40 pointer-events-none will-change-transform">
          <div ref={crocFaceRef}>
            <CrocodileSprite stepping />
          </div>
        </div>
      )}

      {/* Мандаринки, які тваринка збирає під час гри.
          Зовнішній div тримає координати, внутрішній анімується:
          critter-pop теж керує transform і перебив би позицію. */}
      {gameOn &&
        fruit.map((item) => (
          <div key={item.id} aria-hidden="true" className="fixed left-0 top-0 z-30 pointer-events-none" style={{ transform: `translate3d(${item.x}px, ${item.y}px, 0)` }}>
            <div className="critter-pop">
              <Tangerine />
            </div>
          </div>
        ))}

      {/* Їжа на підлозі: мандаринка, яку тваринка знайшла, або те, що їй дали */}
      {snack !== null && !gameOn && (
        <div aria-hidden="true" className="fixed z-30 pointer-events-none critter-pop" style={{ left: snack.x, bottom: FLOOR_GAP }}>
          {snack.food ? (
            <span className="block text-center text-lg leading-none" style={{ width: FRUIT_W }}>
              {snack.food.emoji}
            </span>
          ) : (
            <Tangerine />
          )}
        </div>
      )}

      {poops.map((poop) => (
        <div key={poop.id} aria-hidden="true" className="fixed z-30 pointer-events-none critter-fade" style={{ left: poop.x, bottom: FLOOR_GAP }}>
          <svg width="18" height="13" viewBox="0 0 14 10">
            <ellipse cx="7" cy="7.5" rx="5.5" ry="2.2" fill="#4a3520" />
            <ellipse cx="7" cy="4.5" rx="3.6" ry="2" fill="#5c452c" />
          </svg>
        </div>
      ))}

      <div className="fixed bottom-4 left-4 z-50 flex flex-col items-start gap-2">
        {pet && !gameOn && feedOpen && !egg && <FoodTray foods={FOODS[animalId]} onDrop={handleFeed} onClose={closeFeed} />}

        {pet && !gameOn && decorOpen && !egg && <DecorTray count={decor.items.length} ground={ground?.id ?? null} onGround={setGround} onPlace={handlePlace} onClose={closeDecor} />}

        {pet && !gameOn && !((feedOpen || decorOpen) && !egg) && (
          <PetPanel
            pet={pet}
            animal={animal}
            hatching={hatching}
            open={panelOpen}
            onToggle={() => setPanelOpen(!panelOpen)}
            onAction={handleAction}
            busy={handled}
            lessonNow={lessonNow}
            poops={poops.length}
          />
        )}

        {gameAvailable && !egg && gameOn && (
          <div className="rounded-xl bg-black/70 px-3 py-2 text-[11px] font-bold text-white shadow-lg">
            <p>
              ⏱ <span ref={timerRef}>0.0</span> с · 🍊 {collected} · {speedNow} px/s
            </p>
            {(bestTime > 0 || bestFruit > 0) && (
              <p className="mt-0.5 opacity-70">
                Рекорд: {bestTime.toFixed(1)} с · {bestFruit} 🍊
              </p>
            )}
            <p className="mt-0.5 font-medium opacity-70">Збирай мандаринки — з ними тваринка швидша за крокодила!</p>
            <button
              type="button"
              onClick={toggleGame}
              className="mt-1.5 rounded-lg bg-red-600 px-3 py-1 text-xs font-bold hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
            >
              🐊 Зупинити гру
            </button>
          </div>
        )}

        {gameAvailable && result !== null && !gameOn && (
          <div className="rounded-xl bg-red-600/90 px-3 py-2 text-[11px] font-bold text-white shadow-lg">
            <p>
              🐊 Наздогнав! {result.time.toFixed(1)} с · зібрано {result.fruit} 🍊
            </p>
            {(result.time >= bestTime && result.time > 0) || (result.fruit >= bestFruit && result.fruit > 0) ? <p className="mt-0.5 opacity-80">Новий рекорд!</p> : null}
          </div>
        )}
      </div>

      <GamesDialog
        open={gamesOpen}
        petEmoji={animal.emoji}
        petName={animal.name}
        crocAvailable={gameAvailable && !lessonNow}
        onClose={() => setGamesOpen(false)}
        onCroc={() => {
          if (!gameOn) toggleGame();
        }}
        onBall={playBall}
        onReward={change}
      />
      <HouseDialog
        open={houseOpen}
        house={house}
        pet={{ animal, growth, size, sad: !!sick || petIsSad(pet), still: reduceMotion }}
        lessonNow={lessonNow}
        onReward={change}
        onClose={leaveHouse}
      />
      <MedicineDialog open={medicineOpen} sick={sick} petName={animal.name} onHeal={handleHeal} onClose={() => setMedicineOpen(false)} />
      <PetPicker open={pickerOpen} active={animalId} pets={pets} onChoose={handleChoose} onClose={() => setPickerOpen(false)} />
    </>
  );
}
