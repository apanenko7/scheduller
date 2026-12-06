"use client";

import React from "react";
import { PET_STATS, PetState } from "../lib/usePet";

export type PetAction = "feed" | "play" | "bath" | "sleep" | "clean" | "study";

interface PetPanelProps {
  pet: PetState;
  open: boolean;
  onToggle: () => void;
  onAction: (action: PetAction) => void;
  /** Капібара зайнята (в руці, падає, сидить на уроці): догляд почекає */
  busy: boolean;
  lessonNow: boolean;
  poops: number;
}

const barTone = (value: number) => (value >= 60 ? "bg-green-500" : value >= 30 ? "bg-amber-400" : "bg-red-500");

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300";

export default function PetPanel({ pet, open, onToggle, onAction, busy, lessonNow, poops }: PetPanelProps) {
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
        🐾 Капібара
        {lowest < 30 && (
          <span aria-label="Капібарі чогось бракує" className="size-2 rounded-full bg-red-500" />
        )}
      </button>
    );
  }

  const actions: { action: PetAction; emoji: string; label: string; disabled: boolean; hint?: string }[] = [
    { action: "feed", emoji: "🍊", label: "Нагодувати", disabled: busy },
    { action: "play", emoji: "⚽", label: "Погратися", disabled: busy },
    { action: "bath", emoji: "🛁", label: "Купати", disabled: busy },
    { action: "sleep", emoji: "💤", label: "Вкласти спати", disabled: busy },
    { action: "clean", emoji: "🧹", label: "Прибрати", disabled: poops === 0, hint: poops === 0 ? "Прибирати нічого" : undefined },
    { action: "study", emoji: "📚", label: "На урок", disabled: !lessonNow || busy, hint: !lessonNow ? "Зараз уроку немає" : undefined },
  ];

  return (
    <section id="pet-panel" aria-label="Капібара-тамагочі" className="w-60 rounded-xl bg-black/75 p-3 text-[11px] text-white shadow-lg">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xs font-black">🐾 Капібара</h2>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={true}
          aria-controls="pet-panel"
          aria-label="Згорнути панель капібари"
          className={`rounded-md px-1.5 py-0.5 text-white/80 hover:bg-white/10 hover:text-white ${FOCUS}`}
        >
          ▾
        </button>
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

      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {actions.map(({ action, emoji, label, disabled, hint }) => (
          <button
            key={action}
            type="button"
            onClick={() => onAction(action)}
            disabled={disabled}
            aria-label={label}
            title={hint ?? label}
            className={`flex flex-col items-center rounded-lg bg-white/10 px-1 py-1.5 font-bold leading-tight transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS}`}
          >
            <span aria-hidden="true" className="text-base leading-none">
              {emoji}
            </span>
            <span aria-hidden="true" className="mt-0.5 text-[10px]">
              {label}
            </span>
          </button>
        ))}
      </div>

      {lessonNow && <p className="mt-2 opacity-70">Зараз урок: показники не падають</p>}
    </section>
  );
}
