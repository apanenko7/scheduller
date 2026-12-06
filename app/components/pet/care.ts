import { AnimalId } from "./types";

/** Їжа з вікна годування: скільки ситості й настрою дає */
export interface Food {
  emoji: string;
  name: string;
  satiety: number;
  joy: number;
}

const food = (emoji: string, name: string, satiety: number, joy: number): Food => ({ emoji, name, satiety, joy });

/** Кожна тваринка їсть своє: те, що любить у природі, і трохи смаколиків */
export const FOODS: Record<AnimalId, Food[]> = {
  capybara: [food("🍊", "Мандарин", 30, 4), food("🍉", "Кавун", 25, 6), food("🥕", "Морква", 20, 3), food("🌿", "Трава", 15, 2)],
  kitten: [food("🐟", "Рибка", 30, 5), food("🍗", "Курочка", 30, 3), food("🧀", "Сир", 20, 5), food("🥛", "Молоко", 15, 6)],
  puppy: [food("🥩", "М'ясо", 30, 4), food("🌭", "Сосиска", 25, 5), food("🦴", "Кісточка", 15, 9), food("🥕", "Морква", 15, 2)],
  panda: [food("🎋", "Бамбук", 30, 4), food("🍎", "Яблуко", 20, 4), food("🍠", "Батат", 25, 3), food("🍯", "Мед", 10, 9)],
  fluffy: [food("🫐", "Ягоди", 25, 5), food("🍓", "Полуниця", 20, 6), food("🍪", "Печиво", 15, 8), food("🧁", "Кекс", 15, 9)],
  bunny: [food("🥕", "Морква", 30, 5), food("🥬", "Капуста", 25, 3), food("🍎", "Яблуко", 20, 4), food("🌿", "Травичка", 15, 2)],
  raccoon: [food("🐟", "Рибка", 30, 4), food("🍇", "Виноград", 20, 6), food("🥜", "Горіхи", 20, 4), food("🍎", "Яблуко", 20, 4)],
  seal: [food("🐟", "Рибка", 30, 5), food("🦑", "Кальмар", 25, 4), food("🦀", "Краб", 25, 4), food("🦐", "Креветка", 20, 6)],
  guineaPig: [food("🥕", "Морква", 25, 4), food("🌾", "Сіно", 25, 2), food("🥒", "Огірок", 20, 3), food("🫑", "Перчик", 20, 4)],
  unicorn: [food("🍎", "Яблуко", 25, 4), food("🥕", "Морква", 25, 3), food("🧁", "Кекс", 15, 8), food("🍭", "Льодяник", 10, 10)],
  dino: [food("🌿", "Листя", 25, 2), food("🍉", "Кавун", 25, 6), food("🥦", "Броколі", 20, 3), food("🍍", "Ананас", 20, 5)],
  penguin: [food("🐟", "Рибка", 30, 5), food("🦑", "Кальмар", 25, 4), food("🦐", "Криль", 20, 5), food("🧊", "Крижинка", 0, 9)],
};

export type IllnessId = "cold" | "tummy" | "scratch" | "fever" | "tooth";
export type MedicineId = "tea" | "chamomile" | "plaster" | "syrup" | "dentist" | "candy";

export interface Illness {
  name: string;
  emoji: string;
  /** Що видно збоку: за цим дитина вгадує, що допоможе */
  symptom: string;
  cure: MedicineId;
}

export const ILLNESSES: Record<IllnessId, Illness> = {
  cold: { name: "Застуда", emoji: "🤧", symptom: "чхає і шмигає носом", cure: "tea" },
  tummy: { name: "Болить животик", emoji: "🤢", symptom: "не хоче їсти, бо болить животик", cure: "chamomile" },
  scratch: { name: "Подряпина", emoji: "🤕", symptom: "подряпина на лапці, кульгає", cure: "plaster" },
  fever: { name: "Температура", emoji: "🤒", symptom: "висока температура, весь час хоче спати", cure: "syrup" },
  tooth: { name: "Болить зуб", emoji: "😖", symptom: "не може гризти, бо болить зуб", cure: "dentist" },
};

export const ILLNESS_IDS = Object.keys(ILLNESSES) as IllnessId[];

export const isIllnessId = (value: unknown): value is IllnessId => typeof value === "string" && value in ILLNESSES;

export const MEDICINES: { id: MedicineId; emoji: string; name: string }[] = [
  { id: "tea", emoji: "🍵", name: "Теплий чай з медом" },
  { id: "chamomile", emoji: "🌼", name: "Ромашковий чай" },
  { id: "plaster", emoji: "🩹", name: "Пластир" },
  { id: "syrup", emoji: "💊", name: "Сироп від температури" },
  { id: "dentist", emoji: "🦷", name: "До зубного лікаря" },
  { id: "candy", emoji: "🍬", name: "Цукерка" },
];
