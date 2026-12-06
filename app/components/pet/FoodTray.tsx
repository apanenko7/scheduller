"use client";

import React, { useEffect, useRef, useState } from "react";
import { FOCUS } from "./PetDialog";
import { Food } from "./care";

/** Куди впустили їжу. null — дали з клавіатури або простим кліком: покласти біля тваринки */
export type DropPoint = { x: number; y: number } | null;

interface FoodTrayProps {
  foods: Food[];
  onDrop: (food: Food, point: DropPoint) => void;
  onClose: () => void;
}

const DRAG_THRESHOLD = 5;

/**
 * Лоток з їжею. Не модальний: поки він відкритий, видно тваринку,
 * і їжу можна перетягнути просто до неї або кинути на підлогу
 */
export default function FoodTray({ foods, onDrop, onClose }: FoodTrayProps) {
  const [drag, setDrag] = useState<{ food: Food; x: number; y: number } | null>(null);
  const trayRef = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  // Фокус на першу їжу лише при відкритті, Esc закриває
  useEffect(() => {
    trayRef.current?.querySelector("button")?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const handlePointerDown = (food: Food) => (event: React.PointerEvent) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const start = { x: event.clientX, y: event.clientY };
    let moved = false;

    const move = (e: PointerEvent) => {
      if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < DRAG_THRESHOLD) return;
      moved = true;
      setDrag({ food, x: e.clientX, y: e.clientY });
    };

    const finish = (e: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      setDrag(null);
      if (e.type !== "pointerup") return;
      // Відпустили над лотком — передумали. Клік без руху — просто дати
      const overTray = trayRef.current?.contains(document.elementFromPoint(e.clientX, e.clientY));
      if (!moved) onDrop(food, null);
      else if (!overTray) onDrop(food, { x: e.clientX, y: e.clientY });
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
  };

  return (
    <section ref={trayRef} aria-label="Їжа" className="w-72 rounded-xl bg-black/80 p-3 text-[11px] text-white shadow-lg">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-black">🍽️ Чим нагодувати?</h2>
        <button type="button" onClick={onClose} aria-label="Закрити їжу" className={`rounded-md px-1.5 py-0.5 text-white/80 hover:bg-white/10 hover:text-white ${FOCUS}`}>
          ✕
        </button>
      </div>
      <ul className="grid grid-cols-4 gap-1.5">
        {foods.map((food) => (
          <li key={food.name}>
            <button
              type="button"
              onPointerDown={handlePointerDown(food)}
              // Клавіатура: Enter і пробіл дають клік без pointerdown (detail === 0)
              onClick={(event) => {
                if (event.detail === 0) onDrop(food, null);
              }}
              aria-label={`${food.name}: нагодувати`}
              className={`flex w-full cursor-grab touch-none select-none flex-col items-center rounded-lg bg-white/10 px-1 py-1.5 font-bold leading-tight transition hover:bg-white/20 ${FOCUS}`}
            >
              <span aria-hidden="true" className="text-2xl leading-none">
                {food.emoji}
              </span>
              <span aria-hidden="true" className="mt-1 w-full break-words text-center text-[10px]">
                {food.name}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 opacity-70">Перетягни їжу до тваринки або на підлогу. Можна просто натиснути.</p>

      {drag && (
        <span
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[60] text-3xl leading-none drop-shadow-lg"
          style={{ transform: `translate(${drag.x - 16}px, ${drag.y - 16}px)` }}
        >
          {drag.food.emoji}
        </span>
      )}
    </section>
  );
}
