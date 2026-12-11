"use client";

import React, { useEffect, useRef, useState } from "react";
import { PetChange } from "../../../lib/usePet";
import { FOCUS } from "../PetDialog";
import RoomBackdrop from "./RoomBackdrop";
import { SEARCH_ITEMS } from "./searchItems";

/** Скільки речей треба знайти */
const TARGETS = 10;
const HINTS = 3;
const HINT_MS = 3000;
const MISS_MS = 400;
const BEST_KEY = "petSearchBest";

interface SceneItem {
  key: number;
  emoji: string;
  name: string;
  /** Центр у відсотках сцени */
  x: number;
  y: number;
  /** Кегль у відсотках ширини сцени (cqw) */
  size: number;
  rotate: number;
  z: number;
  target: boolean;
}

interface Game {
  items: SceneItem[];
  targets: { emoji: string; name: string }[];
  cols: number;
  rows: number;
}

interface Result {
  time: number;
  misses: number;
  hints: number;
  record: boolean;
}

const shuffle = <T,>(items: T[]) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const between = (min: number, max: number) => min + Math.random() * (max - min);
const randomOf = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];
/** Секунди від старту з однією цифрою після коми */
const secondsSince = (start: number) => Math.round((Date.now() - start) / 100) / 10;

/**
 * Речі розкладено по сітці з розкидом усередині клітинки: так вони перекриваються,
 * але жодна не ховається повністю під іншими
 */
const newGame = (narrow: boolean): Game => {
  const cols = narrow ? 6 : 10;
  const rows = narrow ? 8 : 6;
  const pool = shuffle(SEARCH_ITEMS);
  const targets = pool.slice(0, TARGETS);
  const decoys = pool.slice(TARGETS);
  const cell = 100 / cols;
  const items = shuffle(Array.from({ length: cols * rows }, (_, index) => index)).map((slot, index): SceneItem => {
    const source = index < TARGETS ? targets[index] : decoys[(index - TARGETS) % decoys.length];
    const col = slot % cols;
    const row = Math.floor(slot / cols);
    return {
      key: index,
      emoji: source.emoji,
      name: source.name,
      x: ((col + 0.5 + between(-0.3, 0.3)) / cols) * 100,
      y: ((row + 0.5 + between(-0.3, 0.3)) / rows) * 100,
      size: cell * between(0.5, 0.75),
      rotate: between(-35, 35),
      z: Math.floor(Math.random() * 50),
      target: index < TARGETS,
    };
  });
  return { items, targets: shuffle(targets), cols, rows };
};

interface SearchGameProps {
  wall: string;
  floor: string;
  petEmoji: string;
  petName: string;
  onReward: (change: PetChange) => void;
}

/** Пошук предметів: у кімнаті розкидано купу речей, треба знайти десять зі списку */
export default function SearchGame({ wall, floor, petEmoji, petName, onReward }: SearchGameProps) {
  // Сцена генерується в обробнику, а не під час рендеру, щоб він лишався чистим
  const [game, setGame] = useState<Game | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(HINTS);
  const [hinted, setHinted] = useState<string | null>(null);
  const [missed, setMissed] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [best, setBest] = useState(0);
  const [message, setMessage] = useState("");
  const startedAt = useRef(0);
  const hostRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setBest(Number(localStorage.getItem(BEST_KEY)) || 0));
    const pending = timers.current;
    return () => {
      cancelAnimationFrame(frame);
      pending.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const playing = game !== null && result === null;

  // Секундомір: оновлюється в таймері, а не з Date.now() під час рендеру
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setElapsed(Math.floor(secondsSince(startedAt.current))), 500);
    return () => clearInterval(timer);
  }, [playing]);

  const later = (callback: () => void, ms: number) => {
    timers.current.push(window.setTimeout(callback, ms));
  };

  const start = () => {
    const width = hostRef.current?.clientWidth ?? window.innerWidth;
    setGame(newGame(width < 520));
    setFound([]);
    setMisses(0);
    setHintsLeft(HINTS);
    setHinted(null);
    setElapsed(0);
    setResult(null);
    setMessage(`Знайди ${TARGETS} речей зі списку`);
    startedAt.current = Date.now();
  };

  const finish = (hintsUsed: number) => {
    const time = secondsSince(startedAt.current);
    const record = best === 0 || time < best;
    if (record) {
      localStorage.setItem(BEST_KEY, String(time));
      setBest(time);
    }
    setResult({ time, misses, hints: hintsUsed, record });
    setMessage(`Усе знайдено за ${time.toFixed(1)} секунди`);
    // Уважність теж навчання; без підказок тваринка радіє більше
    onReward({ joy: 12 + (HINTS - hintsUsed) * 3, knowledge: 1, energy: -4 });
  };

  const pick = (item: SceneItem) => {
    if (!playing || found.includes(item.emoji)) return;
    if (!item.target) {
      setMisses((count) => count + 1);
      setMissed(item.key);
      setMessage(`${item.name} — не те`);
      later(() => setMissed((current) => (current === item.key ? null : current)), MISS_MS);
      return;
    }
    const next = [...found, item.emoji];
    setFound(next);
    if (hinted === item.emoji) setHinted(null);
    if (next.length === TARGETS) finish(HINTS - hintsLeft);
    else setMessage(`Знайдено: ${item.name}. Залишилось ${TARGETS - next.length}`);
  };

  const hint = () => {
    if (!game || hintsLeft === 0) return;
    const left = game.targets.filter((target) => !found.includes(target.emoji));
    if (left.length === 0) return;
    const target = randomOf(left);
    setHintsLeft((count) => count - 1);
    setHinted(target.emoji);
    setMessage(`Підказка: ${target.name} блимає`);
    later(() => setHinted((current) => (current === target.emoji ? null : current)), HINT_MS);
  };

  return (
    <div ref={hostRef}>
      <p aria-live="polite" className="sr-only">
        {message}
      </p>

      {!game ? (
        <div className="rounded-xl bg-white/10 p-4 text-sm">
          <p>
            <span aria-hidden="true">{petEmoji}</span> {petName} розгубила речі по всій кімнаті. Знайди {TARGETS} речей зі списку: натискай на них. Підказка блимає
            потрібною річчю, їх {HINTS}.
          </p>
          {best > 0 && <p className="mt-1 text-xs opacity-70">Рекорд: {best.toFixed(1)} с</p>}
          <button type="button" onClick={start} className={`mt-3 rounded-lg bg-amber-500 px-4 py-2 text-sm font-black text-amber-950 hover:bg-amber-400 ${FOCUS}`}>
            🔍 Почати
          </button>
        </div>
      ) : (
        <>
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold">
            <span>⏱ {result ? result.time.toFixed(1) : elapsed} с</span>
            <span>
              ✅ {found.length} з {TARGETS}
            </span>
            <span>❌ {misses}</span>
            {best > 0 && <span className="opacity-70">Рекорд: {best.toFixed(1)} с</span>}
            <button
              type="button"
              onClick={hint}
              disabled={!playing || hintsLeft === 0}
              className={`ml-auto rounded-lg bg-white/10 px-2 py-1 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS}`}
            >
              💡 Підказка ({hintsLeft})
            </button>
          </div>

          <ul aria-label="Що знайти" className="mb-2 flex flex-wrap gap-1.5">
            {game.targets.map((target) => {
              const done = found.includes(target.emoji);
              return (
                <li
                  key={target.emoji}
                  className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${done ? "bg-green-600/70 line-through opacity-70" : "bg-white/15"}`}
                >
                  <span aria-hidden="true" className="text-base leading-none">
                    {target.emoji}
                  </span>
                  {target.name}
                  {done && <span className="sr-only"> (знайдено)</span>}
                </li>
              );
            })}
          </ul>

          <div
            className="relative w-full overflow-hidden rounded-xl [container-type:inline-size]"
            style={{ aspectRatio: `${game.cols} / ${game.rows}` }}
          >
            <RoomBackdrop wall={wall} floor={floor} />

            {game.items.map((item) => {
              const gone = found.includes(item.emoji) && item.target;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => pick(item)}
                  disabled={!playing}
                  tabIndex={gone ? -1 : undefined}
                  aria-hidden={gone || undefined}
                  aria-label={item.name}
                  className={`absolute rounded-full leading-none ${gone ? "pointer-events-none" : "cursor-pointer"} ${FOCUS}`}
                  style={{ left: `${item.x}%`, top: `${item.y}%`, zIndex: hinted === item.emoji && item.target ? 60 : item.z, fontSize: `${item.size}cqw`, transform: `translate(-50%, -50%) rotate(${item.rotate}deg)` }}
                >
                  {/* Анімації на внутрішньому span: зовнішній тримає позицію в transform */}
                  <span
                    aria-hidden="true"
                    className={`block select-none ${gone ? "house-found" : missed === item.key ? "house-miss" : hinted === item.emoji && item.target ? "house-hint" : ""}`}
                  >
                    {item.emoji}
                  </span>
                </button>
              );
            })}

            {result && (
              <div className="absolute inset-0 z-[70] flex items-center justify-center bg-black/55 p-4">
                <div className="critter-pop rounded-2xl bg-[#141a36] p-5 text-center shadow-2xl">
                  <p className="text-3xl" aria-hidden="true">
                    🎉{petEmoji}
                  </p>
                  <p className="mt-2 text-lg font-black">Усе знайдено!</p>
                  <p className="mt-1 text-sm">
                    {result.time.toFixed(1)} с · помилок {result.misses} · підказок {result.hints}
                  </p>
                  {result.record && <p className="mt-1 text-sm font-bold text-amber-300">Новий рекорд!</p>}
                  <button type="button" onClick={start} className={`mt-3 rounded-lg bg-amber-500 px-4 py-2 text-sm font-black text-amber-950 hover:bg-amber-400 ${FOCUS}`}>
                    🔍 Ще раз
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
