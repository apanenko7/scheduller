"use client";

import React, { ReactNode, useEffect, useId, useRef } from "react";

export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300";

interface PetDialogProps {
  open: boolean;
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
  /** Ширина вікна, Tailwind-клас */
  width?: string;
}

/**
 * Модальне вікно для тамагочі. Нативний dialog сам тримає фокус усередині,
 * закривається на Esc і повертає фокус на кнопку, що його відкрила.
 * Вміст малюється лише коли вікно відкрите
 */
export default function PetDialog({ open, title, onClose, children, width = "w-[min(92vw,760px)]" }: PetDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedOutside = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // Клік по затемненню навколо вікна теж закриває. Лише якщо й натиснули там:
      // перетягнуту річ, відпущену за вікном, браузер теж рахує кліком по dialog
      onPointerDown={(event) => {
        pressedOutside.current = event.target === ref.current;
      }}
      onClick={(event) => {
        if (event.target === ref.current && pressedOutside.current) onClose();
      }}
      aria-labelledby={titleId}
      className={`m-auto max-h-[90dvh] ${width} rounded-2xl bg-[#141a36] p-0 text-white shadow-2xl backdrop:bg-black/60`}
    >
      {open && (
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-lg font-black">
              {title}
            </h2>
            <button type="button" onClick={onClose} aria-label="Закрити" className={`rounded-lg px-2 py-1 text-lg leading-none hover:bg-white/10 ${FOCUS}`}>
              ✕
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
