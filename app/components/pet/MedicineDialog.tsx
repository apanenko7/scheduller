"use client";

import React, { useState } from "react";
import PetDialog, { FOCUS } from "./PetDialog";
import { ILLNESSES, IllnessId, MEDICINES, MedicineId } from "./care";

interface MedicineDialogProps {
  open: boolean;
  /** Чим хворіє. null — вже здорова */
  sick: IllnessId | null;
  petName: string;
  onHeal: () => void;
  onClose: () => void;
}

const HEALED_MS = 1400;

/**
 * Аптечка: видно, що болить, і треба вибрати, що допоможе.
 * Неправильні ліки не шкодять, просто не діють
 */
export default function MedicineDialog({ open, sick, petName, onHeal, onClose }: MedicineDialogProps) {
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [tried, setTried] = useState<MedicineId[]>([]);
  const illness = sick ? ILLNESSES[sick] : null;

  const close = () => {
    setMessage(null);
    setTried([]);
    onClose();
  };

  const give = (id: MedicineId) => {
    if (!illness) return;
    const medicine = MEDICINES.find((item) => item.id === id);
    if (id === illness.cure) {
      setMessage({ text: `${medicine?.emoji} Допомогло! ${petName}: знову здоровенько ❤️`, ok: true });
      onHeal();
      setTimeout(close, HEALED_MS);
      return;
    }
    setTried((current) => [...current, id]);
    setMessage({
      text: id === "candy" ? "🍬 Цукерка смачна, але не лікує. Спробуй інше!" : `${medicine?.emoji} ${medicine?.name} тут не допоможе. Подумай ще!`,
      ok: false,
    });
  };

  return (
    <PetDialog open={open} title="🩺 Лікування" onClose={close} width="w-[min(92vw,440px)]">
      {illness ? (
        <>
          <p className="mb-3 rounded-xl bg-white/10 p-3 text-sm">
            <span aria-hidden="true" className="mr-1 text-2xl align-middle">
              {illness.emoji}
            </span>
            <b>{illness.name}.</b> {petName}: {illness.symptom}. Що допоможе?
          </p>
          <ul className="grid grid-cols-2 gap-2">
            {MEDICINES.map(({ id, emoji, name }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => give(id)}
                  disabled={tried.includes(id) || message?.ok}
                  className={`flex w-full items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-left text-sm font-bold transition hover:bg-white/20 disabled:opacity-40 ${FOCUS}`}
                >
                  <span aria-hidden="true" className="text-xl">
                    {emoji}
                  </span>
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        !message && <p className="text-sm">{petName}: усе добре, лікувати нічого не треба 💪</p>
      )}
      <p role="status" className={`mt-3 min-h-5 text-sm font-bold ${message?.ok ? "text-green-400" : "text-amber-300"}`}>
        {message?.text}
      </p>
      <p className="mt-2 text-[11px] opacity-60">Справжні ліки дають тільки дорослі або лікар.</p>
    </PetDialog>
  );
}
