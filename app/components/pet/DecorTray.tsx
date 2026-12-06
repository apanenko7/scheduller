"use client";

import React, { useEffect, useRef, useState } from "react";
import { FOCUS } from "./PetDialog";
import { DECOR, DECOR_CATEGORIES, DECOR_TRAY_ID, DecorCategory, DecorKind, MAX_DECOR, decorFraction } from "./decor";
import { isOver, trackDrag } from "./drag";
import { GROUNDS } from "./ground";

interface DecorTrayProps {
  count: number;
  /** id вибраного фону смуги */
  ground: string | null;
  onGround: (id: string) => void;
  /** x — положення від 0 до 1. null — поставити, де вільно */
  onPlace: (kind: DecorKind, x: number | null) => void;
  onClose: () => void;
}

/**
 * Лоток з прикрасами для двору. Не модальний: прикрасу тягнуть на підлогу,
 * а поставлену можна перетягнути назад сюди, щоб прибрати
 */
export default function DecorTray({ count, ground, onGround, onPlace, onClose }: DecorTrayProps) {
  const [category, setCategory] = useState<DecorCategory | "ground">("houses");
  const [drag, setDrag] = useState<{ kind: DecorKind; x: number; y: number } | null>(null);
  const trayRef = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  const full = count >= MAX_DECOR;

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  // Фокус на першу вкладку лише при відкритті, Esc закриває
  useEffect(() => {
    trayRef.current?.querySelector("button")?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const handlePointerDown = (kind: DecorKind) => (event: React.PointerEvent) => {
    if (full) return;
    trackDrag(event, {
      onMove: (x, y) => setDrag({ kind, x, y }),
      onEnd: (x, y, moved) => {
        setDrag(null);
        if (!moved) onPlace(kind, null);
        else if (!isOver(trayRef.current, x, y)) onPlace(kind, decorFraction(x, kind));
      },
      onCancel: () => setDrag(null),
    });
  };

  return (
    <section id={DECOR_TRAY_ID} ref={trayRef} aria-label="Двір" className="w-72 rounded-xl bg-black/80 p-3 text-[11px] text-white shadow-lg">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-black">🏡 Двір</h2>
        <button type="button" onClick={onClose} aria-label="Закрити двір" className={`rounded-md px-1.5 py-0.5 text-white/80 hover:bg-white/10 hover:text-white ${FOCUS}`}>
          ✕
        </button>
      </div>

      <div role="group" aria-label="Що показати" className="mb-2 grid grid-cols-2 gap-1">
        {[...DECOR_CATEGORIES, { id: "ground" as const, emoji: "🖼️", name: "Фон" }].map(({ id, emoji, name }) => (
          <button
            key={id}
            type="button"
            onClick={() => setCategory(id)}
            aria-pressed={category === id}
            className={`rounded-md px-1 py-1 font-bold transition ${category === id ? "bg-white/25" : "bg-white/5 hover:bg-white/15"} ${FOCUS}`}
          >
            <span aria-hidden="true">{emoji}</span> {name}
          </button>
        ))}
      </div>

      {category === "ground" ? (
        <ul className="grid grid-cols-4 gap-1.5">
          {GROUNDS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onGround(item.id)}
                aria-pressed={ground === item.id}
                className={`flex w-full flex-col items-center rounded-lg px-0.5 py-1.5 font-bold leading-tight transition ${ground === item.id ? "bg-white/30 ring-2 ring-yellow-300" : "bg-white/10 hover:bg-white/20"} ${FOCUS}`}
              >
                <span aria-hidden="true" className="flex h-7 w-full items-center justify-center rounded text-base" style={{ background: item.background }}>
                  {item.emoji}
                </span>
                <span className="mt-1 w-full break-words text-center text-[10px]">{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="grid grid-cols-4 gap-1.5">
          {DECOR.filter((item) => item.category === category).map((kind) => (
            <li key={kind.id}>
              <button
                type="button"
                onPointerDown={handlePointerDown(kind)}
                // Клавіатура: Enter і пробіл дають клік без pointerdown (detail === 0)
                onClick={(event) => {
                  if (event.detail === 0 && !full) onPlace(kind, null);
                }}
                disabled={full}
                aria-label={`${kind.name}: поставити`}
                className={`flex w-full cursor-grab touch-none select-none flex-col items-center rounded-lg bg-white/10 px-0.5 py-1.5 font-bold leading-tight transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS}`}
              >
                <span aria-hidden="true" className="text-2xl leading-none">
                  {kind.emoji}
                </span>
                <span aria-hidden="true" className="mt-1 w-full break-words text-center text-[10px]">
                  {kind.name}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-2 opacity-70">
        {category === "ground" ? (
          "Фон смуги внизу, де живе тваринка."
        ) : (
          <>
            {full ? `Двір повний: ${MAX_DECOR} з ${MAX_DECOR}. ` : `Розставлено ${count} з ${MAX_DECOR}. `}
            Перетягни на підлогу. Прибрати — хрестик на прикрасі або перетягни її назад сюди.
          </>
        )}
      </p>

      {drag && (
        <span
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[60] leading-none drop-shadow-lg"
          style={{ transform: `translate(${drag.x - drag.kind.size / 2}px, ${drag.y - drag.kind.size / 2}px)`, fontSize: drag.kind.size }}
        >
          {drag.kind.emoji}
        </span>
      )}
    </section>
  );
}
