"use client";

import React, { useState } from "react";
import { FOCUS } from "./PetDialog";
import { DECOR_BY_ID, DECOR_TRAY_ID, PlacedDecor, decorFraction, decorWidth } from "./decor";
import { isOver, trackDrag } from "./drag";

interface YardProps {
  items: PlacedDecor[];
  /** Лоток відкритий: прикраси можна пересувати й прибирати */
  editing: boolean;
  /** На якій висоті від низу екрана стоять лапи тваринки */
  floor: number;
  onMove: (id: number, x: number) => void;
  onRemove: (id: number) => void;
  /** Можна зайти в будиночок: не гра і не яйце */
  canVisit: boolean;
  onVisit: (item: PlacedDecor) => void;
}

/** Крок стрілками з клавіатури: частка ширини екрана */
const KEY_STEP = 0.03;

/**
 * Будиночки, рослини й іграшки на підлозі. Стоять за тваринкою і не заважають клікати розклад.
 * Будиночки — кнопки: тваринка йде до них і заходить усередину.
 * Поки відкритий лоток, прикраси можна тягнути, посувати стрілками, а Delete прибирає
 */
export default function Yard({ items, editing, floor, onMove, onRemove, canVisit, onVisit }: YardProps) {
  const [dragging, setDragging] = useState<{ id: number; x: number } | null>(null);

  if (items.length === 0) return null;

  return (
    <div className={`pointer-events-none fixed inset-x-0 bottom-0 ${editing ? "z-[45]" : "z-20"}`}>
      {items.map((item) => {
        const kind = DECOR_BY_ID[item.kind];
        const width = decorWidth(kind);
        const x = dragging?.id === item.id ? dragging.x : item.x;
        const style = { left: `calc((100% - ${width}px) * ${x})`, bottom: floor, width, fontSize: kind.size };

        if (!editing && canVisit && kind.category === "houses") {
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onVisit(item)}
              aria-label={`${kind.name}: зайти всередину`}
              title="Зайти всередину"
              className={`pointer-events-auto absolute cursor-pointer select-none rounded-lg text-center leading-none ${FOCUS}`}
              style={style}
            >
              <span aria-hidden="true" className="block transition-transform hover:scale-110">
                {kind.emoji}
              </span>
            </button>
          );
        }

        if (!editing) {
          return (
            <span key={item.id} aria-hidden="true" className="absolute select-none text-center leading-none" style={style}>
              {kind.emoji}
            </span>
          );
        }

        return (
          <div key={item.id} className="absolute" style={style}>
            <button
              type="button"
              aria-label={`${kind.name}: стрілки посувають, Delete прибирає`}
              onPointerDown={(event) =>
                trackDrag(event, {
                  onMove: (clientX) => setDragging({ id: item.id, x: decorFraction(clientX, kind) }),
                  onEnd: (clientX, clientY, moved) => {
                    setDragging(null);
                    if (!moved) return;
                    if (isOver(document.getElementById(DECOR_TRAY_ID), clientX, clientY)) onRemove(item.id);
                    else onMove(item.id, decorFraction(clientX, kind));
                  },
                  onCancel: () => setDragging(null),
                })
              }
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                  event.preventDefault();
                  onMove(item.id, Math.min(1, Math.max(0, item.x + (event.key === "ArrowLeft" ? -KEY_STEP : KEY_STEP))));
                } else if (event.key === "Delete" || event.key === "Backspace") {
                  event.preventDefault();
                  onRemove(item.id);
                }
              }}
              className={`pointer-events-auto w-full cursor-grab touch-none select-none rounded-lg text-center leading-none outline-dashed outline-2 outline-white/50 ${FOCUS}`}
            >
              <span aria-hidden="true">{kind.emoji}</span>
            </button>
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              aria-label={`Прибрати: ${kind.name}`}
              title="Прибрати"
              className={`pointer-events-auto absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-xs font-black leading-none text-white shadow-md ring-2 ring-white hover:bg-red-700 ${FOCUS}`}
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}
