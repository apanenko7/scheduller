import type React from "react";

/** Скільки пікселів треба протягнути, щоб це було перетягування, а не клік */
export const DRAG_THRESHOLD = 5;

interface DragHandlers {
  /** Палець чи мишка рухаються вже як перетягування */
  onMove: (x: number, y: number) => void;
  /** Відпустили. moved: false — це був простий клік або дотик */
  onEnd: (x: number, y: number, moved: boolean) => void;
  /** Перетягування перервалося (pointercancel) */
  onCancel?: () => void;
}

/**
 * Перетягування мишею й пальцем однаково, через pointer events.
 * Рух і відпускання слухаємо на window: елемент під пальцем може зникнути або перемалюватися
 */
export function trackDrag(event: React.PointerEvent, { onMove, onEnd, onCancel }: DragHandlers) {
  if (event.button !== 0) return;
  event.preventDefault();
  const start = { x: event.clientX, y: event.clientY };
  let moved = false;

  const move = (e: PointerEvent) => {
    if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < DRAG_THRESHOLD) return;
    moved = true;
    onMove(e.clientX, e.clientY);
  };

  const finish = (e: PointerEvent) => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", finish);
    window.removeEventListener("pointercancel", finish);
    if (e.type === "pointerup") onEnd(e.clientX, e.clientY, moved);
    else onCancel?.();
  };

  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", finish);
  window.addEventListener("pointercancel", finish);
}

/** Чи точка над елементом (наприклад, над лотком: туди відпускають, щоб передумати) */
export const isOver = (el: Element | null, x: number, y: number) => !!el && el.contains(document.elementFromPoint(x, y));
