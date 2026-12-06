import React, { CSSProperties } from "react";
import { PartCtx } from "../types";

/** Поворот частини навколо точки в координатах спрайта */
export const pivot = (x: number, y: number): CSSProperties => ({ transformBox: "view-box", transformOrigin: `${x}px ${y}px` });

/** Хвіст спокійно погойдується, а від радості виляє */
export const tailClass = (c: PartCtx) => (!c.animate ? undefined : c.happy ? "pet-wag" : "pet-tail");

/** Щелепа ходить, коли жує */
export const jawClass = (c: PartCtx) => (c.animate && c.chewing ? "pet-jaw" : undefined);

/** Щока надувається, коли жує */
export const cheekClass = (c: PartCtx) => (c.animate && c.chewing ? "pet-cheek" : undefined);

/** Рум'янець: від погладжування стає яскравішим і трохи піднімається */
export function Blush({ c, x, y, rx = 3.2, ry = 1.9 }: { c: PartCtx; x: number; y: number; rx?: number; ry?: number }) {
  return (
    <ellipse
      className={cheekClass(c)}
      cx={x}
      cy={c.petted ? y - 1 : y}
      rx={c.petted ? rx * 1.2 : rx}
      ry={c.petted ? ry * 1.2 : ry}
      fill={c.p.blush}
      opacity={c.petted ? 0.8 : 0.5}
    />
  );
}

/**
 * Вуса: від кореня (x, y) вперед. Тремтять, коли тваринка роззирається або жує.
 * len — довжина ближніх вусин
 */
export function Whiskers({ c, x, y, len = 8.6, count = 4 }: { c: PartCtx; x: number; y: number; len?: number; count?: number }) {
  const near = Array.from({ length: count }, (_, i) => {
    const dy = (i - (count - 1) / 2) * 2.4;
    return `M${x} ${y + i} q${len * 0.48} ${dy * 0.3} ${len} ${dy}`;
  });
  return (
    <g className={c.idle || c.chewing ? "pet-whisker" : undefined} style={pivot(x, y)} stroke={c.p.ink} strokeLinecap="round" fill="none">
      <g strokeWidth="0.45" opacity="0.6">
        {near.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </g>
  );
}

/** Ротик: усміхнений, а коли сумно — кутиком униз. (x, y) — кутик біля носа */
export function Mouth({ c, x, y, w = 4.2 }: { c: PartCtx; x: number; y: number; w?: number }) {
  return (
    <path
      d={c.sad ? `M${x} ${y + 2} q${-w / 2} ${-1.4} ${-w} 0.2` : `M${x} ${y} q${-w * 0.38} 1.6 ${-w} 1.2`}
      stroke={c.p.ink}
      strokeWidth="0.85"
      strokeLinecap="round"
      fill="none"
    />
  );
}
