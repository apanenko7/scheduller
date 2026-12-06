"use client";

import React, { useEffect, useState } from "react";
import { FOCUS } from "../PetDialog";

type Cell = "x" | "o" | null;
export type TicTacToeResult = "win" | "draw" | "loss";

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

/** Тваринка думає трохи, як справжній суперник */
const PET_MOVE_MS = 550;
/** Інколи не помічає загрози: з дітьми грає не на повну силу */
const BLOCK_CHANCE = 0.75;

const winner = (board: Cell[]) => {
  for (const [a, b, c] of LINES) if (board[a] && board[a] === board[b] && board[a] === board[c]) return { mark: board[a], line: [a, b, c] };
  return null;
};

/** Клітинка, якою `mark` одразу виграє */
const finishing = (board: Cell[], mark: Cell) => {
  for (const line of LINES) {
    const marks = line.map((i) => board[i]);
    if (marks.filter((m) => m === mark).length === 2 && marks.includes(null)) return line[marks.indexOf(null)];
  }
  return -1;
};

const petMove = (board: Cell[]) => {
  const win = finishing(board, "o");
  if (win >= 0) return win;
  const block = finishing(board, "x");
  if (block >= 0 && Math.random() < BLOCK_CHANCE) return block;
  if (board[4] === null && Math.random() < 0.7) return 4;
  const free = board.flatMap((cell, i) => (cell === null ? [i] : []));
  return free[Math.floor(Math.random() * free.length)];
};

const position = (i: number) => `рядок ${Math.floor(i / 3) + 1}, стовпчик ${(i % 3) + 1}`;

interface TicTacToeProps {
  petEmoji: string;
  petName: string;
  onFinish: (result: TicTacToeResult) => void;
}

/** Хрестики-нулики: дитина ставить ❌, тваринка відповідає своїм значком */
export default function TicTacToe({ petEmoji, petName, onFinish }: TicTacToeProps) {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [petTurn, setPetTurn] = useState(false);
  const [rounds, setRounds] = useState(0);

  const won = winner(board);
  const full = board.every((cell) => cell !== null);
  const over = !!won || full;
  const result: TicTacToeResult | null = won ? (won.mark === "x" ? "win" : "loss") : full ? "draw" : null;

  useEffect(() => {
    if (!petTurn || over) return;
    const timer = setTimeout(() => {
      setBoard((current) => {
        const next = [...current];
        next[petMove(current)] = "o";
        return next;
      });
      setPetTurn(false);
    }, PET_MOVE_MS);
    return () => clearTimeout(timer);
  }, [petTurn, over]);

  // Нагорода — один раз за партію
  useEffect(() => {
    if (result) onFinish(result);
  }, [result, onFinish]);

  const play = (i: number) => {
    if (board[i] || petTurn || over) return;
    const next = [...board];
    next[i] = "x";
    setBoard(next);
    setPetTurn(true);
  };

  const restart = () => {
    setBoard(Array(9).fill(null));
    setRounds((n) => n + 1);
    // По черзі: кожна друга партія — тваринка ходить першою
    setPetTurn(rounds % 2 === 0);
  };

  const status = result
    ? result === "win"
      ? "🎉 Перемога! Тваринці було весело"
      : result === "loss"
        ? `${petEmoji} ${petName} виграє! Спробуй ще`
        : "🤝 Нічия!"
    : petTurn
      ? `${petEmoji} ${petName} думає...`
      : "Твій хід: ти ставиш ❌";

  return (
    <div className="flex flex-col items-center">
      <p role="status" className="mb-3 min-h-6 text-sm font-bold">
        {status}
      </p>
      <div role="group" aria-label="Поле 3 на 3" className="grid grid-cols-3 gap-2">
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            onClick={() => play(i)}
            disabled={!!cell || petTurn || over}
            aria-label={`${position(i)}: ${cell === "x" ? "хрестик" : cell === "o" ? petName : "порожньо"}`}
            className={`flex size-20 items-center justify-center rounded-xl text-4xl transition sm:size-24 ${
              won?.line.includes(i) ? "bg-yellow-400/40" : "bg-white/10 enabled:hover:bg-white/20"
            } ${FOCUS}`}
          >
            <span aria-hidden="true">{cell === "x" ? "❌" : cell === "o" ? petEmoji : ""}</span>
          </button>
        ))}
      </div>
      {over && (
        <button type="button" onClick={restart} className={`mt-4 rounded-xl bg-green-700 px-4 py-2 text-sm font-bold hover:bg-green-800 ${FOCUS}`}>
          🔁 Ще раз
        </button>
      )}
    </div>
  );
}
