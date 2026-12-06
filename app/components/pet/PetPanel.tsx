"use client";

import React from "react";
import { PET_STATS, PetState, petAgeDays, petGrowth, petStage } from "../../lib/usePet";
import { ILLNESSES } from "./care";
import { AnimalSpec } from "./types";

export type PetAction = "feed" | "play" | "bath" | "sleep" | "clean" | "study" | "heal" | "decor" | "hatch" | "choose";

interface PetPanelProps {
  pet: PetState;
  animal: AnimalSpec;
  /** Яйце саме тріскає */
  hatching: boolean;
  open: boolean;
  onToggle: () => void;
  onAction: (action: PetAction) => void;
  /** Тваринка зайнята (в руці, падає, сидить на уроці): догляд почекає */
  busy: boolean;
  lessonNow: boolean;
  poops: number;
}

const barTone = (value: number) => (value >= 60 ? "bg-green-500" : value >= 30 ? "bg-amber-400" : "bg-red-500");

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300";

export default function PetPanel({ pet, animal, hatching, open, onToggle, onAction, busy, lessonNow, poops }: PetPanelProps) {
  const egg = pet.bornAt === null;

  // Поки яйце, доглядати ще нема за ким: лише підказка й кнопка, щоб розбити його з клавіатури
  if (egg) {
    return (
      <section aria-label={`Яйце: ${animal.name}`} className="w-72 rounded-xl bg-black/75 p-3 text-[11px] text-white shadow-lg">
        <h2 className="text-xs font-black">
          🥚 Яйце · {animal.emoji} {animal.name}
        </h2>
        <p className="mt-1 opacity-80">Натисни на яйце, і з нього вилупиться малюк. За тиждень він виросте.</p>
        <button
          type="button"
          onClick={() => onAction("hatch")}
          disabled={hatching}
          className={`mt-2 w-full rounded-lg bg-amber-500 px-2 py-1.5 text-xs font-black text-amber-950 transition hover:bg-amber-400 disabled:opacity-60 ${FOCUS}`}
        >
          {hatching ? "Тріщить..." : "🐣 Розбити яйце"}
        </button>
        <button
          type="button"
          onClick={() => onAction("choose")}
          disabled={hatching}
          className={`mt-1.5 w-full rounded-lg bg-white/10 px-2 py-1.5 text-xs font-bold transition hover:bg-white/20 disabled:opacity-60 ${FOCUS}`}
        >
          🔄 Інша тваринка
        </button>
      </section>
    );
  }

  const growth = petGrowth(pet);
  const grown = Math.round(growth * 100);
  const days = petAgeDays(pet);

  if (!open) {
    const lowest = Math.min(...PET_STATS.map(({ key }) => pet[key]));
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={false}
        aria-controls="pet-panel"
        className={`flex items-center gap-2 rounded-xl bg-black/70 px-3 py-2 text-xs font-bold text-white shadow-lg hover:bg-black/80 ${FOCUS}`}
      >
        <span aria-hidden="true">{animal.emoji}</span> {animal.name}
        {pet.sick ? (
          <span aria-label={`Хворіє: ${ILLNESSES[pet.sick].name}`}>{ILLNESSES[pet.sick].emoji}</span>
        ) : (
          lowest < 30 && <span aria-label="Тваринці чогось бракує" className="size-2 rounded-full bg-red-500" />
        )}
      </button>
    );
  }

  const actions: { action: PetAction; emoji: string; label: string; disabled: boolean; hint?: string }[] = [
    { action: "feed", emoji: "🍊", label: "Годувати", disabled: busy },
    { action: "play", emoji: "🎮", label: "Гратися", disabled: busy || lessonNow, hint: lessonNow ? "Зараз урок: ігри на перерві" : undefined },
    { action: "bath", emoji: "🛁", label: "Купати", disabled: busy },
    { action: "sleep", emoji: "💤", label: "Спати", disabled: busy },
    { action: "clean", emoji: "🧹", label: "Прибрати", disabled: poops === 0, hint: poops === 0 ? "Прибирати нічого" : undefined },
    { action: "study", emoji: "📚", label: "На урок", disabled: !lessonNow || busy, hint: !lessonNow ? "Зараз уроку немає" : undefined },
    { action: "heal", emoji: "🩺", label: "Лікувати", disabled: !pet.sick, hint: !pet.sick ? "Тваринка здорова" : undefined },
    { action: "decor", emoji: "🏡", label: "Двір", disabled: false },
  ];

  return (
    <section id="pet-panel" aria-label={`Тамагочі: ${animal.name}`} className="w-72 rounded-xl bg-black/75 p-3 text-[11px] text-white shadow-lg">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-black">
          <span aria-hidden="true">{animal.emoji}</span> {animal.name}
        </h2>
        <button
          type="button"
          onClick={() => onAction("choose")}
          disabled={busy}
          aria-label="Інша тваринка"
          title="Інша тваринка"
          className={`ml-auto mr-1 rounded-md px-1.5 py-0.5 hover:bg-white/10 disabled:opacity-40 ${FOCUS}`}
        >
          <span aria-hidden="true">🔄</span>
        </button>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={true}
          aria-controls="pet-panel"
          aria-label="Згорнути панель тваринки"
          className={`rounded-md px-1.5 py-0.5 text-white/80 hover:bg-white/10 hover:text-white ${FOCUS}`}
        >
          ▾
        </button>
      </div>

      <div className="mb-2">
        <p className="font-bold">
          {growth >= 1 ? "🌟" : "🐣"} {petStage(growth)} · {days === 0 ? "перший день" : `${days} дн. з 7`}
        </p>
        {growth < 1 && (
          <div
            role="meter"
            aria-label="Ріст"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={grown}
            aria-valuetext={`Виросло на ${grown}%`}
            className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/15"
          >
            <div className="h-full rounded-full bg-sky-400 transition-[width] duration-700" style={{ width: `${grown}%` }} />
          </div>
        )}
      </div>

      <ul className="space-y-1.5">
        {PET_STATS.map(({ key, label, emoji }) => {
          const value = Math.round(pet[key]);
          return (
            <li key={key} className="flex items-center gap-2">
              <span aria-hidden="true" className="w-4 text-center">
                {emoji}
              </span>
              <span className="w-14 font-bold">{label}</span>
              <div
                role="meter"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={value}
                aria-valuetext={`${value} зі 100`}
                className="h-2 flex-1 overflow-hidden rounded-full bg-white/15"
              >
                <div className={`h-full rounded-full transition-[width] duration-700 ${barTone(value)}`} style={{ width: `${value}%` }} />
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-2 font-bold">
        <span aria-hidden="true">📚</span> Знання: {pet.knowledge}
      </p>

      {pet.sick && (
        <p className="mt-1.5 rounded-lg bg-red-600/80 px-2 py-1 font-bold">
          <span aria-hidden="true">{ILLNESSES[pet.sick].emoji}</span> Хворіє: {ILLNESSES[pet.sick].name.toLowerCase()}. Натисни «Лікувати»
        </p>
      )}

      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {actions.map(({ action, emoji, label, disabled, hint }) => (
          <button
            key={action}
            type="button"
            onClick={() => onAction(action)}
            disabled={disabled}
            aria-label={label}
            title={hint ?? label}
            className={`flex min-w-0 flex-col items-center rounded-lg px-0.5 py-1.5 font-bold leading-tight transition ${
              action === "heal" && !disabled ? "bg-red-600 hover:bg-red-500" : "bg-white/10 hover:bg-white/20"
            } disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS}`}
          >
            <span aria-hidden="true" className="text-base leading-none">
              {emoji}
            </span>
            <span aria-hidden="true" className="mt-0.5 w-full break-words text-center text-[10px]">
              {label}
            </span>
          </button>
        ))}
      </div>

      {lessonNow && <p className="mt-2 opacity-70">Зараз урок: показники не падають</p>}
    </section>
  );
}
