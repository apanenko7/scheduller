// Без "use client": GROUND_H потрібен і серверній сторінці для відступу знизу

/** Висота смуги внизу сторінки, де живе тваринка: розклад над нею не ховається */
export const GROUND_H = 100;

export interface Ground {
  id: string;
  emoji: string;
  name: string;
  /** CSS-фон смуги */
  background: string;
}

/*
 * Фони — мультяшні SVG-сцени 400×100, що повторюються по горизонталі.
 * Усі хвилі періодичні на 400, а дрібниці не заходять за край плитки, тож стику не видно.
 * Випадковість із зерном: сцена однакова на сервері й у браузері.
 */
const W = 400;
const H = 100;

const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const n = (value: number) => Math.round(value * 10) / 10;

/** Хвиля, періодична на ширині плитки: k — скільки горбів на 400 px */
const wave = (base: number, amp: number, k: number, phase = 0) => (x: number) => base + amp * Math.sin((2 * Math.PI * k * x) / W + phase);

/** Шар від кривої до низу плитки */
const layer = (edge: (x: number) => number, fill: string, step = 8) => {
  let d = `M0 ${n(edge(0))}`;
  for (let x = step; x <= W; x += step) d += ` L${x} ${n(edge(x))}`;
  return `<path d='${d} V${H} H0Z' fill='${fill}'/>`;
};

/** Гострі травинки вздовж кривої */
const blades = (edge: (x: number) => number, colors: string[], rnd: () => number, step = 5, height = 9) => {
  let out = "";
  for (let x = 0; x < W; x += step) {
    const y = edge(x + step / 2);
    const h = height * (0.5 + rnd());
    const lean = (rnd() - 0.5) * 5;
    out += `<path d='M${x} ${n(y + 2)} Q${n(x + step / 2 + lean / 2)} ${n(y - h / 2)} ${n(x + step / 2 + lean)} ${n(y - h)} Q${n(x + step / 2 + 1)} ${n(y - h / 2)} ${x + step + 1} ${n(y + 2)}Z' fill='${colors[Math.floor(rnd() * colors.length)]}'/>`;
  }
  return out;
};

/** Пучки трави всередині шару */
const tufts = (count: number, top: number, bottom: number, color: string, rnd: () => number) => {
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = 12 + rnd() * (W - 24);
    const y = top + rnd() * (bottom - top);
    out += `<path d='M${n(x - 4)} ${n(y)} L${n(x - 3)} ${n(y - 6)} L${n(x - 1)} ${n(y)} M${n(x - 1)} ${n(y)} L${n(x)} ${n(y - 8)} L${n(x + 1)} ${n(y)} M${n(x + 1)} ${n(y)} L${n(x + 3)} ${n(y - 5)} L${n(x + 4)} ${n(y)}' fill='${color}'/>`;
  }
  return out;
};

const pebble = (x: number, y: number, r: number, base: string, light: string) =>
  `<ellipse cx='${n(x)}' cy='${n(y + r * 0.3)}' rx='${n(r * 1.3)}' ry='${n(r * 0.5)}' fill='#000' opacity='.15'/>` +
  `<ellipse cx='${n(x)}' cy='${n(y)}' rx='${n(r * 1.2)}' ry='${n(r * 0.8)}' fill='${base}'/>` +
  `<ellipse cx='${n(x - r * 0.35)}' cy='${n(y - r * 0.3)}' rx='${n(r * 0.45)}' ry='${n(r * 0.25)}' fill='${light}'/>`;

const svg = (defs: string, body: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}'><defs>${defs}</defs>${body}</svg>`)}") 0 0 / auto 100% repeat-x`;

const vertical = (id: string, stops: [number, string][]) =>
  `<linearGradient id='${id}' x1='0' y1='0' x2='0' y2='1'>${stops.map(([offset, color]) => `<stop offset='${offset}' stop-color='${color}'/>`).join("")}</linearGradient>`;

/* ---------- Трава й луг ---------- */

const grassEdge = wave(30, 3, 3, 0.6);

const grassBase = (rnd: () => number) =>
  layer(wave(22, 6, 2), "#4f9d3a") +
  blades(wave(22, 6, 2), ["#4f9d3a", "#458f33"], rnd, 7, 7) +
  layer(grassEdge, "url(#grass)") +
  blades(grassEdge, ["#7fd25a", "#6cc24a", "#8ddf66", "#5fb43f"], rnd) +
  `<path d='M0 ${H - 14} H${W} V${H} H0Z' fill='#2f6f27' opacity='.35'/>` +
  tufts(26, 44, 92, "#3d8a2f", rnd) +
  tufts(14, 40, 80, "#9be27a", rnd);

const grassDefs = vertical("grass", [
  [0, "#79cf55"],
  [0.6, "#5bb240"],
  [1, "#3f8f30"],
]);

const grass = () => {
  const rnd = random(7);
  let body = grassBase(rnd);
  for (let i = 0; i < 4; i++) body += pebble(30 + rnd() * 340, 60 + rnd() * 30, 3 + rnd() * 3, "#9aa0a6", "#d5d9dd");
  return svg(grassDefs, body);
};

const daisy = (x: number, y: number, r: number) => {
  let petals = "";
  for (let i = 0; i < 8; i++) petals += `<ellipse cx='${n(x)}' cy='${n(y - r)}' rx='${n(r * 0.38)}' ry='${n(r * 0.75)}' fill='#fff' transform='rotate(${i * 45} ${n(x)} ${n(y)})'/>`;
  return petals + `<circle cx='${n(x)}' cy='${n(y)}' r='${n(r * 0.45)}' fill='#f6c026'/><circle cx='${n(x - r * 0.12)}' cy='${n(y - r * 0.12)}' r='${n(r * 0.18)}' fill='#ffe27a'/>`;
};

const poppy = (x: number, y: number, r: number) =>
  `<circle cx='${n(x - r * 0.45)}' cy='${n(y)}' r='${n(r * 0.7)}' fill='#d92b2b'/><circle cx='${n(x + r * 0.45)}' cy='${n(y)}' r='${n(r * 0.7)}' fill='#d92b2b'/>` +
  `<circle cx='${n(x)}' cy='${n(y - r * 0.4)}' r='${n(r * 0.75)}' fill='#f04545'/><circle cx='${n(x)}' cy='${n(y)}' r='${n(r * 0.28)}' fill='#2b1b1b'/>`;

const bell = (x: number, y: number, r: number) =>
  `<path d='M${n(x - r)} ${n(y - r * 0.6)} Q${n(x)} ${n(y - r * 1.8)} ${n(x + r)} ${n(y - r * 0.6)} L${n(x + r * 0.9)} ${n(y + r * 0.4)} L${n(x + r * 0.45)} ${n(y)} L${n(x)} ${n(y + r * 0.5)} L${n(x - r * 0.45)} ${n(y)} L${n(x - r * 0.9)} ${n(y + r * 0.4)}Z' fill='#7b6cf0'/>` +
  `<path d='M${n(x - r * 0.4)} ${n(y - r * 0.9)} Q${n(x - r * 0.2)} ${n(y - r * 1.3)} ${n(x + r * 0.1)} ${n(y - r * 1.2)}' stroke='#b3aaff' stroke-width='1.2' fill='none'/>`;

const meadow = () => {
  const rnd = random(11);
  let body = grassBase(rnd);
  const flowers = [daisy, poppy, bell, daisy];
  for (let i = 0; i < 16; i++) {
    const x = 14 + (i / 16) * (W - 28) + rnd() * 12;
    const y = 30 + rnd() * 52;
    const stem = 8 + rnd() * 8;
    const r = 3.2 + rnd() * 2.2 + (y - 30) / 30;
    body += `<path d='M${n(x)} ${n(y + stem)} Q${n(x + 2)} ${n(y + stem / 2)} ${n(x)} ${n(y)}' stroke='#2f7a2a' stroke-width='1.4' fill='none'/>`;
    body += `<ellipse cx='${n(x + 3)}' cy='${n(y + stem * 0.6)}' rx='3' ry='1.3' fill='#3f9a34' transform='rotate(-30 ${n(x + 3)} ${n(y + stem * 0.6)})'/>`;
    body += flowers[i % flowers.length](x, y, r);
  }
  return svg(grassDefs, body);
};

/* ---------- Пляж ---------- */

const beach = () => {
  const rnd = random(23);
  const foam = wave(30, 2.5, 5);
  let body = `<rect width='${W}' height='34' fill='url(#sea)'/>`;
  for (let i = 0; i < 10; i++) {
    const x = 20 + rnd() * 360;
    const y = 6 + rnd() * 18;
    body += `<path d='M${n(x)} ${n(y)} q6 -3 12 0 q6 3 12 0' stroke='#bfeaff' stroke-width='1.4' fill='none' opacity='.8'/>`;
  }
  body += layer(wave(28, 2.5, 5, 1), "#e9fbff", 5);
  body += layer(foam, "#d8b26a", 5);
  body += layer(wave(36, 2, 4, 2), "url(#sand)", 5);
  for (let i = 0; i < 9; i++) {
    const x = 20 + rnd() * 340;
    const y = 50 + rnd() * 42;
    body += `<path d='M${n(x)} ${n(y)} q10 -4 20 0 t20 0' stroke='#d9ac5f' stroke-width='1.5' fill='none' opacity='.7'/>`;
  }
  // Ракушки
  for (let i = 0; i < 4; i++) {
    const x = 40 + i * 90 + rnd() * 30;
    const y = 58 + rnd() * 30;
    body += `<path d='M${n(x - 5)} ${n(y)} Q${n(x)} ${n(y - 9)} ${n(x + 5)} ${n(y)}Z' fill='#f7d9d0' stroke='#d79f8f' stroke-width='.8'/>`;
    body += `<path d='M${n(x)} ${n(y)} L${n(x)} ${n(y - 6)} M${n(x - 2.5)} ${n(y)} L${n(x - 1.5)} ${n(y - 5)} M${n(x + 2.5)} ${n(y)} L${n(x + 1.5)} ${n(y - 5)}' stroke='#d79f8f' stroke-width='.7'/>`;
  }
  // Морська зірка
  const star = (cx: number, cy: number, r: number) => {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      d += `${i ? "L" : "M"}${n(cx + rr * Math.cos(a))} ${n(cy + rr * Math.sin(a) * 0.7)}`;
    }
    return `<path d='${d}Z' fill='#f2775a' stroke='#c9533a' stroke-width='.8' stroke-linejoin='round'/><circle cx='${cx}' cy='${cy}' r='1' fill='#ffd2c4'/>`;
  };
  body += star(150, 78, 8) + star(330, 62, 6);
  for (let i = 0; i < 6; i++) body += pebble(20 + rnd() * 360, 55 + rnd() * 38, 1.5 + rnd() * 2, "#b59a7a", "#e8d9c4");
  const defs =
    vertical("sea", [
      [0, "#1f7fc7"],
      [0.7, "#38b2e6"],
      [1, "#7fd8f5"],
    ]) +
    vertical("sand", [
      [0, "#f3d48f"],
      [1, "#e2b260"],
    ]);
  return svg(defs, body);
};

/* ---------- Сніг ---------- */

const snow = () => {
  const rnd = random(31);
  let body = layer(wave(24, 7, 2, 1.2), "#dbe8f6");
  body += layer(wave(34, 5, 3), "url(#snow)");
  // Тіні під кучугурами
  for (let i = 0; i < 5; i++) {
    const x = 30 + i * 80 + rnd() * 20;
    body += `<ellipse cx='${n(x)}' cy='${n(62 + rnd() * 20)}' rx='${n(26 + rnd() * 14)}' ry='5' fill='#c4d7ec' opacity='.35'/>`;
  }
  for (let i = 0; i < 4; i++) {
    const x = 50 + i * 95 + rnd() * 20;
    const y = 58 + rnd() * 18;
    body += `<path d='M${n(x - 28)} ${n(y)} Q${n(x)} ${n(y - 18)} ${n(x + 28)} ${n(y)}Z' fill='#fdfeff'/>`;
  }
  // Сухі травинки з-під снігу
  for (let i = 0; i < 7; i++) {
    const x = 20 + rnd() * 360;
    const y = 40 + rnd() * 40;
    body += `<path d='M${n(x)} ${n(y)} l-2 -9 M${n(x)} ${n(y)} l1 -11 M${n(x)} ${n(y)} l4 -7' stroke='#9b7b4f' stroke-width='1.1' stroke-linecap='round'/>`;
    body += `<ellipse cx='${n(x)}' cy='${n(y)}' rx='5' ry='1.8' fill='#fff'/>`;
  }
  // Іскорки
  for (let i = 0; i < 16; i++) {
    const x = 10 + rnd() * 380;
    const y = 36 + rnd() * 60;
    const r = 1 + rnd() * 1.6;
    body += `<path d='M${n(x)} ${n(y - r * 2)} L${n(x + r / 3)} ${n(y)} L${n(x)} ${n(y + r * 2)} L${n(x - r / 3)} ${n(y)}Z M${n(x - r * 2)} ${n(y)} L${n(x)} ${n(y - r / 3)} L${n(x + r * 2)} ${n(y)} L${n(x)} ${n(y + r / 3)}Z' fill='${rnd() > 0.5 ? "#ffffff" : "#bfe1ff"}'/>`;
  }
  const defs = vertical("snow", [
    [0, "#ffffff"],
    [0.7, "#eef4fb"],
    [1, "#cddcee"],
  ]);
  return svg(defs, body);
};

/* ---------- Осінь ---------- */

const leaf = (x: number, y: number, size: number, angle: number, color: string, vein: string) =>
  `<g transform='rotate(${n(angle)} ${n(x)} ${n(y)})'>` +
  `<path d='M${n(x - size)} ${n(y)} Q${n(x - size * 0.2)} ${n(y - size * 0.75)} ${n(x + size)} ${n(y)} Q${n(x - size * 0.2)} ${n(y + size * 0.75)} ${n(x - size)} ${n(y)}Z' fill='${color}'/>` +
  `<path d='M${n(x - size * 1.3)} ${n(y)} L${n(x + size * 0.8)} ${n(y)}' stroke='${vein}' stroke-width='.8'/></g>`;

const maple = (x: number, y: number, s: number, angle: number, color: string) =>
  `<path transform='rotate(${n(angle)} ${n(x)} ${n(y)})' d='M${n(x)} ${n(y - s)} L${n(x + s * 0.3)} ${n(y - s * 0.4)} L${n(x + s)} ${n(y - s * 0.6)} L${n(x + s * 0.6)} ${n(y)} L${n(x + s * 0.8)} ${n(y + s * 0.4)} L${n(x + s * 0.1)} ${n(y + s * 0.3)} L${n(x)} ${n(y + s)} L${n(x - s * 0.1)} ${n(y + s * 0.3)} L${n(x - s * 0.8)} ${n(y + s * 0.4)} L${n(x - s * 0.6)} ${n(y)} L${n(x - s)} ${n(y - s * 0.6)} L${n(x - s * 0.3)} ${n(y - s * 0.4)}Z' fill='${color}' stroke-linejoin='round'/>`;

const autumn = () => {
  const rnd = random(47);
  const edge = wave(30, 3, 3, 2);
  let body = layer(wave(22, 5, 2), "#9c8a3f");
  body += blades(wave(22, 5, 2), ["#a89443", "#8f7d34"], rnd, 7, 8);
  body += layer(edge, "url(#soil)");
  body += blades(edge, ["#c8a24a", "#b8913c", "#d4b15a"], rnd, 6, 8);
  const colors: [string, string][] = [
    ["#e4572e", "#a83a1c"],
    ["#f3a712", "#b7790a"],
    ["#c0392b", "#7f2219"],
    ["#e0832b", "#9c5718"],
    ["#b5651d", "#7a4210"],
  ];
  for (let i = 0; i < 26; i++) {
    const [color, vein] = colors[Math.floor(rnd() * colors.length)];
    const x = 12 + rnd() * 376;
    const y = 40 + rnd() * 52;
    body += i % 3 ? leaf(x, y, 4 + rnd() * 3, rnd() * 360, color, vein) : maple(x, y, 5 + rnd() * 2, rnd() * 360, color);
  }
  // Жолуді
  for (let i = 0; i < 3; i++) {
    const x = 60 + i * 130 + rnd() * 30;
    const y = 70 + rnd() * 16;
    body += `<ellipse cx='${n(x)}' cy='${n(y + 2)}' rx='3.2' ry='4' fill='#a8692e'/><path d='M${n(x - 4)} ${n(y)} Q${n(x)} ${n(y - 5)} ${n(x + 4)} ${n(y)}Z' fill='#6b4421'/><path d='M${n(x)} ${n(y - 3)} l1 -2' stroke='#6b4421' stroke-width='1'/>`;
  }
  // Грибочки
  for (const [x, y] of [
    [110, 56],
    [290, 74],
  ]) {
    body += `<path d='M${x - 2} ${y} L${x - 2.5} ${y + 8} H${x + 2.5} L${x + 2} ${y}Z' fill='#f4ead7'/>`;
    body += `<path d='M${x - 8} ${y + 1} Q${x} ${y - 11} ${x + 8} ${y + 1}Z' fill='#d8322b'/><circle cx='${x - 3}' cy='${y - 3}' r='1.4' fill='#fff'/><circle cx='${x + 3}' cy='${y - 2}' r='1.1' fill='#fff'/><circle cx='${x}' cy='${y - 6}' r='1' fill='#fff'/>`;
  }
  const defs = vertical("soil", [
    [0, "#b08a3e"],
    [0.4, "#8a6433"],
    [1, "#5f4125"],
  ]);
  return svg(defs, body);
};

/* ---------- Дерев'яна підлога ---------- */

const wood = () => {
  const rnd = random(59);
  // Плінтус біля стіни, далі дошки: кожен ряд нижчий за наступний, так підлога «йде» до глядача
  let body = `<rect width='${W}' height='10' fill='#f3e6cc'/><rect y='8' width='${W}' height='3' fill='#c9b48c'/><rect y='11' width='${W}' height='4' fill='#000' opacity='.18'/>`;
  const rows = [10, 13, 17, 22, 27];
  // Довжини дошок у ряду дають у сумі рівно ширину плитки, тож шви на стику плиток збігаються
  const patterns = [
    [140, 120, 140],
    [100, 160, 140],
    [120, 130, 150],
    [160, 110, 130],
    [130, 150, 120],
  ];
  const tones = ["#c98a4b", "#b97a3d", "#d19556", "#bf8142"];
  let y = 11;
  rows.forEach((height, row) => {
    const offset = (row * 67) % W;
    let start = offset - W;
    const planks = patterns[row].map((length) => {
      const plank = { start, length, tone: tones[Math.floor(rnd() * tones.length)], grain: [rnd(), rnd()], knot: rnd() > 0.55 ? 0.2 + rnd() * 0.6 : null };
      start += length;
      return plank;
    });
    // Кожну дошку малюємо двічі: у плитці й зі зсувом на ширину, щоб вона продовжувалась через край
    for (const shift of [0, W]) {
      for (const plank of planks) {
        const left = plank.start + shift;
        const right = left + plank.length;
        if (right <= 0 || left >= W) continue;
        body += `<rect x='${left}' y='${y}' width='${plank.length}' height='${height}' fill='${plank.tone}'/>`;
        plank.grain.forEach((bend, g) => {
          const gy = y + height * (0.3 + g * 0.35);
          body += `<path d='M${left + 4} ${n(gy)} Q${n(left + plank.length / 2)} ${n(gy + (bend - 0.5) * 3)} ${right - 4} ${n(gy)}' stroke='#8f5a2a' stroke-width='.7' fill='none' opacity='.45'/>`;
        });
        if (plank.knot !== null) {
          body += `<ellipse cx='${n(left + plank.length * plank.knot)}' cy='${n(y + height / 2)}' rx='${n(height * 0.22)}' ry='${n(height * 0.15)}' fill='#7d4b22' opacity='.7'/>`;
        }
        body += `<rect x='${right - 1}' y='${y}' width='2' height='${height}' fill='#6b3f1d'/>`;
      }
    }
    body += `<rect y='${y}' width='${W}' height='1' fill='#ffe2b8' opacity='.35'/>`;
    y += height;
    body += `<rect y='${y - 1.5}' width='${W}' height='1.5' fill='#6b3f1d'/>`;
  });
  // Блиск лаку
  body += `<rect y='15' width='${W}' height='${H - 15}' fill='url(#shine)'/>`;
  const defs = vertical("shine", [
    [0, "rgba(255,255,255,0)"],
    [0.5, "rgba(255,255,255,0.12)"],
    [1, "rgba(0,0,0,0.12)"],
  ]);
  return svg(defs, body);
};

/* ---------- Місяць ---------- */

const crater = (x: number, y: number, r: number) =>
  `<ellipse cx='${n(x)}' cy='${n(y)}' rx='${n(r * 1.15)}' ry='${n(r * 0.5)}' fill='#d7dae0'/>` +
  `<ellipse cx='${n(x)}' cy='${n(y + r * 0.06)}' rx='${r}' ry='${n(r * 0.4)}' fill='#6f7480'/>` +
  `<ellipse cx='${n(x + r * 0.12)}' cy='${n(y + r * 0.12)}' rx='${n(r * 0.8)}' ry='${n(r * 0.28)}' fill='#8c919c'/>`;

const moon = () => {
  const rnd = random(71);
  let body = layer(wave(20, 6, 2, 0.4), "#6c7180");
  body += layer(wave(28, 3, 3, 1.5), "url(#dust)");
  const spots: [number, number, number][] = [
    [50, 48, 14],
    [165, 74, 20],
    [250, 44, 9],
    [330, 70, 15],
    [105, 86, 7],
    [290, 90, 6],
    [215, 58, 5],
    [370, 46, 6],
  ];
  for (const [x, y, r] of spots) body += crater(x, y, r);
  for (let i = 0; i < 7; i++) body += pebble(15 + rnd() * 370, 40 + rnd() * 55, 1.5 + rnd() * 2.5, "#8a8f99", "#d3d6dc");
  for (let i = 0; i < 40; i++) body += `<circle cx='${n(5 + rnd() * 390)}' cy='${n(34 + rnd() * 64)}' r='${n(0.5 + rnd() * 0.8)}' fill='${rnd() > 0.5 ? "#e6e8ec" : "#7a7f8a"}'/>`;
  const defs = vertical("dust", [
    [0, "#c9ccd3"],
    [0.6, "#a6aab4"],
    [1, "#878b96"],
  ]);
  return svg(defs, body);
};

export const GROUNDS: Ground[] = [
  { id: "grass", emoji: "🌿", name: "Трава", background: grass() },
  { id: "meadow", emoji: "🌼", name: "Луг", background: meadow() },
  { id: "sand", emoji: "🏖️", name: "Пляж", background: beach() },
  { id: "snow", emoji: "❄️", name: "Сніг", background: snow() },
  { id: "autumn", emoji: "🍂", name: "Осінь", background: autumn() },
  { id: "wood", emoji: "🪵", name: "Підлога", background: wood() },
  { id: "moon", emoji: "🌕", name: "Місяць", background: moon() },
  { id: "none", emoji: "🌌", name: "Без фону", background: "transparent" },
];
