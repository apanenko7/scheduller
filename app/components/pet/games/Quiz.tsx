"use client";

import React, { useEffect, useRef, useState } from "react";
import { FOCUS } from "../PetDialog";
import { QUIZ_QUESTIONS } from "./quizQuestions";

const ROUND = 5;

interface Round {
  question: string;
  topic: string;
  answers: string[];
  correct: string;
}

const shuffle = <T,>(items: T[]) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const newRound = (): Round[] =>
  shuffle(QUIZ_QUESTIONS)
    .slice(0, ROUND)
    .map(({ question, topic, answers }) => ({ question, topic, answers: shuffle(answers), correct: answers[0] }));

interface QuizProps {
  petEmoji: string;
  petName: string;
  /** Кожна правильна відповідь: тваринка теж трохи вчиться */
  onCorrect: () => void;
  onFinish: (score: number) => void;
}

/** Вікторина з п'яти питань. Тваринка вчиться разом з дитиною */
export default function Quiz({ petEmoji, petName, onCorrect, onFinish }: QuizProps) {
  // Питання вибираються в обробниках, а не під час рендеру, щоб він лишався чистим
  const [rounds, setRounds] = useState<Round[] | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  // Нове питання: фокус на першу відповідь, бо кнопка «Далі» зникла
  useEffect(() => {
    if (rounds && index > 0) listRef.current?.querySelector("button")?.focus();
  }, [rounds, index]);

  const start = () => {
    setRounds(newRound());
    setIndex(0);
    setPicked(null);
    setScore(0);
  };

  if (!rounds) {
    return (
      <div className="text-center">
        <p className="mb-4 text-sm">
          {ROUND} питань з математики, природи, англійської та про Україну. За кожну правильну відповідь {petEmoji} {petName} теж
          набирається знань!
        </p>
        <button type="button" onClick={start} className={`rounded-xl bg-green-700 px-5 py-2 text-sm font-bold hover:bg-green-800 ${FOCUS}`}>
          ▶ Почати
        </button>
      </div>
    );
  }

  if (index >= rounds.length) {
    return (
      <div className="text-center">
        <p role="status" className="mb-2 text-lg font-black">
          {score === ROUND ? "🏆" : score >= 3 ? "🎉" : "💪"} {score} з {ROUND}
        </p>
        <p className="mb-4 text-sm opacity-80">{score === ROUND ? "Усе правильно! Ти — геній!" : score >= 3 ? "Молодець!" : "Наступного разу вийде краще!"}</p>
        <button type="button" onClick={start} className={`rounded-xl bg-green-700 px-5 py-2 text-sm font-bold hover:bg-green-800 ${FOCUS}`}>
          🔁 Ще раз
        </button>
      </div>
    );
  }

  const round = rounds[index];

  const answer = (choice: string) => {
    if (picked) return;
    setPicked(choice);
    if (choice === round.correct) {
      setScore((n) => n + 1);
      onCorrect();
    }
  };

  const next = () => {
    const last = index + 1 >= rounds.length;
    if (last) onFinish(score);
    setIndex(index + 1);
    setPicked(null);
  };

  return (
    <div>
      <p className="mb-1 text-xs font-bold opacity-60">
        Питання {index + 1} з {rounds.length} · ✅ {score}
      </p>
      <p className="mb-3 text-base font-black">
        <span aria-hidden="true">{round.topic}</span> {round.question}
      </p>
      <ul ref={listRef} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {round.answers.map((choice) => {
          const isCorrect = choice === round.correct;
          const tone = !picked ? "bg-white/10 hover:bg-white/20" : isCorrect ? "bg-green-600" : choice === picked ? "bg-red-600" : "bg-white/5 opacity-60";
          return (
            <li key={choice}>
              <button
                type="button"
                onClick={() => answer(choice)}
                aria-disabled={!!picked}
                className={`w-full rounded-xl px-3 py-2 text-left text-sm font-bold transition ${tone} ${FOCUS}`}
              >
                {choice}
                {picked && isCorrect && " ✅"}
                {picked && choice === picked && !isCorrect && " ❌"}
              </button>
            </li>
          );
        })}
      </ul>
      <p role="status" className="mt-3 min-h-5 text-sm font-bold">
        {picked && (picked === round.correct ? "Правильно! 🎉" : `Ні, правильно — ${round.correct}`)}
      </p>
      {picked && (
        <button type="button" onClick={next} className={`mt-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold hover:bg-sky-700 ${FOCUS}`}>
          {index + 1 >= rounds.length ? "Результат" : "Далі →"}
        </button>
      )}
    </div>
  );
}
