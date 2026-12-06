"use client";

import React, { CSSProperties, useId } from "react";
import { AnimalSpec, LegSpec, PartCtx, PoseName } from "./types";

/** Рамка спрайта однакова для всіх тваринок: від неї рахуються підлога й межі екрана */
export const PET_W = 99;
export const PET_H = 69;
/** Де закінчуються лапи: від цього рядка рахуємо «підлогу» і край кнопки уроку */
export const PET_FEET_Y = 64;

interface PetSpriteProps {
  animal: AnimalSpec;
  /** Лапи крокують */
  stepping: boolean;
  /** Швидкий біг: коротший цикл, довший крок */
  fast?: boolean;
  /** Спить: лежить, голова на передніх лапах */
  asleep?: boolean;
  /** Жує: щелепа ходить, щоки надуваються */
  chewing?: boolean;
  /** Пучок трави в роті */
  grass?: boolean;
  /** Присіла, щоб покакати */
  squatting?: boolean;
  /** Азарт: погоня або втеча */
  excited?: boolean;
  /** Сидить по шию в теплій воді з мандаринкою на голові */
  bathing?: boolean;
  /** Задерла голову до неба */
  lookingUp?: boolean;
  /** Мружиться — от-от чхне */
  squinting?: boolean;
  /** Підстрибує від радості: присідання, політ, приземлення */
  hopping?: boolean;
  /** Висить за загривок: лапки теліпаються, вуха притиснуті */
  carried?: boolean;
  /** Сидить на уроці над розгорнутою книжкою */
  studying?: boolean;
  /** Сумує: вуха й голова опущені, очі напівзакриті */
  sad?: boolean;
  /** Задоволена, що погладили: очі-дужки, щоки вгору */
  petted?: boolean;
  /** prefers-reduced-motion: жодних постійних анімацій, крім кліпання */
  still?: boolean;
  /** 0 — щойно вилупилася: голова й очі завеликі, на маківці чубчик. 1 — доросла */
  growth?: number;
}

const DEFAULT_POSES: Record<PoseName, string> = {
  bath: "translate(0 19)",
  sleep: "translate(0 13)",
  study: "translate(0 15) rotate(-18 22 48)",
  squat: "translate(0 5) rotate(-5 20 50)",
};

interface LegProps extends LegSpec {
  fill: string;
  sole: string;
  ink: string;
  /** Друга діагональна пара йде в протифазі */
  offbeat?: boolean;
  /** Клас руху: крок або теліпання */
  motion?: "step" | "dangle";
  /** Статичний кут стегна і гомілки (поза, а не анімація) */
  pose?: [number, number];
}

/**
 * Лапа з двох сегментів: стегно обертається в «плечі», гомілка — в «коліні».
 * На ступні пальчики або копитце
 */
function Leg({ hipX, hipY, thigh, shin, thighW, shinW, toes, fill, sole, ink, offbeat, motion, pose }: LegProps) {
  const kneeY = hipY + thigh;
  const footY = kneeY + shin;
  const delay = offbeat ? { animationDelay: "calc(var(--step) * -0.5)" } : undefined;
  const dangleDelay = offbeat ? { animationDelay: "-0.45s" } : undefined;
  const thighClass = motion === "step" ? "pet-thigh" : motion === "dangle" ? "pet-dangle" : undefined;
  const shinClass = motion === "step" ? "pet-shin" : undefined;
  const footLeft = hipX - shinW / 2 - 0.4;
  const toeGap = toes ? (shinW + 2.4) / toes : 0;

  return (
    <g
      className={thighClass}
      style={{ transformBox: "view-box", transformOrigin: `${hipX}px ${hipY}px`, transform: pose ? `rotate(${pose[0]}deg)` : undefined, ...(motion === "dangle" ? dangleDelay : delay) }}
    >
      <rect x={hipX - thighW / 2} y={hipY - thighW / 2} width={thighW} height={thigh + thighW / 2 + 1.5} rx={thighW / 2} fill={fill} />
      <g
        className={shinClass}
        style={{ transformBox: "view-box", transformOrigin: `${hipX}px ${kneeY}px`, transform: pose ? `rotate(${pose[1]}deg)` : undefined, ...delay }}
      >
        <rect x={hipX - shinW / 2} y={kneeY - 1.5} width={shinW} height={shin + 1.5} rx={shinW / 2} fill={fill} />
        {toes ? (
          <>
            {/* Ступня: підошва й круглі пальчики, що дивляться вперед */}
            <path d={`M${footLeft} ${footY - 1} h${shinW + 2.6} q1.4 0.4 1.2 1.6 h-${shinW + 3.8} Z`} fill={sole} />
            {Array.from({ length: toes }, (_, i) => (
              <circle key={i} cx={footLeft + 1.4 + i * toeGap} cy={footY + 0.5} r="0.85" fill={ink} opacity="0.75" />
            ))}
          </>
        ) : (
          // Копитце
          <rect x={hipX - shinW / 2 - 0.3} y={footY - 2.4} width={shinW + 0.6} height="3" rx="0.8" fill={sole} />
        )}
      </g>
    </g>
  );
}

/** Обертання навколо точки як SVG transform */
const around = (x: number, y: number, transform: string) => `translate(${x} ${y}) ${transform} translate(${-x} ${-y})`;

export default function PetSprite({
  animal: a,
  stepping,
  fast,
  asleep,
  chewing,
  grass,
  squatting,
  excited,
  bathing,
  lookingUp,
  squinting,
  hopping,
  carried,
  studying,
  sad,
  petted,
  still,
  growth = 1,
}: PetSpriteProps) {
  // id градієнтів і масок унікальні, щоб кілька спрайтів на сторінці не ділили одні
  const uid = useId().replace(/:/g, "");
  const id = (name: string) => `pet-${name}-${uid}`;
  const p = a.palette;

  const animate = !still;
  // Чим молодша, тим більша голова й очі відносно тіла — так виглядають малюки
  const baby = 1 - Math.min(1, Math.max(0, growth));
  const standing = !asleep && !bathing && !studying && !carried;
  const legMotion: LegProps["motion"] = !animate ? undefined : carried ? "dangle" : stepping && a.gait !== "hop" ? "step" : undefined;
  // Коли стоїть і нічим не зайнята — роззирається, поводить носом, тремтить вусами
  const idle = animate && standing && !stepping && !chewing && !squatting && !lookingUp && !hopping;

  const ctx: PartCtx = { p, animate, idle, chewing: !!chewing, sad: !!sad, petted: !!petted, happy: !!(excited || hopping || petted), stepping, id };

  const poses = { ...DEFAULT_POSES, ...a.poses };
  // Поза всього тіла: лягти, сісти, присісти, зануритися у воду
  const pose = bathing ? poses.bath : asleep ? poses.sleep : studying ? poses.study : squatting ? poses.squat : undefined;

  const { x: nx, y: ny } = a.neck;
  // Голова: задирається до неба, опускається до лап уві сні, до книжки на уроці, понуро — від суму
  const headPose = lookingUp
    ? `rotate(-24 ${nx} ${ny})`
    : asleep
      ? `rotate(20 ${nx} ${ny}) translate(0 5)`
      : studying
        ? `rotate(30 ${nx} ${ny})`
        : sad
          ? `rotate(9 ${nx} ${ny})`
          : chewing && grass
            ? `rotate(6 ${nx} ${ny})`
            : undefined;

  const earPose = carried ? "rotate(-38deg)" : sad ? "rotate(32deg)" : undefined;
  const earClass = animate && !asleep && !carried && !sad ? "critter-ear" : undefined;
  // Повіка: 0 — око відкрите, 1 — закрите
  const lid = asleep ? 1 : sad || studying ? 0.5 : 0;
  const bigEyes = excited || carried;

  const svgStyle = {
    "--step": fast ? "0.34s" : "0.62s",
    "--stride": fast ? "30deg" : "21deg",
  } as CSSProperties;

  const [nearHind, nearFront] = a.legs.near;
  const leg = (spec: LegSpec, far: boolean, extra: Partial<LegProps> = {}) => (
    <Leg key={`${spec.hipX}-${spec.hipY}`} {...spec} fill={spec.fill ?? (far ? p.far : p.dark)} sole={p.sole} ink={p.ink} motion={legMotion} {...extra} />
  );

  const legs = (far: boolean) => {
    const list = far ? a.legs.far : a.legs.near;
    if (bathing) return null;

    if (a.tuck && studying && nearHind && nearFront) {
      // Посадка за партою: задні лапи підібрані під себе, передні — на книжці
      const farFront = a.legs.far[1];
      return far ? (
        farFront && leg(farFront, true, { pose: [-30, 40], motion: undefined, shin: farFront.shin - 1 })
      ) : (
        <>
          <ellipse cx={nearHind.hipX + 2} cy={nearHind.hipY + 2} rx={nearHind.thighW} ry={nearHind.thighW * 0.7} fill={p.dark} />
          {leg(nearFront, false, { pose: [-22, 34], motion: undefined, shin: nearFront.shin - 1 })}
        </>
      );
    }

    if (a.tuck && asleep && nearHind && nearFront) {
      // Уві сні лапи підібрані: видно стегно й простягнуті вперед передні лапки
      const fx = nearFront.hipX;
      const fy = nearFront.hipY + 4;
      return far ? null : (
        <>
          <ellipse cx={nearHind.hipX + 5} cy={nearHind.hipY + 1} rx={nearHind.thighW * 0.85} ry={nearHind.thighW * 0.55} fill={p.dark} opacity="0.85" />
          <path d={`M${fx + 2} ${fy} C${fx + 10} ${fy - 2} ${fx + 22} ${fy - 1} ${fx + 30} ${fy + 1.5} C${fx + 30} ${fy + 4} ${fx + 10} ${fy + 5} ${fx + 2} ${fy + 3.5} Z`} fill={p.dark} />
          <path d={`M${fx + 28} ${fy + 0.6} q2.6 0.8 2.4 2.8 q-1.6 0.2 -3 -0.4`} fill={p.sole} />
        </>
      );
    }

    if (a.tuck && (asleep || studying)) return null;

    // Присіла: задні лапи зігнуті
    return list.map((spec, i) => leg(spec, far, { offbeat: far ? i === 0 : i === 1, pose: squatting && i === 0 && a.tuck ? [-28, 52] : undefined }));
  };

  // Хода задає рух усього тіла: крок, стрибки зайчика, перевалювання пінгвіна, повзання тюленя
  const gaitClass = !animate || hopping || !stepping ? undefined : a.gait === "hop" ? "pet-hopwalk" : a.gait === "waddle" ? "pet-waddle" : a.gait === "slide" ? "pet-slide" : "pet-bob";
  const bodyMotion = animate && hopping ? "pet-hop" : gaitClass;
  const swayClass = animate && stepping && !hopping && a.gait === "walk" ? "pet-sway" : undefined;

  const { x: ex, y: ey, r } = a.eye;
  const k = r / 3.2;
  const crown = a.crown;

  return (
    <svg width={PET_W} height={PET_H} viewBox={`0 0 ${PET_W} ${PET_H}`} style={svgStyle} overflow="visible">
      <defs>
        {/* Спина темніша, живіт світліший — так тулуб читається об'ємним */}
        <linearGradient id={id("fur")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.back} />
          <stop offset="0.45" stopColor={p.fur} />
          <stop offset="1" stopColor={p.bottom} />
        </linearGradient>
        <linearGradient id={id("head")} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={p.back} />
          <stop offset="0.55" stopColor={p.fur} />
          <stop offset="1" stopColor={p.bottom} />
        </linearGradient>
        <clipPath id={id("body")}>
          <path d={a.body} />
        </clipPath>
        <clipPath id={id("eye")}>
          <circle cx={ex} cy={ey} r={r} />
        </clipPath>
        <clipPath id={id("pool")}>
          <ellipse cx="49.5" cy="59" rx="49" ry="11.5" />
        </clipPath>
      </defs>

      {/* Тінь на землі: під час стрибка стискається й блідне */}
      {!bathing && !carried && <ellipse className={animate && hopping ? "pet-shadow-hop" : undefined} cx="46" cy="64.6" rx="31" ry="2.6" fill="#000" opacity="0.28" />}

      <g className={bodyMotion}>
        <g transform={pose}>
          {/* Дальні лапи темніші — так читається глибина */}
          {legs(true)}

          <g className={swayClass}>
            {a.behind?.(ctx)}

            <g className={animate && !carried ? (asleep ? "pet-breathe pet-breathe--slow" : "pet-breathe") : undefined}>
              <path d={a.body} fill={`url(#${id("fur")})`} />
              {a.bodyDetail && <g clipPath={`url(#${id("body")})`}>{a.bodyDetail(ctx)}</g>}
              {a.overlay?.(ctx)}
            </g>

            {/* Голова повертається від шиї. У малюка вона більша */}
            <g transform={headPose}>
              <g transform={baby ? around(nx, ny, `scale(${1 + 0.32 * baby})`) : undefined}>
                <g className={animate && stepping && !hopping ? "pet-nod" : idle ? "critter-look" : undefined} style={{ transformBox: "view-box", transformOrigin: `${nx}px ${ny}px` }}>
                  {a.farEar && a.earPivot && (
                    <g style={{ transformBox: "view-box", transformOrigin: `${a.earPivot.far[0]}px ${a.earPivot.far[1]}px`, transform: earPose }}>
                      <g className={earClass} style={{ animationDelay: "-3.1s" }}>
                        {a.farEar(ctx)}
                      </g>
                    </g>
                  )}

                  {a.head(ctx)}

                  {/* Брова над оком */}
                  <path
                    d={sad ? `M${ex - 3.4 * k} ${ey - 4.2 * k} q${3 * k} ${-0.4 * k} ${6 * k} ${1.6 * k}` : `M${ex - 3.4 * k} ${ey - 4 * k} q${3 * k} ${-1.6 * k} ${6 * k} ${-0.6 * k}`}
                    stroke={p.dark}
                    strokeWidth="0.9"
                    strokeLinecap="round"
                    fill="none"
                    opacity="0.8"
                  />

                  {/* Око: райдужка, зіниця, два відблиски й повіка. У малюка більше */}
                  <g transform={baby ? around(ex, ey, `scale(${1 + 0.3 * baby})`) : undefined}>
                    {petted && !asleep ? (
                      <path d={`M${ex - 2.8 * k} ${ey + 1 * k} q${2.8 * k} ${-3.2 * k} ${5.6 * k} 0`} stroke={p.ink} strokeWidth="1.3" strokeLinecap="round" fill="none" />
                    ) : squinting ? (
                      <path
                        d={`M${ex - 1.8 * k} ${ey - 1.8 * k} l${3.4 * k} ${1.9 * k} l${-3.4 * k} ${1.9 * k}`}
                        stroke={p.ink}
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                      />
                    ) : (
                      <g>
                        <circle cx={ex} cy={ey} r={r} fill={p.iris} />
                        <circle cx={ex + 0.3 * k} cy={ey} r={(bigEyes ? 2.3 : 1.9) * k} fill="#120b06" />
                        <circle cx={ex + 1.2 * k} cy={ey - 1.3 * k} r={0.95 * k} fill="#fff" />
                        <circle cx={ex - 1 * k} cy={ey + 1.3 * k} r={0.45 * k} fill="#fff" opacity="0.8" />
                        <g clipPath={`url(#${id("eye")})`}>
                          <rect
                            className={animate && lid === 0 ? "pet-blink" : undefined}
                            x={ex - r - 0.4}
                            y={ey - r - 0.2}
                            width={2 * r + 0.8}
                            height={2 * r + 0.6}
                            fill={p.lid}
                            style={{ transformBox: "fill-box", transformOrigin: "center top", transform: `scaleY(${lid})` }}
                          />
                        </g>
                        <circle cx={ex} cy={ey} r={r} fill="none" stroke={p.ink} strokeWidth="0.5" opacity="0.6" />
                        {asleep && <path d={`M${ex - 3 * k} ${ey + 1.8 * k} q${3 * k} ${1.8 * k} ${6 * k} 0`} stroke={p.ink} strokeWidth="0.9" strokeLinecap="round" fill="none" />}
                      </g>
                    )}
                  </g>

                  {/* Пухнастий чубчик, поки маленька */}
                  {baby > 0.3 && (
                    <g stroke={p.dark} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity={Math.min(1, (baby - 0.3) * 2.5)}>
                      <path d={`M${crown.x - 5} ${crown.y + 5.6} q-1 -3.4 1.4 -5.4`} />
                      <path d={`M${crown.x - 2.4} ${crown.y + 5.2} q0.4 -3.6 3.4 -4.6`} />
                      <path d={`M${crown.x} ${crown.y + 5.8} q1.6 -2.8 4.6 -2.8`} />
                    </g>
                  )}

                  {/* Окуляри відмінника */}
                  {studying && (
                    <g stroke="#2b2b2b" strokeWidth="0.8" fill="#dff1ff" fillOpacity="0.25">
                      <circle cx={ex + 0.2} cy={ey + 0.2} r={r + 0.8} />
                      <path d={`M${ex - r - 0.6} ${ey - 0.2} L${ex - r - 7} ${ey - 2}`} fill="none" />
                    </g>
                  )}

                  {a.nearEar && a.earPivot && (
                    <g style={{ transformBox: "view-box", transformOrigin: `${a.earPivot.near[0]}px ${a.earPivot.near[1]}px`, transform: earPose }}>
                      <g className={earClass}>{a.nearEar(ctx)}</g>
                    </g>
                  )}

                  {grass && (
                    <g className={animate && chewing ? "pet-jaw" : undefined} style={{ transformOrigin: `${a.mouth.x - 10}px ${a.mouth.y - 1}px` }}>
                      <g stroke="#4ca64c" strokeWidth="1.5" strokeLinecap="round" fill="none">
                        <path d={`M${a.mouth.x} ${a.mouth.y} q2 4 0.6 8`} />
                        <path d={`M${a.mouth.x + 0.6} ${a.mouth.y - 0.2} q3.6 2.6 5 6.6`} />
                        <path d={`M${a.mouth.x - 0.6} ${a.mouth.y + 0.2} q-1.6 3.4 -0.6 7`} />
                      </g>
                    </g>
                  )}

                  {bathing && (
                    <g className={animate ? "pet-wobble" : undefined}>
                      <circle cx={crown.x} cy={crown.y} r="4.6" fill="#f59027" />
                      <circle cx={crown.x - 1.6} cy={crown.y - 1.4} r="1.3" fill="#ffb45c" />
                      <path d={`M${crown.x + 0.2} ${crown.y - 4.4} q3 -2.4 5.4 -0.8 q-2 2.4 -5.4 0.8`} fill="#4ca64c" />
                    </g>
                  )}
                </g>
              </g>
            </g>
          </g>

          {/* Ближні лапи поверх тулуба, задня товща — це стегно */}
          {legs(false)}
          {!bathing && a.front?.(ctx)}
        </g>
      </g>

      {/* Розгорнута книжка перед тваринкою на уроці */}
      {studying && (
        <g>
          <path d="M58 64.6 L62 58 L77 59 L77 65.4 Z" fill="#f7f3e8" stroke="#2f5d9e" strokeWidth="0.9" strokeLinejoin="round" />
          <path d="M77 65.4 L77 59 L92 58 L96 64.6 Z" fill="#fffdf6" stroke="#2f5d9e" strokeWidth="0.9" strokeLinejoin="round" />
          <g stroke="#9aa9c2" strokeWidth="0.5">
            <path d="M80 60.4 h10 M80 62 h11 M80 63.6 h12" />
            <path d="M64 61 h10 M63 62.6 h11" />
          </g>
        </g>
      )}

      {/* Тепла калюжка: хвилі біжать, над водою пара */}
      {bathing && (
        <g>
          <g clipPath={`url(#${id("pool")})`}>
            <g className={animate ? "pet-wave" : undefined}>
              <path
                d="M-12 52 q3 -2.4 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 V72 H-12 Z"
                fill="#4f9fdc"
                opacity="0.92"
              />
              <path
                d="M-12 55.4 q3 -1.8 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0"
                stroke="#bfe3ff"
                strokeWidth="0.8"
                fill="none"
                opacity="0.7"
              />
            </g>
            <path d="M14 62 q5 -2 10 0 M46 64 q5 -2 10 0 M70 61 q4 -1.6 8 0" stroke="#bfe3ff" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.6" />
          </g>
          {animate && (
            <g stroke="#e6f2ff" strokeWidth="1.1" strokeLinecap="round" fill="none" opacity="0.7">
              <path className="critter-snore" d="M14 46 q-2.4 -3.6 0 -7.2" />
              <path className="critter-snore" style={{ animationDelay: "-0.8s" }} d="M30 47 q-2.4 -3.6 0 -7.2" />
              <path className="critter-snore" style={{ animationDelay: "-1.6s" }} d="M52 47 q-2.4 -3.6 0 -7.2" />
            </g>
          )}
        </g>
      )}

      {/* Уві сні «z» виходять по черзі */}
      {asleep &&
        (animate ? (
          <g fontWeight="800" fill="#9ec5ff">
            <text className="critter-snore" x="86" y="12" fontSize="9">
              z
            </text>
            <text className="critter-snore" style={{ animationDelay: "-0.8s" }} x="90" y="6" fontSize="7">
              z
            </text>
            <text className="critter-snore" style={{ animationDelay: "-1.6s" }} x="94" y="1" fontSize="5.5">
              z
            </text>
          </g>
        ) : (
          <text x="88" y="10" fontSize="9" fontWeight="800" fill="#9ec5ff">
            z
          </text>
        ))}

      {excited && !carried && (
        <text x="44" y="7" fontSize="12" fontWeight="900" fill="#ffd24a">
          !
        </text>
      )}
    </svg>
  );
}

export const EGG_W = 36;
export const EGG_H = 44;

/** Шкаралупа тріскає зигзагом саме тут: по цій лінії яйце й розпадається на дві половинки */
const CRACK = "L5 22 L10 25 L14 21 L18 25 L22 21 L26 25 L31 22";
const EGG_SPOTS: [number, number, number][] = [
  [12, 14, 1.8],
  [23, 10, 1.3],
  [25, 22, 2.2],
  [9, 29, 1.5],
  [20, 33, 1.9],
  [28, 31, 1.2],
];

function EggDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0.2" y1="0" x2="0.8" y2="1">
        <stop offset="0" stopColor="#fffaf0" />
        <stop offset="0.6" stopColor="#f6e4c6" />
        <stop offset="1" stopColor="#e2c79c" />
      </linearGradient>
    </defs>
  );
}

/** Яйце, з якого все починається. Цятки кольору тваринки, що в ньому сидить */
export function PetEgg({ spots, cracking }: { spots: string; cracking?: boolean }) {
  const id = `pet-egg-${useId().replace(/:/g, "")}`;
  return (
    <svg width={EGG_W} height={EGG_H} viewBox={`0 0 ${EGG_W} ${EGG_H}`} overflow="visible">
      <EggDefs id={id} />
      <ellipse cx="18" cy="42" rx="13" ry="2.2" fill="#000" opacity="0.28" />
      <path d="M18 2 C8 2 3 16 3 26 C3 35 9.5 41 18 41 C26.5 41 33 35 33 26 C33 16 28 2 18 2 Z" fill={`url(#${id})`} stroke="#c9a77a" strokeWidth="0.8" />
      {EGG_SPOTS.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={spots} opacity="0.55" />
      ))}
      <ellipse cx="11" cy="12" rx="2.6" ry="4.6" fill="#fff" opacity="0.7" transform="rotate(20 11 12)" />
      {cracking && <path d={`M3 24 ${CRACK} L33 24`} stroke="#6f4f34" strokeWidth="1.2" strokeLinejoin="round" fill="none" />}
    </svg>
  );
}

/** Шкаралупа після вилуплення: нижня половинка стоїть, верхня лежить поруч */
export function PetEggShell() {
  const id = `pet-shell-${useId().replace(/:/g, "")}`;
  return (
    <svg width={EGG_W + 30} height={EGG_H} viewBox={`0 0 ${EGG_W + 30} ${EGG_H}`} overflow="visible">
      <EggDefs id={id} />
      <path d={`M3 24 ${CRACK} L33 24 C33 35 26.5 41 18 41 C9.5 41 3 35 3 24 Z`} fill={`url(#${id})`} stroke="#c9a77a" strokeWidth="0.8" />
      <path d="M5 22 C10 26 26 26 31 22" fill="#e9d2ad" opacity="0.8" />
      <g transform="translate(52 36) rotate(110)">
        <path d="M5 22 C5 10 10 2 18 2 C26 2 31 10 31 22 L26 25 L22 21 L18 25 L14 21 L10 25 Z" fill={`url(#${id})`} stroke="#c9a77a" strokeWidth="0.8" transform="translate(-18 -14)" />
      </g>
    </svg>
  );
}
