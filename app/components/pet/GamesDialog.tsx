"use client";

import React, { useCallback, useState } from "react";
import { PetChange } from "../../lib/usePet";
import PetDialog, { FOCUS } from "./PetDialog";
import Quiz from "./games/Quiz";
import TicTacToe, { TicTacToeResult } from "./games/TicTacToe";

type View = "menu" | "tictactoe" | "quiz";

interface GamesDialogProps {
  open: boolean;
  petEmoji: string;
  petName: string;
  /** Гра з крокодилом керується мишею: на сенсорних і вузьких екранах її немає */
  crocAvailable: boolean;
  onClose: () => void;
  onCroc: () => void;
  onBall: () => void;
  onReward: (change: PetChange) => void;
}

const TIC_TAC_TOE_REWARD: Record<TicTacToeResult, PetChange> = {
  win: { joy: 20, energy: -4 },
  draw: { joy: 15, energy: -4 },
  // Тваринка виграла і дуже цьому рада
  loss: { joy: 25, energy: -4 },
};

const TITLES: Record<View, string> = {
  menu: "🎮 Ігри",
  tictactoe: "❌ Хрестики-нулики",
  quiz: "❓ Вікторина",
};

/** Вибір гри. Хрестики-нулики й вікторина йдуть прямо у вікні, крокодил і м'ячик — на екрані */
export default function GamesDialog({ open, petEmoji, petName, crocAvailable, onClose, onCroc, onBall, onReward }: GamesDialogProps) {
  const [view, setView] = useState<View>("menu");

  const close = () => {
    setView("menu");
    onClose();
  };

  const handleTicTacToe = useCallback((result: TicTacToeResult) => onReward(TIC_TAC_TOE_REWARD[result]), [onReward]);
  const handleCorrect = useCallback(() => onReward({ knowledge: 1, joy: 4 }), [onReward]);
  const handleQuizEnd = useCallback((score: number) => onReward({ joy: 5 + score * 2, energy: -3 }), [onReward]);

  const games: { id: string; emoji: string; name: string; text: string; onClick: () => void; disabled?: boolean }[] = [
    {
      id: "croc",
      emoji: "🐊",
      name: "Гра з крокодилом",
      text: crocAvailable ? "Тікай мишкою і збирай мандаринки" : "Потрібні комп'ютер і мишка",
      onClick: () => {
        close();
        onCroc();
      },
      disabled: !crocAvailable,
    },
    { id: "tictactoe", emoji: "❌", name: "Хрестики-нулики", text: `Хто кого: ти чи ${petName}?`, onClick: () => setView("tictactoe") },
    { id: "quiz", emoji: "❓", name: "Вікторина", text: "5 питань зі шкільних предметів", onClick: () => setView("quiz") },
    {
      id: "ball",
      emoji: "⚽",
      name: "М'ячик",
      text: "Побігати й пострибати",
      onClick: () => {
        close();
        onBall();
      },
    },
  ];

  return (
    <PetDialog open={open} title={TITLES[view]} onClose={close} width="w-[min(92vw,480px)]">
      {view === "menu" ? (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {games.map(({ id, emoji, name, text, onClick, disabled }) => (
            <li key={id}>
              <button
                type="button"
                onClick={onClick}
                disabled={disabled}
                className={`flex h-full w-full items-center gap-3 rounded-xl bg-white/10 p-3 text-left transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`}
              >
                <span aria-hidden="true" className="text-3xl">
                  {emoji}
                </span>
                <span>
                  <span className="block text-sm font-black">{name}</span>
                  <span className="block text-xs opacity-70">{text}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <button type="button" onClick={() => setView("menu")} className={`mb-3 rounded-lg px-2 py-1 text-xs font-bold hover:bg-white/10 ${FOCUS}`}>
            ← Усі ігри
          </button>
          {view === "tictactoe" ? (
            <TicTacToe petEmoji={petEmoji} petName={petName} onFinish={handleTicTacToe} />
          ) : (
            <Quiz petEmoji={petEmoji} petName={petName} onCorrect={handleCorrect} onFinish={handleQuizEnd} />
          )}
        </>
      )}
    </PetDialog>
  );
}
