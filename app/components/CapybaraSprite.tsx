"use client";

import React, { CSSProperties, useId } from "react";

export const CAPY_W = 99;
export const CAPY_H = 69;

/** Точка загривка в координатах спрайта (морда праворуч): за неї капібару несуть мишкою */
export const CAPY_SCRUFF = { x: 60, y: 16 };

/** Де закінчуються лапи: від цього рядка рахуємо «підлогу» і край кнопки уроку */
export const CAPY_FEET_Y = 64;

interface CapybaraSpriteProps {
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

const FUR = "#8d6748";
const FUR_DARK = "#6f4f34";
const FUR_FAR = "#5a3f27";
const FUR_LIGHT = "#b48d66";
const BELLY = "#c9a47c";
const SKIN = "#5c3f28";
const INK = "#24180f";
const BLUSH = "#e8907e";

/** Ніс і ротик — праворуч, шия — тут: навколо цієї точки голова піднімається й опускається */
const NECK = { x: 66, y: 29 };

interface LegProps {
  hipX: number;
  hipY: number;
  thigh: number;
  shin: number;
  thighW: number;
  shinW: number;
  toes: 3 | 4;
  fill: string;
  /** Друга діагональна пара йде в протифазі */
  offbeat?: boolean;
  /** Клас руху: крок або теліпання */
  motion?: "step" | "dangle";
  /** Статичний кут стегна і гомілки (поза, а не анімація) */
  pose?: [number, number];
}

/**
 * Лапа з двох сегментів: стегно обертається в «плечі», гомілка — в «коліні».
 * Пальці на ступні, між ними тонка перетинка
 */
function Leg({ hipX, hipY, thigh, shin, thighW, shinW, toes, fill, offbeat, motion, pose }: LegProps) {
  const kneeY = hipY + thigh;
  const footY = kneeY + shin;
  const delay = offbeat ? { animationDelay: "calc(var(--step) * -0.5)" } : undefined;
  const dangleDelay = offbeat ? { animationDelay: "-0.45s" } : undefined;
  const thighClass = motion === "step" ? "capy-thigh" : motion === "dangle" ? "capy-dangle" : undefined;
  const shinClass = motion === "step" ? "capy-shin" : undefined;
  const footLeft = hipX - shinW / 2 - 0.4;
  const toeGap = (shinW + 2.4) / toes;

  return (
    <g
      className={thighClass}
      style={{ transformBox: "view-box", transformOrigin: `${hipX}px ${hipY}px`, transform: pose ? `rotate(${pose[0]}deg)` : undefined, ...(motion === "dangle" ? dangleDelay : delay) }}
    >
      <rect x={hipX - thighW / 2} y={hipY - thighW / 2} width={thighW} height={thigh + thighW / 2 + 1.5} rx={thighW / 2} fill={fill} />
      <g className={shinClass} style={{ transformBox: "view-box", transformOrigin: `${hipX}px ${kneeY}px`, transform: pose ? `rotate(${pose[1]}deg)` : undefined, ...delay }}>
        <rect x={hipX - shinW / 2} y={kneeY - 1.5} width={shinW} height={shin + 1.5} rx={shinW / 2} fill={fill} />
        {/* Ступня: темна підошва, перетинка й круглі пальчики, що дивляться вперед */}
        <path d={`M${footLeft} ${footY - 1} h${shinW + 2.6} q1.4 0.4 1.2 1.6 h-${shinW + 3.8} Z`} fill={SKIN} />
        {Array.from({ length: toes }, (_, i) => (
          <circle key={i} cx={footLeft + 1.4 + i * toeGap} cy={footY + 0.5} r="0.85" fill={INK} opacity="0.75" />
        ))}
      </g>
    </g>
  );
}

export default function CapybaraSprite({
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
}: CapybaraSpriteProps) {
  // id градієнтів і масок унікальні, щоб кілька спрайтів на сторінці не ділили одні
  const uid = useId().replace(/:/g, "");
  const furId = `capy-fur-${uid}`;
  const headId = `capy-head-${uid}`;
  const bodyClipId = `capy-body-${uid}`;
  const eyeClipId = `capy-eye-${uid}`;
  const poolClipId = `capy-pool-${uid}`;

  const animate = !still;
  // Чим молодша, тим більша голова й очі відносно тіла — так виглядають малюки
  const baby = 1 - Math.min(1, Math.max(0, growth));
  const headScale = 1 + 0.32 * baby;
  const eyeScale = 1 + 0.3 * baby;
  const standing = !asleep && !bathing && !studying && !carried;
  const legMotion: LegProps["motion"] = !animate ? undefined : carried ? "dangle" : stepping ? "step" : undefined;
  // Коли стоїть і нічим не зайнята — роззирається, поводить носом, тремтить вусами
  const idle = animate && standing && !stepping && !chewing && !squatting && !lookingUp && !hopping;

  // Поза всього тіла: лягти, сісти, присісти, зануритися у воду
  const pose = bathing
    ? "translate(0 19)"
    : asleep
      ? "translate(0 13)"
      : studying
        ? "translate(0 15) rotate(-18 22 48)"
        : squatting
          ? "translate(0 5) rotate(-5 20 50)"
          : undefined;

  // Голова: задирається до неба, опускається до лап уві сні, до книжки на уроці, понуро — від суму
  const headPose = lookingUp
    ? `rotate(-24 ${NECK.x} ${NECK.y})`
    : asleep
      ? `rotate(20 ${NECK.x} ${NECK.y}) translate(0 5)`
      : studying
        ? `rotate(30 ${NECK.x} ${NECK.y})`
        : sad
          ? `rotate(9 ${NECK.x} ${NECK.y})`
          : chewing && grass
            ? `rotate(6 ${NECK.x} ${NECK.y})`
            : undefined;

  const earPose = carried ? "rotate(-38deg)" : sad ? "rotate(32deg)" : undefined;
  // Повіка: 0 — око відкрите, 1 — закрите
  const lid = asleep ? 1 : sad || studying ? 0.5 : 0;
  const happyEyes = petted && !asleep;
  const bigEyes = excited || carried;

  const svgStyle = {
    "--step": fast ? "0.34s" : "0.62s",
    "--stride": fast ? "30deg" : "21deg",
  } as CSSProperties;

  const legs = (far: boolean) => {
    const fill = far ? FUR_FAR : FUR_DARK;
    // Посадка за партою: задні лапи підібрані під себе, передні — на книжці
    if (studying) {
      return far ? (
        <Leg hipX={63} hipY={43} thigh={9} shin={9} thighW={6} shinW={4.6} toes={4} fill={fill} pose={[-30, 40]} />
      ) : (
        <>
          <ellipse cx="27" cy="42" rx="12" ry="8.5" fill={FUR_DARK} />
          <Leg hipX={56} hipY={43} thigh={9} shin={9} thighW={7} shinW={5} toes={4} fill={fill} pose={[-22, 34]} />
        </>
      );
    }
    if (asleep) {
      return far ? null : (
        <>
          <ellipse cx="30" cy="41" rx="10" ry="6.5" fill={FUR_DARK} opacity="0.85" />
          <path d="M58 47 C66 45 78 46 86 48.5 C86 51 66 52 58 50.5 Z" fill={FUR_DARK} />
          <path d="M84 47.6 q2.6 0.8 2.4 2.8 q-1.6 0.2 -3 -0.4" fill={SKIN} />
        </>
      );
    }
    if (bathing) return null;
    const squat: Record<"hind" | "front", [number, number] | undefined> = squatting
      ? { hind: [-28, 52], front: undefined }
      : { hind: undefined, front: undefined };
    return far ? (
      <>
        <Leg hipX={33} hipY={42} thigh={10} shin={10} thighW={8} shinW={5} toes={3} fill={fill} offbeat motion={legMotion} pose={squat.hind} />
        <Leg hipX={63} hipY={43} thigh={9} shin={10} thighW={6} shinW={4.6} toes={4} fill={fill} motion={legMotion} />
      </>
    ) : (
      <>
        <Leg hipX={25} hipY={40} thigh={12} shin={10} thighW={12} shinW={5.6} toes={3} fill={fill} motion={legMotion} pose={squat.hind} />
        <Leg hipX={56} hipY={43} thigh={9} shin={10} thighW={7} shinW={5} toes={4} fill={fill} offbeat motion={legMotion} />
      </>
    );
  };

  const bodyMotion = animate && hopping ? "capy-hop" : animate && stepping ? "capy-bob" : undefined;

  return (
    <svg width={CAPY_W} height={CAPY_H} viewBox={`0 0 ${CAPY_W} ${CAPY_H}`} style={svgStyle} overflow="visible">
      <defs>
        {/* Спина темніша, живіт світліший — так тулуб читається об'ємним */}
        <linearGradient id={furId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6c4c31" />
          <stop offset="0.45" stopColor={FUR} />
          <stop offset="1" stopColor="#a98260" />
        </linearGradient>
        <linearGradient id={headId} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#7d5a3d" />
          <stop offset="0.55" stopColor={FUR} />
          <stop offset="1" stopColor="#9f7a58" />
        </linearGradient>
        <clipPath id={bodyClipId}>
          <path d="M16 36 C15 22 27 15 45 15 C56 15 63 17 67 22 L71 34 C70 45 61 50 44 50 C28 50 17 47 16 36 Z" />
        </clipPath>
        <clipPath id={eyeClipId}>
          <circle cx="80.4" cy="16.6" r="3.2" />
        </clipPath>
        <clipPath id={poolClipId}>
          <ellipse cx="49.5" cy="59" rx="49" ry="11.5" />
        </clipPath>
      </defs>

      {/* Тінь на землі: під час стрибка стискається й блідне */}
      {!bathing && !carried && <ellipse className={animate && hopping ? "capy-shadow-hop" : undefined} cx="46" cy="64.6" rx="31" ry="2.6" fill="#000" opacity="0.28" />}

      <g className={bodyMotion}>
        <g transform={pose}>
          {/* Дальні лапи темніші — так читається глибина */}
          {legs(true)}

          <g className={animate && stepping && !hopping ? "capy-sway" : undefined}>
            {/* Тулуб-бочка з високим заокругленим задом і шиєю, що переходить у голову */}
            <g className={animate && !carried ? (asleep ? "capy-breathe capy-breathe--slow" : "capy-breathe") : undefined}>
              <path d="M16 36 C15 22 27 15 45 15 C56 15 63 17 67 22 L71 34 C70 45 61 50 44 50 C28 50 17 47 16 36 Z" fill={`url(#${furId})`} />

              <g clipPath={`url(#${bodyClipId})`}>
                {/* Світлий живіт */}
                <ellipse cx="44" cy="51" rx="27" ry="8" fill={BELLY} opacity="0.75" />
                {/* Відблиск на крупі */}
                <path d="M22 26 C25 20 32 17.5 40 17.2" stroke={FUR_LIGHT} strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.55" />
              </g>

              {/* Шерсть: штрихи різної довжини йдуть за формою тіла */}
              <g stroke={FUR_DARK} strokeLinecap="round" fill="none" opacity="0.75">
                <path d="M24 22 q3 -2.4 6.4 -2" strokeWidth="0.9" />
                <path d="M34 19 q3 -2 6 -1.6" strokeWidth="0.9" />
                <path d="M45 18.6 q3 -1.6 5.6 -0.8" strokeWidth="0.9" />
                <path d="M19.5 30 q2.6 -2.6 5.6 -2.6" strokeWidth="0.8" />
                <path d="M29 27 q3 -2 6 -1.6" strokeWidth="0.8" />
                <path d="M40 25.5 q2.4 -1.6 5 -1.2" strokeWidth="0.8" />
                <path d="M51 25 q2.4 -1.4 4.6 -0.6" strokeWidth="0.8" />
                <path d="M19 39 q2.2 -2 4.6 -2.2" strokeWidth="0.7" />
                <path d="M27 35 q2.6 -1.8 5 -1.4" strokeWidth="0.7" />
                <path d="M37 33.5 q2.2 -1.4 4.4 -1" strokeWidth="0.7" />
                <path d="M47 32.5 q2.2 -1.2 4.2 -0.6" strokeWidth="0.7" />
                <path d="M57 31 q1.8 -1 3.6 -0.4" strokeWidth="0.7" />
                <path d="M32 42 q2 -1.2 4 -1" strokeWidth="0.6" />
                <path d="M44 41 q2 -1 4 -0.6" strokeWidth="0.6" />
              </g>

              {/* Пасма на загривку */}
              <g stroke="#5e412a" strokeWidth="1" strokeLinecap="round" fill="none">
                <path d="M57 17.4 q1.6 -2.6 3.6 -2.8" />
                <path d="M60.5 18.2 q1.8 -2.4 3.8 -2.2" />
                <path d="M54 17 q1.2 -2.4 3 -3" />
              </g>
            </g>

            {/* Голова повертається від шиї. У малюка вона більша */}
            <g transform={headPose}>
              <g transform={baby ? `translate(${NECK.x} ${NECK.y}) scale(${headScale}) translate(${-NECK.x} ${-NECK.y})` : undefined}>
              <g className={animate && stepping && !hopping ? "capy-nod" : idle ? "critter-look" : undefined}>
                {/* Дальнє вухо визирає з-за голови */}
                <g style={{ transformBox: "view-box", transformOrigin: "73px 11px", transform: earPose }}>
                  <g className={animate && !asleep && !carried && !sad ? "critter-ear" : undefined} style={{ animationDelay: "-3.1s" }}>
                    <ellipse cx="73" cy="8.6" rx="3.6" ry="3.4" fill={FUR_FAR} />
                  </g>
                </g>

                {/* Голова: широка, з тупою «прямокутною» мордою */}
                <path
                  d="M62.25 19.5 C62.25 11.25 69 8.25 77.25 9 C84 9.6 89.25 12.75 93.75 18 C96.9 21.75 96.9 28.5 93 31.2 C89.25 33.9 79.5 34.8 72.75 33.6 C66 32.4 62.25 27 62.25 19.5 Z"
                  fill={`url(#${headId})`}
                />
                {/* Світла лінія по спинці носа і тінь під виличкою */}
                <path d="M84 11.6 C88.5 13.4 93 17 95 21.4" stroke={FUR_LIGHT} strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.65" />
                <path d="M70 30.5 C74 32.4 80 32.8 84 32" stroke={FUR_DARK} strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.5" />

                {/* Щока: надувається, коли жує, піднімається, коли задоволена */}
                <g className={animate && chewing ? "capy-cheek" : undefined} style={petted ? { transform: "translateY(-1.2px)" } : undefined}>
                  <ellipse cx="82" cy="25.6" rx="5.6" ry="4" fill={FUR_LIGHT} opacity="0.45" />
                  <ellipse cx="82.4" cy="25" rx={petted ? 3.8 : 3.2} ry={petted ? 2.3 : 1.9} fill={BLUSH} opacity={petted ? 0.8 : 0.5} />
                </g>

                {/* Нижня щелепа ходить, коли жує */}
                <g className={animate && chewing ? "capy-jaw" : undefined}>
                  <path d="M79 31.6 C83 34.4 89.4 34 93 30.6 C92.6 33.6 87 36 80.4 34 Z" fill={FUR_DARK} />
                  {grass && (
                    <g stroke="#4ca64c" strokeWidth="1.5" strokeLinecap="round" fill="none">
                      <path d="M91 32.6 q2 4 0.6 8" />
                      <path d="M91.6 32.4 q3.6 2.6 5 6.6" />
                      <path d="M90.4 32.8 q-1.6 3.4 -0.6 7" />
                    </g>
                  )}
                </g>

                {/* Ніс: велика темна подушечка з двома ніздрями */}
                <ellipse cx="92.6" cy="21.8" rx="3.8" ry="3.2" fill={SKIN} />
                <g className={idle ? "capy-sniff" : undefined}>
                  <ellipse cx="94.2" cy="20.8" rx="1.15" ry="0.75" fill={INK} />
                  <ellipse cx="91.4" cy="21.4" rx="0.8" ry="0.55" fill={INK} opacity="0.7" />
                </g>
                <path d="M93.4 24.8 v2.6" stroke={INK} strokeWidth="0.7" strokeLinecap="round" />
                {/* Ротик: усміхнений, а коли сумно — кутиком вниз */}
                <path d={sad ? "M93.4 29.4 q-2 -1.4 -4.4 0.2" : "M93.4 27.4 q-1.6 1.6 -4.2 1.2"} stroke={INK} strokeWidth="0.85" strokeLinecap="round" fill="none" />

                {/* Вуса: ближні довші, дальні блідіші */}
                <g className={idle || chewing ? "capy-whisker" : undefined} stroke={INK} strokeLinecap="round" fill="none">
                  <g strokeWidth="0.45" opacity="0.6">
                    <path d="M89 25 q4 -1.6 8.6 -2.4" />
                    <path d="M89 26 q4.4 -0.4 9 0" />
                    <path d="M89 27 q4 0.8 8.4 2.2" />
                    <path d="M89.4 28 q3.4 1.6 7 3.6" />
                  </g>
                  <g strokeWidth="0.35" opacity="0.3">
                    <path d="M91 24.4 q3 -1.8 6.4 -3.4" />
                    <path d="M91 25.6 q3.2 -0.6 6.6 -1" />
                    <path d="M91 26.8 q3 0.6 6.2 1.4" />
                  </g>
                </g>

                {/* Брова над оком */}
                <path d={sad ? "M77 12.4 q3 -0.4 6 1.6" : "M77 12.6 q3 -1.6 6 -0.6"} stroke={FUR_DARK} strokeWidth="0.9" strokeLinecap="round" fill="none" opacity="0.8" />

                {/* Око високо на голові: райдужка, зіниця, два відблиски й повіка. У малюка більше */}
                <g transform={baby ? `translate(80.4 16.6) scale(${eyeScale}) translate(-80.4 -16.6)` : undefined}>
                {happyEyes ? (
                  <path d="M77.6 17.6 q2.8 -3.2 5.6 0" stroke={INK} strokeWidth="1.3" strokeLinecap="round" fill="none" />
                ) : squinting ? (
                  <path d="M78.6 14.8 l3.4 1.9 l-3.4 1.9" stroke={INK} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                ) : (
                  <g>
                    <circle cx="80.4" cy="16.6" r="3.2" fill="#4a2c17" />
                    <circle cx="80.7" cy="16.6" r={bigEyes ? 2.3 : 1.9} fill="#120b06" />
                    <circle cx="81.6" cy="15.3" r="0.95" fill="#fff" />
                    <circle cx="79.4" cy="17.9" r="0.45" fill="#fff" opacity="0.8" />
                    <g clipPath={`url(#${eyeClipId})`}>
                      <rect
                        className={animate && lid === 0 ? "capy-blink" : undefined}
                        x="76.8"
                        y="13.2"
                        width="7.2"
                        height="7"
                        fill="#7a573a"
                        style={{ transformBox: "fill-box", transformOrigin: "center top", transform: `scaleY(${lid})` }}
                      />
                    </g>
                    <circle cx="80.4" cy="16.6" r="3.2" fill="none" stroke={INK} strokeWidth="0.5" opacity="0.6" />
                    {asleep && <path d="M77.4 18.4 q3 1.8 6 0" stroke={INK} strokeWidth="0.9" strokeLinecap="round" fill="none" />}
                  </g>
                )}
                </g>

                {/* Пухнастий чубчик, поки маленька */}
                {baby > 0.3 && (
                  <g stroke={FUR_DARK} strokeWidth="1.1" strokeLinecap="round" fill="none" opacity={Math.min(1, (baby - 0.3) * 2.5)}>
                    <path d="M73 10 q-1 -3.4 1.4 -5.4" />
                    <path d="M75.6 9.6 q0.4 -3.6 3.4 -4.6" />
                    <path d="M78 10.2 q1.6 -2.8 4.6 -2.8" />
                  </g>
                )}

                {/* Окуляри відмінника */}
                {studying && (
                  <g stroke="#2b2b2b" strokeWidth="0.8" fill="#dff1ff" fillOpacity="0.25">
                    <circle cx="80.6" cy="16.8" r="4" />
                    <path d="M76.6 16.4 L70 14.6" fill="none" />
                  </g>
                )}

                {/* Ближнє вухо з рожевою серединкою */}
                <g style={{ transformBox: "view-box", transformOrigin: "67px 13px", transform: earPose }}>
                  <g className={animate && !asleep && !carried && !sad ? "critter-ear" : undefined}>
                    <ellipse cx="67.4" cy="10.6" rx="4.4" ry="4.1" fill={FUR_DARK} />
                    <ellipse cx="67.8" cy="11.1" rx="2.2" ry="2" fill="#c98f7a" />
                  </g>
                </g>

                {bathing && (
                  <g className={animate ? "capy-wobble" : undefined}>
                    <circle cx="78" cy="4.4" r="4.6" fill="#f59027" />
                    <circle cx="76.4" cy="3" r="1.3" fill="#ffb45c" />
                    <path d="M78.2 0 q3 -2.4 5.4 -0.8 q-2 2.4 -5.4 0.8" fill="#4ca64c" />
                  </g>
                )}
              </g>
              </g>
            </g>
          </g>

          {/* Ближні лапи поверх тулуба, задня товща — це стегно */}
          {legs(false)}

        </g>
      </g>

      {/* Розгорнута книжка перед капібарою на уроці */}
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
          <g clipPath={`url(#${poolClipId})`}>
            <g className={animate ? "capy-wave" : undefined}>
              <path
                d="M-12 52 q3 -2.4 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 V72 H-12 Z"
                fill="#4f9fdc"
                opacity="0.92"
              />
              <path d="M-12 55.4 q3 -1.8 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0" stroke="#bfe3ff" strokeWidth="0.8" fill="none" opacity="0.7" />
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

/** Яйце капібари, з якого все починається. cracking — по ньому йде тріщина */
export function CapybaraEgg({ cracking }: { cracking?: boolean }) {
  const id = `capy-egg-${useId().replace(/:/g, "")}`;
  return (
    <svg width={EGG_W} height={EGG_H} viewBox={`0 0 ${EGG_W} ${EGG_H}`} overflow="visible">
      <EggDefs id={id} />
      <ellipse cx="18" cy="42" rx="13" ry="2.2" fill="#000" opacity="0.28" />
      <path d="M18 2 C8 2 3 16 3 26 C3 35 9.5 41 18 41 C26.5 41 33 35 33 26 C33 16 28 2 18 2 Z" fill={`url(#${id})`} stroke="#c9a77a" strokeWidth="0.8" />
      {EGG_SPOTS.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={FUR} opacity="0.45" />
      ))}
      <ellipse cx="11" cy="12" rx="2.6" ry="4.6" fill="#fff" opacity="0.7" transform="rotate(20 11 12)" />
      {cracking && <path d={`M3 24 ${CRACK} L33 24`} stroke={FUR_DARK} strokeWidth="1.2" strokeLinejoin="round" fill="none" />}
    </svg>
  );
}

/** Шкаралупа після вилуплення: нижня половинка стоїть, верхня лежить поруч */
export function CapybaraEggShell() {
  const id = `capy-shell-${useId().replace(/:/g, "")}`;
  return (
    <svg width={EGG_W + 30} height={EGG_H} viewBox={`0 0 ${EGG_W + 30} ${EGG_H}`} overflow="visible">
      <EggDefs id={id} />
      <path d={`M3 24 ${CRACK} L33 24 C33 35 26.5 41 18 41 C9.5 41 3 35 3 24 Z`} fill={`url(#${id})`} stroke="#c9a77a" strokeWidth="0.8" />
      <path d="M5 22 C10 26 26 26 31 22" fill="#e9d2ad" opacity="0.8" />
      <g transform="translate(52 36) rotate(110)">
        <path d={`M5 22 C5 10 10 2 18 2 C26 2 31 10 31 22 L26 25 L22 21 L18 25 L14 21 L10 25 Z`} fill={`url(#${id})`} stroke="#c9a77a" strokeWidth="0.8" transform="translate(-18 -14)" />
      </g>
    </svg>
  );
}
