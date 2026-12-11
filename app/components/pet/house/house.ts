"use client";

import { useCallback, useEffect, useState } from "react";

export type RoomId = "living" | "bedroom" | "kitchen" | "bath" | "play";
export type FurnitureCategory = "furniture" | "kitchen" | "decor" | "plants" | "toys";

export interface FurnitureKind {
  id: string;
  emoji: string;
  name: string;
  category: FurnitureCategory;
  /** Розмір емодзі у відсотках ширини кімнати (cqw): кімната однаково виглядає на будь-якому екрані */
  size: number;
}

const kind =
  (category: FurnitureCategory) =>
  (id: string, emoji: string, name: string, size: number): FurnitureKind => ({ id, emoji, name, category, size });
const furniture = kind("furniture");
const kitchen = kind("kitchen");
const decor = kind("decor");
const plant = kind("plants");
const toy = kind("toys");

export const FURNITURE_CATEGORIES: { id: FurnitureCategory; emoji: string; name: string }[] = [
  { id: "furniture", emoji: "🛋️", name: "Меблі" },
  { id: "kitchen", emoji: "🍳", name: "Кухня й техніка" },
  { id: "decor", emoji: "🖼️", name: "Декор" },
  { id: "plants", emoji: "🪴", name: "Рослини" },
  { id: "toys", emoji: "🧸", name: "Іграшки" },
];

export const FURNITURE: FurnitureKind[] = [
  furniture("sofa", "🛋️", "Диван", 15),
  furniture("bed", "🛏️", "Ліжко", 16),
  furniture("chair", "🪑", "Стілець", 8),
  furniture("door", "🚪", "Двері", 13),
  furniture("window", "🪟", "Вікно", 11),
  furniture("mirror", "🪞", "Дзеркало", 9),
  furniture("bathtub", "🛁", "Ванна", 14),
  furniture("shower", "🚿", "Душ", 8),
  furniture("toilet", "🚽", "Унітаз", 8),
  furniture("cabinet", "🗄️", "Шафка", 9),
  furniture("ladder", "🪜", "Драбина", 11),
  furniture("basket", "🧺", "Кошик", 6),
  kitchen("tv", "📺", "Телевізор", 10),
  kitchen("computer", "🖥️", "Комп'ютер", 8),
  kitchen("laptop", "💻", "Ноутбук", 6),
  kitchen("radio", "📻", "Радіо", 6),
  kitchen("phone", "☎️", "Телефон", 5),
  kitchen("clock", "🕰️", "Годинник", 6),
  kitchen("bulb", "💡", "Лампочка", 5),
  kitchen("pan", "🍳", "Сковорідка", 6),
  kitchen("teapot", "🫖", "Чайник", 6),
  kitchen("cup", "☕", "Чашка", 4),
  kitchen("plate", "🍽️", "Тарілка", 6),
  kitchen("cake", "🎂", "Торт", 7),
  decor("picture", "🖼️", "Картина", 9),
  decor("map", "🗺️", "Мапа", 9),
  decor("globe", "🌍", "Глобус", 6),
  decor("books", "📚", "Книжки", 6),
  decor("candle", "🕯️", "Свічка", 5),
  decor("vase", "🏺", "Ваза", 6),
  decor("disco", "🪩", "Диско-куля", 7),
  decor("star", "⭐", "Зірка", 5),
  decor("rainbow", "🌈", "Веселка", 10),
  decor("palette", "🎨", "Палітра", 6),
  decor("yarn", "🧶", "Клубок", 5),
  decor("bell", "🎐", "Дзвіночок", 5),
  plant("pot", "🪴", "Вазон", 9),
  plant("cactus", "🌵", "Кактус", 7),
  plant("sunflower", "🌻", "Соняшник", 8),
  plant("tulip", "🌷", "Тюльпан", 6),
  plant("rose", "🌹", "Троянда", 6),
  plant("bouquet", "💐", "Букет", 7),
  plant("blossom", "🌸", "Квітка", 5),
  plant("clover", "🍀", "Конюшина", 5),
  toy("teddy", "🧸", "Ведмедик", 7),
  toy("ball", "⚽", "М'яч", 6),
  toy("basketball", "🏀", "Баскетбольний м'яч", 6),
  toy("balloon", "🎈", "Кулька", 7),
  toy("kite", "🪁", "Повітряний змій", 8),
  toy("yoyo", "🪀", "Йо-йо", 5),
  toy("dice", "🎲", "Кубик", 5),
  toy("puzzle", "🧩", "Пазл", 5),
  toy("train", "🚂", "Потяг", 8),
  toy("guitar", "🎸", "Гітара", 9),
  toy("drum", "🥁", "Барабан", 7),
  toy("piano", "🎹", "Піаніно", 10),
  toy("gamepad", "🎮", "Джойстик", 5),
  toy("skateboard", "🛹", "Скейт", 7),
];

export const FURNITURE_BY_ID = Object.fromEntries(FURNITURE.map((item) => [item.id, item])) as Record<string, FurnitureKind>;

export interface Surface {
  id: string;
  name: string;
  background: string;
}

/** Шпалери: колір і візерунок градієнтами, без картинок */
export const WALLS: Surface[] = [
  { id: "cream", name: "Кремові", background: "#f6e3c3" },
  { id: "sky", name: "Блакитні", background: "#c9dcf7" },
  { id: "pink", name: "Рожеві", background: "#f8cfdf" },
  { id: "mint", name: "М'ятні", background: "#c6ece0" },
  { id: "lemon", name: "Лимонні", background: "#fbf0b5" },
  { id: "stripes", name: "У смужку", background: "repeating-linear-gradient(90deg, #f7e6d0 0 22px, #efd2b0 22px 44px)" },
  { id: "dots", name: "У горошок", background: "radial-gradient(circle, #ffffff 0 4px, transparent 5px) 0 0 / 28px 28px, #b9d8f2" },
  { id: "night", name: "Зоряні", background: "radial-gradient(circle, #fff6 0 1.5px, transparent 2px) 0 0 / 34px 34px, radial-gradient(circle, #fff4 0 1px, transparent 1.5px) 17px 11px / 34px 34px, #2c3566" },
];

export const FLOORS: Surface[] = [
  { id: "wood", name: "Дерево", background: "repeating-linear-gradient(90deg, #b9814f 0 60px, #a8723f 60px 62px, #c08a57 62px 122px, #a8723f 122px 124px)" },
  { id: "tiles", name: "Плитка", background: "repeating-conic-gradient(#f1f1f1 0 25%, #c9d3dc 0 50%) 0 0 / 40px 40px" },
  { id: "carpet", name: "Килим", background: "radial-gradient(circle, #ffffff22 0 2px, transparent 3px) 0 0 / 14px 14px, #b5475e" },
  { id: "grass", name: "Травичка", background: "repeating-linear-gradient(100deg, #6fb24a 0 6px, #64a541 6px 12px)" },
  { id: "marble", name: "Мармур", background: "linear-gradient(120deg, #ffffff00 40%, #ffffff80 45%, #ffffff00 50%) 0 0 / 160px 100%, #dcdde3" },
];

export const WALL_BY_ID = Object.fromEntries(WALLS.map((item) => [item.id, item])) as Record<string, Surface>;
export const FLOOR_BY_ID = Object.fromEntries(FLOORS.map((item) => [item.id, item])) as Record<string, Surface>;

/** Яку частку висоти кімнати займає стіна: решта — підлога */
export const WALL_SHARE = 0.62;

export interface PlacedFurniture {
  id: number;
  kind: string;
  /** Центр по горизонталі, від 0 до 1 */
  x: number;
  /** Нижній край, від 0 (стеля) до 1 (підлога біля глядача): що нижче, те ближче й попереду */
  y: number;
  /** Збільшення: від MIN_SCALE до MAX_SCALE */
  scale: number;
  flip: boolean;
}

export interface Room {
  wall: string;
  floor: string;
  items: PlacedFurniture[];
}

export const MAX_ROOM_ITEMS = 24;
export const MIN_SCALE = 0.6;
export const MAX_SCALE = 1.8;
export const SCALE_STEP = 0.2;

/** Ці речі без перетягування стають на стіну, решта — на підлогу */
const WALL_ITEMS = new Set(["window", "mirror", "picture", "map", "clock", "bell", "disco", "rainbow", "star", "kite", "bulb"]);

/** Куди поставити річ, яку не перетягнули, а просто натиснули: по черзі вздовж кімнати */
export const defaultSpot = (kindId: string, count: number) => ({ x: 0.15 + ((count * 0.23) % 0.7), y: WALL_ITEMS.has(kindId) ? 0.42 : 0.9 });

/** Межі, щоб річ не виїхала за кімнату */
export const clampX = (x: number) => Math.min(0.97, Math.max(0.03, x));
export const clampY = (y: number) => Math.min(0.99, Math.max(0.12, y));

const item = (id: number, kindId: string, x: number, y: number, scale = 1): PlacedFurniture => ({ id, kind: kindId, x, y, scale, flip: false });

export const ROOMS: { id: RoomId; emoji: string; name: string; initial: Room }[] = [
  {
    id: "living",
    emoji: "🛋️",
    name: "Вітальня",
    initial: { wall: "cream", floor: "wood", items: [item(1, "window", 0.3, 0.42), item(2, "sofa", 0.3, 0.86), item(3, "tv", 0.7, 0.8), item(4, "pot", 0.92, 0.9)] },
  },
  {
    id: "bedroom",
    emoji: "🛏️",
    name: "Спальня",
    initial: { wall: "sky", floor: "carpet", items: [item(1, "picture", 0.5, 0.38), item(2, "bed", 0.45, 0.9), item(3, "teddy", 0.78, 0.9)] },
  },
  {
    id: "kitchen",
    emoji: "🍳",
    name: "Кухня",
    initial: { wall: "lemon", floor: "tiles", items: [item(1, "clock", 0.5, 0.3), item(2, "cabinet", 0.25, 0.8), item(3, "teapot", 0.25, 0.6), item(4, "cake", 0.65, 0.88)] },
  },
  {
    id: "bath",
    emoji: "🛁",
    name: "Ванна",
    initial: { wall: "mint", floor: "tiles", items: [item(1, "mirror", 0.6, 0.45), item(2, "bathtub", 0.35, 0.9), item(3, "toilet", 0.8, 0.86)] },
  },
  {
    id: "play",
    emoji: "🧸",
    name: "Ігрова",
    initial: { wall: "dots", floor: "grass", items: [item(1, "kite", 0.25, 0.4), item(2, "train", 0.35, 0.9), item(3, "ball", 0.65, 0.92), item(4, "piano", 0.82, 0.82)] },
  },
];

export type House = Record<RoomId, Room>;

export const nextItemId = (room: Room) => room.items.reduce((max, entry) => Math.max(max, entry.id), 0) + 1;

const HOUSE_KEY = "petHouse";

const initialHouse = () => Object.fromEntries(ROOMS.map((room) => [room.id, room.initial])) as House;

const loadRoom = (saved: unknown, fallback: Room): Room => {
  if (!saved || typeof saved !== "object") return fallback;
  const room = saved as Partial<Room>;
  const items = Array.isArray(room.items) ? room.items : [];
  return {
    wall: typeof room.wall === "string" && room.wall in WALL_BY_ID ? room.wall : fallback.wall,
    floor: typeof room.floor === "string" && room.floor in FLOOR_BY_ID ? room.floor : fallback.floor,
    items: items
      .filter((entry): entry is PlacedFurniture => typeof entry?.id === "number" && typeof entry?.x === "number" && typeof entry?.y === "number" && entry.kind in FURNITURE_BY_ID)
      .slice(0, MAX_ROOM_ITEMS)
      .map((entry) => ({
        id: entry.id,
        kind: entry.kind,
        x: clampX(entry.x),
        y: clampY(entry.y),
        scale: typeof entry.scale === "number" ? Math.min(MAX_SCALE, Math.max(MIN_SCALE, entry.scale)) : 1,
        flip: entry.flip === true,
      })),
  };
};

const loadHouse = (): House => {
  const fallback = initialHouse();
  try {
    const saved = JSON.parse(localStorage.getItem(HOUSE_KEY) ?? "null") as Partial<Record<RoomId, unknown>> | null;
    if (!saved || typeof saved !== "object") return fallback;
    return Object.fromEntries(ROOMS.map((room) => [room.id, loadRoom(saved[room.id], fallback[room.id])])) as House;
  } catch {
    return fallback;
  }
};

/**
 * Інтер'єр будиночка. Один дім на всіх тваринок і на всі будиночки у дворі.
 * Хук живе у вікні, яке малюється лише відкритим, тож localStorage читаємо одразу
 */
export function useHouse() {
  const [house, setHouse] = useState<House>(loadHouse);

  useEffect(() => {
    localStorage.setItem(HOUSE_KEY, JSON.stringify(house));
  }, [house]);

  const updateRoom = useCallback((roomId: RoomId, update: (room: Room) => Room) => setHouse((current) => ({ ...current, [roomId]: update(current[roomId]) })), []);

  /** id нової речі рахує той, хто ставить (nextItemId), щоб одразу її вибрати */
  const place = useCallback(
    (roomId: RoomId, id: number, kindId: string, x: number, y: number) =>
      updateRoom(roomId, (room) => (room.items.length >= MAX_ROOM_ITEMS ? room : { ...room, items: [...room.items, item(id, kindId, clampX(x), clampY(y))] })),
    [updateRoom],
  );

  const updateItem = useCallback(
    (roomId: RoomId, id: number, change: Partial<PlacedFurniture>) =>
      updateRoom(roomId, (room) => ({ ...room, items: room.items.map((entry) => (entry.id === id ? { ...entry, ...change } : entry)) })),
    [updateRoom],
  );

  const remove = useCallback((roomId: RoomId, id: number) => updateRoom(roomId, (room) => ({ ...room, items: room.items.filter((entry) => entry.id !== id) })), [updateRoom]);

  const setSurface = useCallback((roomId: RoomId, change: Partial<Pick<Room, "wall" | "floor">>) => updateRoom(roomId, (room) => ({ ...room, ...change })), [updateRoom]);

  return { house, place, updateItem, remove, setSurface };
}
