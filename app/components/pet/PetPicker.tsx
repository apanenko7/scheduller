"use client";

import React from "react";
import { PetState, petGrowth, petStage } from "../../lib/usePet";
import PetDialog, { FOCUS } from "./PetDialog";
import PetSprite, { PetEgg } from "./PetSprite";
import { ANIMALS } from "./animals";
import { AnimalId } from "./types";

interface PetPickerProps {
  open: boolean;
  active: AnimalId;
  pets: Partial<Record<AnimalId, PetState>>;
  onChoose: (id: AnimalId) => void;
  onClose: () => void;
}

/** Що показати під іменем: ще не брали, яйце, або вік і знання */
const status = (pet: PetState | undefined) => {
  if (!pet) return "нове яйце";
  if (pet.bornAt === null) return "🥚 чекає в яйці";
  const stage = petStage(petGrowth(pet));
  return pet.knowledge ? `${stage} · 📚 ${pet.knowledge}` : stage;
};

/** Вікно вибору тваринки */
export default function PetPicker({ open, active, pets, onChoose, onClose }: PetPickerProps) {
  return (
    <PetDialog open={open} title="Вибери тваринку" onClose={onClose}>
      <p className="mb-4 text-xs opacity-70">У кожної тваринки свій ріст і показники. Поки її не видно, вона відпочиває і нічого не втрачає.</p>

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {ANIMALS.map((animal) => {
          const pet = pets[animal.id];
          const isActive = animal.id === active;
          const hatched = pet && pet.bornAt !== null;
          return (
            <li key={animal.id}>
              <button
                type="button"
                onClick={() => onChoose(animal.id)}
                aria-current={isActive ? "true" : undefined}
                className={`flex w-full flex-col items-center rounded-xl border-2 px-2 pb-2 pt-3 transition hover:bg-white/10 ${
                  isActive ? "border-yellow-300 bg-white/10" : "border-white/10"
                } ${FOCUS}`}
              >
                <span aria-hidden="true" className="flex h-[76px] w-full items-end justify-center overflow-visible">
                  {hatched ? (
                    <span className="origin-bottom scale-[0.85]">
                      <PetSprite animal={animal} stepping={false} still growth={Math.max(0.6, petGrowth(pet))} />
                    </span>
                  ) : (
                    <span className="flex items-end gap-1">
                      <span className="origin-bottom scale-[0.6]">
                        <PetSprite animal={animal} stepping={false} still />
                      </span>
                      <PetEgg spots={animal.eggSpots ?? animal.palette.dark} />
                    </span>
                  )}
                </span>
                <span className="mt-1 text-sm font-black">
                  {animal.emoji} {animal.name}
                </span>
                <span className="text-[11px] opacity-70">{isActive ? "зараз з тобою" : status(pet)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </PetDialog>
  );
}
