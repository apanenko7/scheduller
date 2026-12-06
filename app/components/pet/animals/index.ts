import { AnimalId, AnimalSpec } from "../types";
import { bunny } from "./bunny";
import { capybara } from "./capybara";
import { dino } from "./dino";
import { fluffy } from "./fluffy";
import { guineaPig } from "./guineaPig";
import { kitten } from "./kitten";
import { panda } from "./panda";
import { penguin } from "./penguin";
import { puppy } from "./puppy";
import { raccoon } from "./raccoon";
import { seal } from "./seal";
import { unicorn } from "./unicorn";

/** Порядок — як у вікні вибору. Капібара перша, вона за замовчуванням */
export const ANIMALS: AnimalSpec[] = [capybara, kitten, puppy, panda, fluffy, bunny, raccoon, seal, guineaPig, unicorn, dino, penguin];

export const DEFAULT_ANIMAL: AnimalId = "capybara";

export const ANIMAL_BY_ID = Object.fromEntries(ANIMALS.map((animal) => [animal.id, animal])) as Record<AnimalId, AnimalSpec>;

export const isAnimalId = (value: unknown): value is AnimalId => typeof value === "string" && value in ANIMAL_BY_ID;
