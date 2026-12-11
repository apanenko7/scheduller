"use client";

import React, { useRef, useState } from "react";
import { PetChange } from "../../../lib/usePet";
import PetDialog, { FOCUS } from "../PetDialog";
import PetSprite from "../PetSprite";
import { isOver, trackDrag } from "../drag";
import { AnimalSpec } from "../types";
import RoomBackdrop from "./RoomBackdrop";
import SearchGame from "./SearchGame";
import {
  FLOORS,
  FLOOR_BY_ID,
  FURNITURE,
  FURNITURE_BY_ID,
  FURNITURE_CATEGORIES,
  FurnitureCategory,
  FurnitureKind,
  MAX_ROOM_ITEMS,
  MAX_SCALE,
  MIN_SCALE,
  ROOMS,
  RoomId,
  SCALE_STEP,
  WALLS,
  WALL_BY_ID,
  clampX,
  clampY,
  defaultSpot,
  nextItemId,
  useHouse,
} from "./house";

/** Крок стрілками: частка розміру кімнати */
const KEY_STEP = 0.02;

interface PetLook {
  animal: AnimalSpec;
  growth: number;
  /** Зріст від BABY_SIZE до 1 */
  size: number;
  sad: boolean;
  still: boolean;
}

interface HouseDialogProps {
  open: boolean;
  /** Будиночок у дворі, з якого зайшли: емодзі й назва для заголовка */
  house: { emoji: string; name: string } | null;
  pet: PetLook;
  lessonNow: boolean;
  onReward: (change: PetChange) => void;
  onClose: () => void;
}

/** Будиночок зсередини: кімнати, які облаштовують речами, і гра в пошук предметів */
export default function HouseDialog({ open, house, pet, lessonNow, onReward, onClose }: HouseDialogProps) {
  return (
    <PetDialog open={open} title={house ? `${house.emoji} ${house.name}` : "🏠 Будиночок"} onClose={onClose} width="w-[min(94vw,920px)]">
      <HouseInterior pet={pet} lessonNow={lessonNow} onReward={onReward} />
    </PetDialog>
  );
}

function HouseInterior({ pet, lessonNow, onReward }: Pick<HouseDialogProps, "pet" | "lessonNow" | "onReward">) {
  const { house, place, updateItem, remove, setSurface } = useHouse();
  const [roomId, setRoomId] = useState<RoomId>("living");
  const [view, setView] = useState<"room" | "search">("room");
  const [category, setCategory] = useState<FurnitureCategory | "walls">("furniture");
  const [selected, setSelected] = useState<number | null>(null);
  const [dragging, setDragging] = useState<{ id: number; x: number; y: number } | null>(null);
  const [ghost, setGhost] = useState<{ kind: FurnitureKind; x: number; y: number } | null>(null);
  const roomRef = useRef<HTMLDivElement>(null);
  const catalogRef = useRef<HTMLDivElement>(null);

  const room = house[roomId];
  const roomInfo = ROOMS.find((entry) => entry.id === roomId) ?? ROOMS[0];
  const wall = WALL_BY_ID[room.wall].background;
  const floor = FLOOR_BY_ID[room.floor].background;
  const full = room.items.length >= MAX_ROOM_ITEMS;
  const chosen = room.items.find((entry) => entry.id === selected) ?? null;

  /** Точка на екрані → положення в кімнаті від 0 до 1 */
  const toRoom = (clientX: number, clientY: number) => {
    const rect = roomRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0.5, y: 0.9 };
    return { x: clampX((clientX - rect.left) / rect.width), y: clampY((clientY - rect.top) / rect.height) };
  };

  const switchRoom = (id: RoomId) => {
    setRoomId(id);
    setSelected(null);
  };

  const add = (kind: FurnitureKind, spot: { x: number; y: number }) => {
    if (full) return;
    const id = nextItemId(room);
    place(roomId, id, kind.id, spot.x, spot.y);
    setSelected(id);
  };

  const handleCatalogDown = (kind: FurnitureKind) => (event: React.PointerEvent) => {
    if (full) return;
    trackDrag(event, {
      onMove: (x, y) => setGhost({ kind, x, y }),
      onEnd: (x, y, moved) => {
        setGhost(null);
        if (!moved) add(kind, defaultSpot(kind.id, room.items.length));
        else if (isOver(roomRef.current, x, y)) add(kind, toRoom(x, y));
      },
      onCancel: () => setGhost(null),
    });
  };

  const handleItemDown = (id: number) => (event: React.PointerEvent) => {
    setSelected(id);
    trackDrag(event, {
      onMove: (x, y) => setDragging({ id, ...toRoom(x, y) }),
      onEnd: (x, y, moved) => {
        setDragging(null);
        if (!moved) return;
        // Назад у каталог — прибрати
        if (isOver(catalogRef.current, x, y)) {
          remove(roomId, id);
          setSelected(null);
        } else updateItem(roomId, id, toRoom(x, y));
      },
      onCancel: () => setDragging(null),
    });
  };

  const handleItemKey = (id: number, x: number, y: number) => (event: React.KeyboardEvent) => {
    const moves: Record<string, [number, number]> = { ArrowLeft: [-KEY_STEP, 0], ArrowRight: [KEY_STEP, 0], ArrowUp: [0, -KEY_STEP], ArrowDown: [0, KEY_STEP] };
    if (event.key in moves) {
      event.preventDefault();
      const [dx, dy] = moves[event.key];
      setSelected(id);
      updateItem(roomId, id, { x: clampX(x + dx), y: clampY(y + dy) });
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      remove(roomId, id);
      setSelected(null);
    }
  };

  const resize = (delta: number) => {
    if (!chosen) return;
    const scale = Math.round(Math.min(MAX_SCALE, Math.max(MIN_SCALE, chosen.scale + delta)) * 10) / 10;
    updateItem(roomId, chosen.id, { scale });
  };

  const tabClass = (active: boolean) => `rounded-lg px-2 py-1 text-xs font-bold transition ${active ? "bg-white/25" : "bg-white/5 hover:bg-white/15"} ${FOCUS}`;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        <div role="group" aria-label="Кімнати" className="flex flex-wrap gap-1.5">
          {ROOMS.map((entry) => (
            <button key={entry.id} type="button" onClick={() => switchRoom(entry.id)} aria-pressed={roomId === entry.id} className={tabClass(roomId === entry.id)}>
              <span aria-hidden="true">{entry.emoji}</span> {entry.name}
            </button>
          ))}
        </div>
        {view === "room" ? (
          <button
            type="button"
            onClick={() => setView("search")}
            disabled={lessonNow}
            title={lessonNow ? "Зараз урок: ігри на перерві" : undefined}
            className={`ml-auto rounded-lg bg-amber-500 px-3 py-1 text-xs font-black text-amber-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`}
          >
            🔍 Пошук предметів
          </button>
        ) : (
          <button type="button" onClick={() => setView("room")} className={`ml-auto rounded-lg bg-white/10 px-3 py-1 text-xs font-bold hover:bg-white/20 ${FOCUS}`}>
            🛋️ Облаштовувати
          </button>
        )}
      </div>

      {view === "search" ? (
        lessonNow ? (
          <p className="rounded-xl bg-white/10 p-4 text-sm">Зараз урок: пошук предметів почекає до перерви.</p>
        ) : (
          <SearchGame key={roomId} wall={wall} floor={floor} petEmoji={pet.animal.emoji} petName={pet.animal.name} onReward={onReward} />
        )
      ) : (
        <>
          <div
            ref={roomRef}
            onPointerDown={(event) => {
              if (event.target === event.currentTarget) setSelected(null);
            }}
            className="relative aspect-[2/1] w-full touch-none overflow-hidden rounded-xl [container-type:inline-size]"
          >
            <RoomBackdrop wall={wall} floor={floor} />

            {room.items.map((entry) => {
              const kind = FURNITURE_BY_ID[entry.kind];
              const pos = dragging?.id === entry.id ? dragging : entry;
              const active = selected === entry.id;
              return (
                <div
                  key={entry.id}
                  className="absolute"
                  style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%`, zIndex: Math.round(pos.y * 100) + (active ? 200 : 0), transform: "translate(-50%, -100%)" }}
                >
                  <button
                    type="button"
                    onPointerDown={handleItemDown(entry.id)}
                    onClick={() => setSelected(entry.id)}
                    onKeyDown={handleItemKey(entry.id, entry.x, entry.y)}
                    aria-label={`${kind.name}: стрілки посувають, Delete прибирає`}
                    aria-pressed={active}
                    className={`block cursor-grab touch-none select-none rounded-lg leading-none ${active ? "outline-dashed outline-2 outline-white/80" : ""} ${FOCUS}`}
                    style={{ fontSize: `${kind.size * entry.scale}cqw` }}
                  >
                    <span aria-hidden="true" className="block" style={entry.flip ? { transform: "scaleX(-1)" } : undefined}>
                      {kind.emoji}
                    </span>
                  </button>
                  {active && (
                    <button
                      type="button"
                      onClick={() => {
                        remove(roomId, entry.id);
                        setSelected(null);
                      }}
                      aria-label={`Прибрати: ${kind.name}`}
                      title="Прибрати"
                      className={`absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-xs font-black leading-none text-white shadow-md ring-2 ring-white hover:bg-red-700 ${FOCUS}`}
                    >
                      ✕
                    </button>
                  )}
                </div>
              );
            })}

            {/* Тваринка вдома: стоїть біля правої стіни, на підлозі */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute [&_svg]:h-auto [&_svg]:w-full"
              style={{ left: "84%", top: "97%", zIndex: 97, width: `${17 * pet.size}cqw`, transform: "translate(-50%, -94%)" }}
            >
              <PetSprite animal={pet.animal} stepping={false} sad={pet.sad} still={pet.still} growth={pet.growth} />
            </div>
          </div>

          <div className="mt-2 flex min-h-9 flex-wrap items-center gap-1.5 text-xs">
            {chosen ? (
              <>
                <span className="mr-1 font-bold">
                  <span aria-hidden="true">{FURNITURE_BY_ID[chosen.kind].emoji}</span> {FURNITURE_BY_ID[chosen.kind].name}
                </span>
                <button type="button" onClick={() => updateItem(roomId, chosen.id, { flip: !chosen.flip })} className={`rounded-lg bg-white/10 px-2 py-1 font-bold hover:bg-white/20 ${FOCUS}`}>
                  ↔ Віддзеркалити
                </button>
                <button
                  type="button"
                  onClick={() => resize(-SCALE_STEP)}
                  disabled={chosen.scale <= MIN_SCALE}
                  className={`rounded-lg bg-white/10 px-2 py-1 font-bold hover:bg-white/20 disabled:opacity-40 ${FOCUS}`}
                >
                  − Менше
                </button>
                <button
                  type="button"
                  onClick={() => resize(SCALE_STEP)}
                  disabled={chosen.scale >= MAX_SCALE}
                  className={`rounded-lg bg-white/10 px-2 py-1 font-bold hover:bg-white/20 disabled:opacity-40 ${FOCUS}`}
                >
                  + Більше
                </button>
                <button
                  type="button"
                  onClick={() => {
                    remove(roomId, chosen.id);
                    setSelected(null);
                  }}
                  className={`rounded-lg bg-red-600 px-2 py-1 font-bold hover:bg-red-700 ${FOCUS}`}
                >
                  🗑 Прибрати
                </button>
              </>
            ) : (
              <p className="opacity-70">
                {roomInfo.name}: {room.items.length} з {MAX_ROOM_ITEMS} речей. Перетягни річ з каталогу в кімнату або натисни на неї. Натисни на річ у кімнаті, щоб її змінити.
              </p>
            )}
          </div>

          <div ref={catalogRef} className="mt-2 rounded-xl bg-white/5 p-2">
            <div role="group" aria-label="Каталог" className="mb-2 flex flex-wrap gap-1">
              {[...FURNITURE_CATEGORIES, { id: "walls" as const, emoji: "🎨", name: "Стіни й підлога" }].map(({ id, emoji, name }) => (
                <button key={id} type="button" onClick={() => setCategory(id)} aria-pressed={category === id} className={tabClass(category === id)}>
                  <span aria-hidden="true">{emoji}</span> {name}
                </button>
              ))}
            </div>

            {category === "walls" ? (
              <div className="space-y-2 text-xs">
                {[
                  { label: "Шпалери", items: WALLS, current: room.wall, key: "wall" as const },
                  { label: "Підлога", items: FLOORS, current: room.floor, key: "floor" as const },
                ].map(({ label, items, current, key }) => (
                  <div key={key} role="group" aria-label={label}>
                    <p className="mb-1 font-bold">{label}</p>
                    <ul className="flex flex-wrap gap-1.5">
                      {items.map((surface) => (
                        <li key={surface.id}>
                          <button
                            type="button"
                            onClick={() => setSurface(roomId, { [key]: surface.id })}
                            aria-pressed={current === surface.id}
                            className={`flex w-20 flex-col items-center rounded-lg p-1 font-bold transition ${current === surface.id ? "bg-white/30 ring-2 ring-yellow-300" : "bg-white/10 hover:bg-white/20"} ${FOCUS}`}
                          >
                            <span aria-hidden="true" className="block h-7 w-full rounded" style={{ background: surface.background }} />
                            <span className="mt-1 text-[10px]">{surface.name}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-1.5">
                {FURNITURE.filter((kind) => kind.category === category).map((kind) => (
                  <li key={kind.id}>
                    <button
                      type="button"
                      onPointerDown={handleCatalogDown(kind)}
                      // Клавіатура: Enter і пробіл дають клік без pointerdown (detail === 0)
                      onClick={(event) => {
                        if (event.detail === 0) add(kind, defaultSpot(kind.id, room.items.length));
                      }}
                      disabled={full}
                      aria-label={`${kind.name}: поставити в кімнату`}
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
            {full && category !== "walls" && <p className="mt-2 text-xs opacity-70">Кімната повна: прибери щось, щоб поставити нове.</p>}
          </div>
        </>
      )}

      {ghost && (
        <span
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[60] text-5xl leading-none drop-shadow-lg"
          style={{ transform: `translate(${ghost.x}px, ${ghost.y}px) translate(-50%, -50%)` }}
        >
          {ghost.kind.emoji}
        </span>
      )}
    </div>
  );
}
