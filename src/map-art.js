import { places, families, days } from "./data.js";
import { labelBounds, layoutMapLabels } from "./map-layout.js";

export const dayColors = [
  "#e2583e",
  "#ec982c",
  "#67a145",
  "#23978a",
  "#3973c0",
  "#8a5bc0",
  "#d6608a",
  "#5a6c7e",
];

export const dayColor = (day) => dayColors[(day - 1) % dayColors.length];

const LINE = "#5d4b3d";
const PAPER = "#f6eedc";
const PARK = "#d6e6b4";
const PARK_EDGE = "#bbd396";
const WATER = "#a3d5e2";
const WATER_EDGE = "#73b4c9";
const SHU = "#e2583e";
const AI = "#2f4c74";
const GOLD = "#f4de9e";
const GOLD_EDGE = "#d8b663";
const SKIN = "#f7d8bf";
const LEAF = ["#93c26f", "#a8cf7f", "#7cb066"];

const n = (value) => Math.round(value * 10) / 10;
const at = (x, y, body, scale = 1) =>
  `<g transform="translate(${n(x)} ${n(y)})${scale === 1 ? "" : ` scale(${scale})`}">${body}</g>`;

function random(seed) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

function box(x, y, w, h, d, [front, side, top]) {
  const dx = n(d * 0.62);
  const dy = n(d * -0.36);
  return `<path d="M${x} ${y}h${w}v${-h}h${-w}z" fill="${front}"/><path d="M${n(x + w)} ${y}l${dx} ${dy}v${-h}l${-dx} ${-dy}z" fill="${side}"/><path d="M${x} ${n(y - h)}h${w}l${dx} ${dy}h${-w}z" fill="${top}"/>`;
}

function panes(x, y, cols, rows, w, h, step, rise, fill) {
  let cells = "";
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++)
      cells += `<rect x="${n(x + col * step)}" y="${n(y + row * rise)}" width="${w}" height="${h}" rx="0.6"/>`;
  return `<g fill="${fill}" stroke="none">${cells}</g>`;
}

function tree(x, y, size = 7, tone = 0) {
  return at(
    x,
    y,
    `<path d="M0 0v${n(size * 0.9)}" stroke="#8b6b4d" stroke-width="1.8"/><circle cy="${n(-size * 0.25)}" r="${size}" fill="${LEAF[tone % 3]}" stroke="#6c9852" stroke-width="0.9"/><path d="M${n(-size * 0.5)} ${n(-size * 0.45)}q${n(size * 0.25)} ${n(-size * 0.45)} ${n(size * 0.7)} ${n(-size * 0.4)}" fill="none" stroke="#e1f0c6" stroke-width="1.2"/>`,
  );
}

function pine(x, y, scale = 1) {
  return at(
    x,
    y,
    `<path d="M0 8V-6M0 0L-6 -6M0 -3L5 -9" stroke="#7d5c42" stroke-width="1.8" fill="none"/><ellipse cx="-7" cy="-7" rx="7" ry="3.4" fill="#5f9064" stroke="#4c7752"/><ellipse cx="6" cy="-10" rx="6.5" ry="3.2" fill="#6c9d6c" stroke="#4c7752"/><ellipse cy="-15" rx="5.5" ry="3" fill="#78a874" stroke="#4c7752"/>`,
    scale,
  );
}

function azalea(x, y) {
  return at(
    x,
    y,
    `<g stroke="#d9819c" stroke-width="0.7"><circle cx="-3.5" r="3.6" fill="#f3a7bd"/><circle cx="3" cy="-1" r="4" fill="#f6b9cb"/><circle cy="-4" r="3.2" fill="#f19fb6"/></g>`,
  );
}

function lantern(x, y, color = SHU) {
  return at(
    x,
    y,
    `<path d="M0 -6v2" stroke="#3a302a"/><ellipse rx="3.2" ry="4.2" fill="${color}" stroke="#7a2e22" stroke-width="0.7"/><path d="M-2.2 -3.4h4.4M-2.2 3.4h4.4" stroke="#2f2925" stroke-width="1.4"/>`,
  );
}

function goldCloud(x, y, w) {
  const h = 12;
  return `<path d="M${n(x + h / 2)} ${y + h}H${n(x + w - h / 2)}A6 6 0 0 0 ${n(x + w - h / 2)} ${y}H${n(x + w * 0.78)}A9 9 0 0 0 ${n(x + w * 0.6)} ${y}H${n(x + w * 0.5)}A10 10 0 0 0 ${n(x + w * 0.3)} ${y}H${n(x + h / 2)}A6 6 0 0 0 ${n(x + h / 2)} ${y + h}Z" fill="${GOLD}" stroke="${GOLD_EDGE}" opacity="0.9"/>`;
}

function sticker(x, y, body) {
  return at(
    x,
    y,
    `<circle r="13" fill="#fffaf0" stroke="#e5d6b6" stroke-width="1.6"/>${body}`,
  );
}

function outline(d) {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+/g);
  const lines = [];
  let i = 0;
  let command = "";
  let x = 0;
  let y = 0;
  const next = () => Number(tokens[i++]);
  const add = (px, py) => {
    lines.at(-1).push([px, py]);
    x = px;
    y = py;
  };
  const curve = (controls, endX, endY) => {
    const xs = [x, ...controls.map(([cx]) => cx), endX];
    const ys = [y, ...controls.map(([, cy]) => cy), endY];
    const degree = xs.length - 1;
    const steps = Math.max(4, Math.ceil(Math.hypot(endX - x, endY - y) / 4));
    for (let k = 1; k <= steps; k++) {
      const t = k / steps;
      const weights =
        degree === 2
          ? [(1 - t) ** 2, 2 * (1 - t) * t, t ** 2]
          : [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3];
      add(
        weights.reduce((sum, w, j) => sum + w * xs[j], 0),
        weights.reduce((sum, w, j) => sum + w * ys[j], 0),
      );
    }
  };
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) command = tokens[i++];
    if (command === "M") {
      lines.push([]);
      add(next(), next());
      command = "L";
    } else if (command === "L") add(next(), next());
    else if (command === "H") add(next(), y);
    else if (command === "V") add(x, next());
    else if (command === "C")
      curve(
        [
          [next(), next()],
          [next(), next()],
        ],
        next(),
        next(),
      );
    else if (command === "Q") curve([[next(), next()]], next(), next());
    else if (command === "Z") add(...lines.at(-1)[0]);
    else throw new Error(`Unsupported path command "${command}" in ${d}`);
  }
  return lines;
}

const grown = (cell, by) => ({
  x0: cell.x0 - by,
  y0: cell.y0 - by,
  x1: cell.x1 + by,
  y1: cell.y1 + by,
});
const overlaps = (a, b) =>
  a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

function segmentHits([ax, ay], [bx, by], cell) {
  const dx = bx - ax;
  const dy = by - ay;
  let enter = 0;
  let leave = 1;
  for (const [p, q] of [
    [-dx, ax - cell.x0],
    [dx, cell.x1 - ax],
    [-dy, ay - cell.y0],
    [dy, cell.y1 - ay],
  ]) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    if (p < 0) enter = Math.max(enter, q / p);
    else leave = Math.min(leave, q / p);
    if (enter > leave) return false;
  }
  return true;
}

const bounds = (points) => {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return {
    x0: Math.min(...xs),
    y0: Math.min(...ys),
    x1: Math.max(...xs),
    y1: Math.max(...ys),
  };
};

function chunked(lines, size = 12) {
  const chunks = [];
  for (const line of lines)
    for (let k = 0; k < line.length - 1; k += size) {
      const points = line.slice(k, k + size + 1);
      chunks.push({ points, box: bounds(points) });
    }
  return chunks;
}

const crosses = (chunks, cell) =>
  chunks.some(
    ({ points, box }) =>
      box.x0 <= cell.x1 &&
      cell.x0 <= box.x1 &&
      box.y0 <= cell.y1 &&
      cell.y0 <= box.y1 &&
      points.some(
        (point, k) => k > 0 && segmentHits(points[k - 1], point, cell),
      ),
  );

function encloses(ring, [x, y]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      inside = !inside;
  }
  return inside;
}

const centre = (cell) => [(cell.x0 + cell.x1) / 2, (cell.y0 + cell.y1) / 2];

function shape(kind, d, pad = 0) {
  const lines = outline(d);
  return {
    kind,
    ring: lines[0],
    chunks: chunked(lines),
    pad,
    box: bounds(lines.flat()),
  };
}

const area = (d, pad) => shape("area", d, pad);
const band = (d, pad) => shape("band", d, pad);
const block = (x0, y0, x1, y1, pad = 0) => ({
  kind: "block",
  pad,
  box: { x0, y0, x1, y1 },
});
const oval = (cx, cy, rx, ry) => ({
  kind: "oval",
  pad: 0,
  cx,
  cy,
  rx,
  ry,
  box: { x0: cx - rx, y0: cy - ry, x1: cx + rx, y1: cy + ry },
});

function hits(obstacle, cell, margin) {
  const reach = margin + obstacle.pad;
  if (!overlaps(grown(cell, reach), obstacle.box)) return false;
  if (obstacle.kind === "block") return true;
  if (obstacle.kind === "oval") {
    const { cx, cy, rx, ry } = obstacle;
    const px = Math.min(Math.max(cx, cell.x0), cell.x1);
    const py = Math.min(Math.max(cy, cell.y0), cell.y1);
    return (
      ((px - cx) / (rx + reach)) ** 2 + ((py - cy) / (ry + reach)) ** 2 < 1
    );
  }
  if (crosses(obstacle.chunks, grown(cell, reach))) return true;
  return obstacle.kind === "area" && encloses(obstacle.ring, centre(cell));
}

function crossing([ax, ay], [bx, by], [cx, cy], [dx, dy]) {
  const det = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
  if (!det) return null;
  const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / det;
  const u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / det;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1
    ? [ax + t * (bx - ax), ay + t * (by - ay)]
    : null;
}

const defs = `<defs><pattern id="art-seigaiha" width="16" height="8" patternUnits="userSpaceOnUse"><g stroke="#ffffff" stroke-opacity="0.7" stroke-width="0.8">${[
  [8, 4],
  [0, 8],
  [16, 8],
  [8, 12],
]
  .map(
    ([cx, cy]) =>
      `<g transform="translate(${cx} ${cy})"><circle r="8" fill="${WATER}"/><circle r="5.4" fill="none"/><circle r="2.8" fill="none"/></g>`,
  )
  .join("")}</g></pattern></defs>`;

const COUNTRYSIDE =
  "M-5 -5H628C632 100 622 200 628 260C632 300 626 340 630 372C700 378 780 366 840 374C870 378 890 370 905 372V524H575V476C540 470 490 482 446 474C452 420 440 360 448 300C380 306 320 294 250 300C180 306 100 294 -5 302Z";
const MEADOW =
  "M575 705V537C592 521 627 516 659 521C711 528 753 516 809 519C851 521 877 515 905 509V705Z";
const PARK_RECTS = [[444, 420, 118, 104, 26]];
const RIVERS = [
  [
    "M640 396C590 402 540 400 500 396C470 393 440 392 410 400C370 410 330 432 290 446C250 460 210 462 170 456C130 450 80 444 20 441",
    20,
    { from: 10, to: 30 },
  ],
  [
    "M736 -4C738 50 744 100 754 140C762 175 766 210 766 250C766 290 760 320 742 345C722 370 690 390 640 396",
    9,
  ],
  [
    "M520 -4C516 50 520 110 540 160C560 210 588 262 608 310C618 336 626 366 633 392",
    11,
  ],
];
const ROADS = [
  "M664 114V372",
  "M700 114V372",
  "M628 120H846",
  "M628 242H860",
  "M256 304V686",
  "M150 480H300",
  "M180 600H570",
  "M512 512V686",
];
const ROAD_LANE = 9;
const HILLS = [
  [
    "M-5 54C14 30 40 16 70 18C100 20 112 40 132 38C156 36 170 12 200 12C230 12 244 34 266 32C290 30 302 10 330 10C358 10 372 30 392 30C414 30 430 18 455 20V70H-5Z",
    "#d2e3b4",
    "#b2cd92",
  ],
  [
    "M-5 76C16 60 40 52 64 54C88 56 100 68 120 66C144 64 156 48 182 48C208 48 220 64 242 62C266 60 278 46 304 46C330 46 342 62 364 60C386 58 400 48 425 48C440 48 450 52 455 54V92C410 96 360 88 310 92C260 96 210 88 160 92C110 96 60 88 -5 92Z",
    "#bcd69c",
    "#9fc07f",
  ],
  [
    "M520 40C534 22 552 10 576 10C600 10 610 26 630 24C650 22 662 6 688 6C714 6 724 24 744 22C766 20 778 8 802 8C828 8 838 24 858 22C878 20 890 12 905 12V54H520Z",
    "#d2e3b4",
    "#b2cd92",
  ],
  [
    "M508 56C524 40 542 32 564 34C586 36 596 46 612 44C632 42 642 28 666 28C690 28 700 44 720 42C740 40 752 28 774 28C798 28 810 42 830 40C850 38 866 30 905 30V64C860 66 800 58 740 62C680 66 620 58 560 62C540 63 522 60 508 58Z",
    "#bcd69c",
    "#9fc07f",
  ],
  [
    "M905 28V400C884 392 870 370 874 346C878 322 858 308 862 284C866 260 848 248 854 224C860 198 842 186 848 162C854 138 838 124 848 102C855 84 874 36 905 28Z",
    "#b8d498",
    "#98bb79",
  ],
  [
    "M455 195C461 173 479 157 499 159C515 161 521 173 529 175V197H455Z",
    "#bcd69c",
    "#9fc07f",
  ],
];
const CLOUDS = [
  [230, 30, 100],
  [718, 46, 100],
  [470, 140, 80],
  [500, 296, 80],
  [720, 448, 80],
  [836, 412, 62],
];

function region(d) {
  const { ring, chunks } = shape("area", d);
  const contains = (cell) => encloses(ring, centre(cell));
  const clearOfEdge = (cell, margin) => !crosses(chunks, grown(cell, margin));
  return {
    inside: (cell, margin) => contains(cell) && clearOfEdge(cell, margin),
    outside: (cell, margin) => !contains(cell) && clearOfEdge(cell, margin),
    near: (cell, distance) => !clearOfEdge(cell, distance),
  };
}

function lanes(start, end, size, gap, roads) {
  const edges = [
    start,
    ...roads.flatMap((road) => [road - ROAD_LANE / 2, road + ROAD_LANE / 2]),
    end,
  ];
  const spans = [];
  for (let k = 0; k < edges.length; k += 2) {
    const length = edges[k + 1] - edges[k];
    const count = Math.max(1, Math.round((length + gap) / (size + gap)));
    const cell = (length - gap * (count - 1)) / count;
    for (let j = 0; j < count; j++)
      spans.push([n(edges[k] + j * (cell + gap)), n(cell)]);
  }
  return spans;
}

function fit(cell, fits, gap, splits) {
  if (fits(cell)) return [cell];
  if (!splits) return [];
  const w = cell.x1 - cell.x0;
  const h = cell.y1 - cell.y0;
  const halves =
    w >= h
      ? [
          { ...cell, x1: cell.x0 + (w - gap) / 2 },
          { ...cell, x0: cell.x0 + (w + gap) / 2 },
        ]
      : [
          { ...cell, y1: cell.y0 + (h - gap) / 2 },
          { ...cell, y0: cell.y0 + (h + gap) / 2 },
        ];
  return halves.flatMap((half) => fit(half, fits, gap, splits - 1));
}

function cityBlocks(obstacles, countryside) {
  const rand = random(11);
  const cells = [];
  const fits = (cell) =>
    countryside.outside(cell, 4) &&
    !obstacles.some((obstacle) => hits(obstacle, cell, 2.5));
  const town = (x0, x1, y0, y1, w, h, roadsX, roadsY) => {
    for (const [y, height] of lanes(y0, y1, h, 5, roadsY))
      for (const [x, width] of lanes(x0, x1, w, 5, roadsX)) {
        const cell = { x0: x, y0: y, x1: x + width, y1: y + height };
        const roll = rand();
        if (roll < 0.05 || (countryside.near(cell, 16) && rand() < 0.25))
          continue;
        for (const piece of fit(cell, fits, 4, 2)) {
          const pw = n(piece.x1 - piece.x0);
          const ph = n(piece.y1 - piece.y0);
          if (pw < 8 || ph < 6) continue;
          cells.push(
            `<rect x="${n(piece.x0)}" y="${n(piece.y0)}" width="${pw}" height="${ph}" rx="${pw < 16 || ph < 12 ? 2 : 3}"${roll > 0.86 ? ' fill="#e8dab9"' : ""}/>`,
          );
        }
      }
  };
  town(638, 884, 42, 364, 26, 18, [664, 700], [120, 242]);
  town(150, 570, 309, 686, 28, 20, [256, 512], [480, 600]);
  return `<g fill="#ede1c5" stroke="#e1d1ae" stroke-width="0.8">${cells.join("")}</g>`;
}

const parks = `<path d="${COUNTRYSIDE}" fill="#e4edcb" stroke="#d3e2b2" stroke-width="1.2"/><g fill="${PARK}" stroke="${PARK_EDGE}">${PARK_RECTS.map(([x, y, w, h, r]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`).join("")}<path d="${MEADOW}"/></g>`;

function paddies(obstacles, countryside) {
  const rand = random(23);
  let fields = "";
  let rows = "";
  const fits = (cell) =>
    countryside.inside(cell, 4) &&
    !obstacles.some((obstacle) => hits(obstacle, cell, 2.5));
  for (const [y, h] of lanes(14, 686, 18, 5, []))
    for (const [x, w] of lanes(14, 886, 33, 4, [])) {
      const cell = { x0: x, y0: y, x1: x + w, y1: y + h };
      if (rand() < 0.08 || (countryside.near(cell, 14) && rand() < 0.25))
        continue;
      for (const piece of fit(cell, fits, 4, 1)) {
        const pw = n(piece.x1 - piece.x0);
        if (pw < 12) continue;
        fields += `<rect x="${n(piece.x0)}" y="${n(piece.y0)}" width="${pw}" height="${n(h)}" rx="2"/>`;
        for (let row = y + 4; row < y + h - 2; row += 4)
          rows += `M${n(piece.x0 + 3)} ${n(row)}h${n(pw - 6)}`;
      }
    }
  return `<g fill="#dbe9bd" stroke="#c4d79d" stroke-width="0.8">${fields}</g><path d="${rows}" stroke="#b5cf8c" stroke-width="0.7" stroke-dasharray="2 2"/>`;
}

const roads = `<path d="${ROADS.join("")}" fill="none" stroke="#fffaf0" stroke-width="3.6"/>`;

const heading = ([ax, ay], [bx, by]) => {
  const length = Math.hypot(bx - ax, by - ay);
  return [(bx - ax) / length, (by - ay) / length];
};

function bridges() {
  let decks = "";
  for (const road of ROADS) {
    const [path] = outline(road);
    for (const [d, width] of RIVERS) {
      const [water] = outline(d);
      for (let a = 1; a < path.length; a++)
        for (let b = 1; b < water.length; b++) {
          const point = crossing(path[a - 1], path[a], water[b - 1], water[b]);
          if (!point) continue;
          const [rx, ry] = heading(path[a - 1], path[a]);
          const [wx, wy] = heading(water[b - 1], water[b]);
          const half =
            (width + 12) / 2 / Math.max(0.5, Math.abs(rx * wy - ry * wx));
          const deck = `M${n(point[0] - rx * half)} ${n(point[1] - ry * half)}L${n(point[0] + rx * half)} ${n(point[1] + ry * half)}`;
          decks += `<path d="${deck}" stroke="#b7a98c" stroke-width="7.5"/><path d="${deck}" stroke="#f3ead6" stroke-width="5"/>`;
        }
    }
  }
  return decks;
}

const coast =
  "M-5 300C14 302 30 312 36 330C42 350 38 380 38 410C38 440 36 470 36 500C36 540 66 568 110 584C150 598 172 620 176 652C178 674 180 692 182 705H-5Z";

function along(d) {
  const [points] = outline(d);
  const lengths = [0];
  for (let i = 1; i < points.length; i++)
    lengths.push(
      lengths[i - 1] +
        Math.hypot(
          points[i][0] - points[i - 1][0],
          points[i][1] - points[i - 1][1],
        ),
    );
  const point = (s) => {
    const i = lengths.findIndex((length) => length >= s);
    if (i === -1) return points.at(-1);
    if (i === 0) return points[0];
    const t = (s - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
    return [
      points[i - 1][0] + t * (points[i][0] - points[i - 1][0]),
      points[i - 1][1] + t * (points[i][1] - points[i - 1][1]),
    ];
  };
  const slice = (from, to) =>
    [
      point(from),
      ...points.filter((_, i) => lengths[i] > from && lengths[i] < to),
      point(to),
    ]
      .map(([x, y], i) => `${i ? "L" : "M"}${n(x)} ${n(y)}`)
      .join("");
  return { points, lengths, length: lengths.at(-1), slice };
}

const FLARE_START = 40;
const FLARE_END = 48;
const ease = (u) => u * u * (3 - 2 * u);

function ribbon(d, width, flare, extra, color) {
  const { points, lengths, length } = along(d);
  const half = (s) => {
    let w = width;
    if (s < FLARE_START) w += (flare.from - width) * ease(1 - s / FLARE_START);
    if (length - s < FLARE_END)
      w += (flare.to - width) * ease(1 - (length - s) / FLARE_END);
    return (w + extra) / 2;
  };
  const left = [];
  const right = [];
  points.forEach(([x, y], i) => {
    const [ax, ay] = points[Math.max(0, i - 1)];
    const [bx, by] = points[Math.min(points.length - 1, i + 1)];
    const size = Math.hypot(bx - ax, by - ay);
    const nx = (ay - by) / size;
    const ny = (bx - ax) / size;
    const h = half(lengths[i]);
    left.push([x + nx * h, y + ny * h]);
    right.unshift([x - nx * h, y - ny * h]);
  });
  const outlinePath = [...left, ...right]
    .map(([x, y], i) => `${i ? "L" : "M"}${n(x)} ${n(y)}`)
    .join("");
  return `<path d="${outlinePath}Z" fill="${color}" stroke="none"/>`;
}

const riverLayer = (color, extra) =>
  RIVERS.map(([d, width, flare]) =>
    flare
      ? ribbon(d, width, flare, extra, color)
      : `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width + extra}"/>`,
  ).join("");

const riverHighlights = RIVERS.map(([d, width, flare]) => {
  const { length, slice } = along(d);
  return `<path d="${slice(flare ? FLARE_START : 0, length - (flare ? FLARE_END - 8 : 14))}" fill="none" stroke="#d3edf3" stroke-width="${n(width * 0.22)}" stroke-dasharray="14 20"/>`;
}).join("");

const waterways =
  riverLayer(PARK, 9) +
  `<path d="${coast}" fill="none" stroke="#f1e4c3" stroke-width="10"/>` +
  riverLayer(WATER_EDGE, 2) +
  `<path d="${coast}" fill="none" stroke="${WATER_EDGE}" stroke-width="3.2"/>` +
  riverLayer(WATER, 0) +
  riverHighlights +
  `<path d="${coast}" fill="url(#art-seigaiha)" stroke="none"/><path d="M140 632L174 632" stroke="#7d8a8f" stroke-width="7"/><path d="M140 632L174 632" stroke="#e3e8e9" stroke-width="4.6"/>`;

const hills =
  HILLS.map(
    ([d, fill, edge]) => `<path d="${d}" fill="${fill}" stroke="${edge}"/>`,
  ).join("") +
  `<path d="M260 34q8 -6 16 -2M380 34q9 -6 18 -2M300 80q8 -5 16 -2M600 40q9 -6 18 -2M780 38q8 -5 16 -2M876 150q-6 8 -2 16M868 270q-6 8 -2 16M480 180q6 -4 12 -1" fill="none" stroke="#8fb373" stroke-width="1.2"/>`;

const clouds = CLOUDS.map(([x, y, w]) => goldCloud(x, y, w)).join("");

const torii = (x, y, scale) =>
  at(
    x,
    y,
    `<path d="M-9 0V-19M9 0V-19" stroke="${SHU}" stroke-width="3.2"/><path d="M-12 -14H12" stroke="${SHU}" stroke-width="2.4"/><path d="M-15 -19Q0 -17.5 15 -19L15.5 -22.5Q0 -20.5 -15.5 -22.5Z" fill="${SHU}" stroke-width="0.8"/><path d="M-16 -22.6Q0 -20.6 16 -22.6" stroke="#2f2f2f" stroke-width="2.2" fill="none"/><path d="M-10.6 0H-7.4M7.4 0H10.6" stroke="#2f2f2f" stroke-width="2.4"/>`,
    scale,
  );

const ferrisWheel = (x, y, r, color, hub) => {
  let spokes = "";
  let cars = "";
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8;
    const px = n(x + Math.cos(angle) * r);
    const py = n(y + Math.sin(angle) * r);
    spokes += `M${x} ${y}L${px} ${py}`;
    cars += `<circle cx="${px}" cy="${py}" r="${n(r * 0.16)}" fill="${["#f6c443", "#7cc0d8", "#f19fb6", "#9cc56f"][i % 4]}" stroke-width="0.6"/>`;
  }
  return `<path d="M${n(x - r * 0.55)} ${hub}L${x} ${y}L${n(x + r * 0.55)} ${hub}" stroke="#9aa3a6" stroke-width="2" fill="none"/><path d="${spokes}" stroke="#c9cfd2" stroke-width="0.8"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${color}" stroke-width="2.2"/>${cars}<circle cx="${x}" cy="${y}" r="2" fill="${color}"/>`;
};

function pagoda(wood = "#b9794f") {
  let tiers = "";
  for (let i = 0; i < 5; i++) {
    const top = 26 - i * 13 - 8;
    const body = 22 - 3 * i;
    const eave = 42 - 5 * i;
    tiers += `<rect x="${n(-body / 2)}" y="${top}" width="${body}" height="8" fill="${wood}"/><rect x="${n(-body / 2 + 3)}" y="${top + 2}" width="${n(body - 6)}" height="3" fill="#f3e6cf" stroke="none"/><path d="M${n(-eave / 2)} ${top - 1}Q${n(-eave / 4)} ${top + 3} 0 ${top + 3}Q${n(eave / 4)} ${top + 3} ${n(eave / 2)} ${top - 1}L${n(body / 2 + 2)} ${top - 6}H${n(-body / 2 - 2)}Z" fill="#4e5960"/>`;
  }
  return `${tiers}<path d="M0 -38V-56" stroke="#9a7b45" stroke-width="2"/><path d="M-3 -44h6M-3 -48h6M-3 -52h6" stroke="#b8954f" stroke-width="1.4"/>`;
}

const GROUND_Y = 28;
const GROUND_RY = 11.5;
const ground = (rx = 46, plaza = false) =>
  `<ellipse cy="${GROUND_Y}" rx="${rx}" ry="${GROUND_RY}" fill="${plaza ? "#ebdfc2" : "#dbe8bf"}" stroke="${plaza ? "#d9c9a4" : "#c2d69f"}"/>`;

const landmarks = {
  kinkakuji() {
    const gold = ["#ecc04e", "#c9992f", "#f6d97e"];
    const roof = (y, half, rise) =>
      `<path d="M${-half} ${y}Q0 ${y + 2.5} ${half} ${y}L${half - 5} ${y - rise}H${-half + 5}Z" fill="#4d3f33"/><path d="M${-half} ${y}Q0 ${y + 2.5} ${half} ${y}" fill="none" stroke="#d8b45a" stroke-width="0.9"/>`;
    return (
      `<path d="M-40 18C-30 4 -16 -4 0 -4C16 -4 30 4 40 18Z" fill="#a8c98c" stroke="#86ad6c"/>` +
      `<ellipse cy="22" rx="40" ry="11" fill="${WATER}" stroke="${WATER_EDGE}"/>` +
      `<path d="M-9 17h18l-3 10h-12z" fill="#f6d97e" opacity="0.55" stroke="none"/><path d="M-30 25q4 -2 8 0M18 27q4 -2 8 0" fill="none" stroke="#d3edf3" stroke-width="1"/>` +
      pine(-32, 12, 0.75) +
      pine(31, 14, 0.7) +
      box(-14, 16, 28, 9, 8, ["#f2e7cf", "#d6c3a0", "#f6eedd"]) +
      `<path d="M-10 8v8M-5 8v8M0 8v8M5 8v8M10 8v8" stroke="#a48160" stroke-width="0.8"/>` +
      roof(8, 19, 5) +
      box(-12, 3, 24, 8, 7, gold) +
      `<path d="M-8 -4v6M-4 -4v6M4 -4v6M8 -4v6" stroke="#b8862a" stroke-width="0.7"/>` +
      roof(-5, 17, 5) +
      box(-8, -10, 16, 7, 6, gold) +
      `<path d="M-12 -17Q0 -15 12 -17L0 -26Z" fill="#4d3f33"/><path d="M0 -26v-2" stroke="#c9992f" stroke-width="1.4"/><path d="M-3 -29q3 -4 6 0q-3 1 -6 0z" fill="#ecc04e" stroke="#b8862a" stroke-width="0.6"/>`
    );
  },
  shinsaibashi() {
    return (
      `<path d="M-24 30L-9 -14H9L24 30Z" fill="#efe4cf" stroke="#d9c9a4"/>` +
      `<path d="M-28 28L-11 -12V-21L-28 4Z" fill="#f2c9a5"/><path d="M28 28L11 -12V-21L28 4Z" fill="#cfe0ea"/>` +
      `<path d="M-25 22l11 -26M-21 25l9 -21M25 22l-11 -26M21 25l-9 -21" stroke="#fffaf0" stroke-width="1.2"/>` +
      `<path d="M-28 4L-11 -21Q0 -26 11 -21L28 4Q0 -6 -28 4Z" fill="#e6f1f3" stroke="#b9cdd3"/><path d="M-22 -4Q0 -12 22 -4M-16 -13Q0 -19 16 -13" fill="none" stroke="#b9cdd3" stroke-width="0.8"/>` +
      `<path d="M-24 30V8M24 30V8" stroke="#8f9aa0" stroke-width="2.2"/>` +
      `<rect x="-25" y="-2" width="50" height="11" rx="2" fill="${SHU}" stroke="#b8452f"/><text y="6.2" text-anchor="middle" class="map-art-sign">心斎橋筋</text>` +
      lantern(-16, 15, "#f6c443") +
      lantern(16, 15, "#f6c443") +
      `<circle cx="-4" cy="22" r="2.2" fill="#f19fb6" stroke="none"/><circle cx="5" cy="19" r="2" fill="#7cc0d8" stroke="none"/>`
    );
  },
  denden() {
    return (
      ground(34, true) +
      box(-32, 28, 16, 30, 7, ["#f3d9b0", "#d6b98a", "#f8e6c6"]) +
      box(-15, 28, 16, 44, 7, ["#d9e3ee", "#b3c3d4", "#eef3f8"]) +
      box(2, 28, 15, 36, 7, ["#f2c6cf", "#d6a3ae", "#f8dde2"]) +
      box(18, 28, 13, 24, 6, ["#cfe6d2", "#a8cbae", "#e4f2e6"]) +
      panes(-12, -10, 2, 5, 3.5, 3, 6, 7, "#9cc1d6") +
      panes(5, 0, 2, 3, 3.5, 3, 6, 7, "#fff4d6") +
      `<rect x="-29" y="2" width="5" height="20" rx="1.5" fill="#f6c443"/><path d="M-26.5 5v3M-26.5 10v3M-26.5 15v3" stroke="${SHU}" stroke-width="1.6"/>` +
      `<rect x="13" y="-5" width="4.5" height="22" rx="1.5" fill="#7cc0d8"/><path d="M15.25 -2v3M15.25 4v3M15.25 10v3" stroke="#fffaf0" stroke-width="1.4"/>` +
      `<rect x="-13" y="-14" width="12" height="7" rx="1.5" fill="${AI}"/><path d="M-11 -11.5h7M-11 -9.5h4" stroke="#7cd3f0" stroke-width="0.9"/>` +
      `<path d="M-6 -24l-4 7h4l-3 6l7 -8h-4l3 -5z" fill="#f6c443" stroke="#c8962a" stroke-width="0.6"/>` +
      at(
        25,
        25,
        `<rect x="-3.5" y="-10" width="7" height="6" rx="1.5" fill="#dfe6e9"/><rect x="-4.5" y="-4" width="9" height="7" rx="1.5" fill="#c9d2d6"/><circle cx="-1.5" cy="-7" r="0.9" fill="#333" stroke="none"/><circle cx="1.5" cy="-7" r="0.9" fill="#333" stroke="none"/><path d="M0 -10v-2.5" stroke="${LINE}"/><circle cy="-13" r="1" fill="${SHU}"/>`,
      )
    );
  },
  zoo() {
    return (
      `<ellipse cy="22" rx="42" ry="12" fill="#cfe3a6" stroke="#b2cf86"/>` +
      tree(-34, 12, 7, 2) +
      tree(34, 0, 6, 0) +
      `<path d="M-15 12v10M-11 13v9M-6 13v9M-3 12v10" stroke="#c99a45" stroke-width="2"/><ellipse cx="-9" cy="9" rx="9" ry="5.5" fill="#f2c35a"/><path d="M-3 7L4 -24L8 -23L2 9Z" fill="#f2c35a"/><ellipse cx="7" cy="-26" rx="5" ry="3.2" fill="#f2c35a"/><path d="M5 -29v-3M8 -29v-3" stroke="#a5743e" stroke-width="1.2"/><g fill="#c98a3c" stroke="none"><circle cx="-12" cy="8" r="1.4"/><circle cx="-7" cy="10" r="1.3"/><circle cx="-4" cy="6" r="1.2"/><circle cx="2" cy="-6" r="1.1"/><circle cx="4" cy="-15" r="1.1"/></g><circle cx="8.5" cy="-26.5" r="0.8" fill="#333" stroke="none"/>` +
      `<path d="M12 19v6M16 20v5M21 20v5M25 19v6" stroke="#8d989e" stroke-width="3"/><ellipse cx="18" cy="15" rx="10" ry="7" fill="#aab4ba"/><circle cx="28" cy="11" r="6" fill="#aab4ba"/><ellipse cx="25" cy="11" rx="3.5" ry="4.5" fill="#c3cbd0"/><path d="M33 13q3 5 0 9q-2 1 -2 -1" fill="none" stroke="#aab4ba" stroke-width="2.6"/><circle cx="30" cy="9.5" r="0.8" fill="#333" stroke="none"/>` +
      `<path d="M-30 31h60" stroke="#b08a5a" stroke-width="1.3"/><path d="M-26 27v6M-18 28v6M-10 28v6M-2 28v6M6 28v6M14 28v6M22 27v6" stroke="#b08a5a" stroke-width="1.1"/>`
    );
  },
  harukas() {
    const glass = ["#b9d3e3", "#8fb0c6", "#e4eff5"];
    return (
      `<ellipse cy="28" rx="26" ry="9" fill="#ebdfc2" stroke="#d9c9a4"/>` +
      box(-14, 28, 26, 38, 10, glass) +
      box(-11, -10, 22, 34, 9, glass) +
      box(-8, -44, 18, 32, 8, glass) +
      `<path d="M-14 0h26M-14 10h26M-14 19h26M-11 -20h22M-11 -30h22M-8 -54h18M-8 -64h18" stroke="#d6e6ef" stroke-width="0.8"/><path d="M-1 -8v36M0 -42v32M1 -74v30" stroke="#d6e6ef" stroke-width="0.8"/>` +
      `<rect x="-8" y="-76" width="18" height="5" fill="#f3e3b0"/><path d="M-6 -79h14M-4 -79v-5h10v5" fill="none" stroke="#8a97a0" stroke-width="1"/>` +
      tree(-20, 30, 5, 1) +
      tree(22, 31, 5, 2)
    );
  },
  arashiyama() {
    const rand = random(5);
    let bamboo = "";
    for (let i = 0; i < 13; i++) {
      const x = n(-30 + i * 5 + (rand() - 0.5) * 2);
      const top = n(-24 - (i % 3) * 7 - rand() * 6);
      bamboo += `<path d="M${x} 24V${top}" stroke="#6f9f55" stroke-width="3.4"/><path d="M${x} 24V${top}" stroke="#97c674" stroke-width="1.5"/>`;
      for (let y = 17; y > top + 4; y -= 9)
        bamboo += `<path d="M${n(x - 1.7)} ${y}h3.4" stroke="#5f8c48" stroke-width="0.9"/>`;
    }
    let leaves = "";
    for (let i = 0; i < 18; i++) {
      const x = n(-34 + rand() * 68);
      const y = n(-42 + rand() * 26);
      leaves += `<ellipse cx="${x}" cy="${y}" rx="7" ry="2.6" transform="rotate(${Math.round(rand() * 180)} ${x} ${y})" fill="${LEAF[i % 3]}" stroke="#6c9852" stroke-width="0.6"/>`;
    }
    return (
      `<path d="M-58 26C-46 -8 -22 -40 4 -42C30 -44 50 -20 58 6V30H-58Z" fill="#a1c387" stroke="#80a96b"/><path d="M-38 -6C-28 -22 -12 -30 4 -30" fill="none" stroke="#8fb878" stroke-width="1.2"/>` +
      tree(-46, 12, 6, 2) +
      tree(48, 10, 6, 0) +
      `<path d="M-26 28Q-4 20 10 26T40 24" fill="none" stroke="#efe2c4" stroke-width="6"/>` +
      bamboo +
      leaves +
      at(
        -58,
        2,
        `<path d="M-9 0H9L6 4H-6Z" fill="#a8774f"/><path d="M-2 0V-5" stroke="${LINE}"/><circle cx="-2" cy="-7" r="2.2" fill="${SKIN}"/><path d="M-5.5 -8L-2 -10.8L1.5 -8Z" fill="#e2c98f"/><path d="M2 -2L10 4" stroke="#8b6b4d"/>`,
      )
    );
  },
  gion() {
    return (
      ground(50) +
      box(-50, 28, 18, 11, 9, ["#efdfc3", "#d3bd98", "#5f6b74"]) +
      box(30, 28, 18, 11, 9, ["#efdfc3", "#d3bd98", "#5f6b74"]) +
      pagoda() +
      lantern(-40, 10) +
      lantern(40, 10) +
      tree(-30, 32, 5, 2)
    );
  },
  kiyomizu() {
    return (
      `<path d="M-56 32C-34 22 -14 8 8 -6C24 -16 40 -28 58 -32V34H-56Z" fill="#a8c98c" stroke="#86ad6c"/>` +
      tree(46, -14, 7, 0) +
      tree(52, 10, 6, 2) +
      azalea(32, 24) +
      azalea(-48, 30) +
      `<path d="M-40 2V28M-34 2V28M-28 2V28M-22 2V28M-16 2V28M-10 2V28M-4 2V28M2 2V28" stroke="#8e6141" stroke-width="2"/><path d="M-42 9H4M-42 16H4M-42 23H4" stroke="#8e6141" stroke-width="1.3"/><path d="M-46 2H8L15.4 -2.3H-38.6Z" fill="#dcb68b"/>` +
      box(-34, 0, 38, 13, 15, ["#c58b5d", "#a46e48", "#c58b5d"]) +
      `<path d="M-30 -9h30M-30 -4h30" stroke="#8a5a3c" stroke-width="0.8"/><path d="M-44 -11Q-15 -6 14 -11L8.5 -25H-31Z" fill="#6f5b4b"/><path d="M14 -11L8.5 -25L20 -19Z" fill="#5b4a3d"/><path d="M-31 -25H8.5" stroke="#4a3b30" stroke-width="2"/>` +
      box(22, 10, 14, 9, 7, [SHU, "#b8452f", SHU]) +
      `<path d="M19 1H38L41 -2H22Z" fill="#4e5960"/>`
    );
  },
  "kyoto-station"() {
    return (
      ground(54, true) +
      box(-34, 26, 70, 26, 22, ["#cfe3ea", "#9dbcc8", "#eaf3f3"]) +
      `<path d="M-28 4v20M-22 4v20M-16 4v20M16 4v20M22 4v20M28 4v20M-34 11h70M-34 18h70" stroke="#9fb7c2" stroke-width="0.7"/><path d="M-11 26V9Q1 -1 13 9V26Z" fill="#b6d3de"/>` +
      box(-52, 26, 16, 12, 10, ["#f4efe4", "#d8d0c0", "#fbf8f0"]) +
      `<path d="M-47 14L-45.5 -22H-41.5L-40 14Z" fill="#fbf8f2"/><ellipse cx="-43.5" cy="-24" rx="7" ry="3.2" fill="#f4efe4"/><path d="M-50.5 -26h14v3h-14z" fill="${SHU}"/><path d="M-48 -27Q-43.5 -34 -39 -27Z" fill="#fbf8f2"/><path d="M-43.5 -31V-42" stroke="${SHU}" stroke-width="1.6"/>` +
      tree(46, 30, 6, 1)
    );
  },
  inari() {
    let tunnel = "";
    for (let k = 7; k >= 1; k--) {
      const t = k / 7;
      tunnel += torii(n(-14 + 40 * t), n(26 - 34 * t), n(0.95 - 0.5 * t));
    }
    return (
      `<path d="M-56 32C-42 6 -22 -22 2 -30C24 -36 44 -20 58 0V34H-56Z" fill="#a4c589" stroke="#83aa6a"/>` +
      tree(-40, 0, 7, 2) +
      tree(42, -8, 7, 0) +
      tree(50, 14, 6, 1) +
      `<path d="M-30 30Q-10 20 6 6T30 -12" fill="none" stroke="#efe2c4" stroke-width="7"/>` +
      tunnel +
      torii(-22, 30, 1.3) +
      at(
        38,
        26,
        `<path d="M5 -2C11 -4 12 -12 8 -15C10 -10 8 -6 4 -6" fill="#f6f1e6"/><path d="M-6 0C-8 -6 -6 -12 -2 -14L-3 -20L1 -16L4 -20L4 -13C7 -10 7 -4 5 0Z" fill="#f6f1e6"/><path d="M-4.5 -9H4" stroke="${SHU}" stroke-width="2.4"/><circle cx="-1" cy="-12" r="0.8" fill="#333" stroke="none"/>`,
      )
    );
  },
  umeda() {
    let floors = "";
    for (let y = 20; y > -36; y -= 6) floors += `M-30 ${y}h18M-6 ${y}h18`;
    return (
      ground(50, true) +
      box(-30, 26, 18, 64, 12, ["#b8cad7", "#8ea5b7", "#dfe8ee"]) +
      box(-6, 26, 18, 64, 12, ["#b8cad7", "#8ea5b7", "#dfe8ee"]) +
      `<path d="${floors}" stroke="#e2ebf1" stroke-width="0.8"/>` +
      box(-32, -35, 46, 7, 12, ["#e3ebef", "#b9c8d2", "#f4f8f9"]) +
      `<circle cx="-9" cy="-38.5" r="2.6" fill="#8fb8d4"/>` +
      box(16, 26, 22, 12, 10, ["#f1d6c4", "#d5b49e", "#f8e6da"]) +
      ferrisWheel(28, 0, 11, "#e04b3b", 14)
    );
  },
  castle() {
    const roof = (y, w, depth) => {
      const half = n(w / 2);
      const inset = n(w / 2 - 6);
      const dx = n(depth * 0.62);
      const dy = n(depth * 0.36);
      return `<path d="M${-half} ${y}Q${n(-w / 4)} ${y + 3} 0 ${y + 3}Q${n(w / 4)} ${y + 3} ${half} ${y}L${inset} ${y - 7}H${-inset}Z" fill="#6a9e89"/><path d="M${half} ${y}L${inset} ${y - 7}L${n(inset + dx)} ${n(y - 7 - dy)}L${n(half + dx)} ${n(y - dy)}Z" fill="#558675"/><path d="M${-half} ${y}Q${n(-w / 4)} ${y + 3} 0 ${y + 3}Q${n(w / 4)} ${y + 3} ${half} ${y}" fill="none" stroke="#d8b45a" stroke-width="1.2"/>`;
    };
    const wall = ["#fbf8ef", "#ddd6c6", "#fffdf6"];
    return (
      `<rect x="-48" y="6" width="96" height="34" rx="13" fill="${WATER}" stroke="${WATER_EDGE}"/><rect x="-39" y="10" width="78" height="26" rx="9" fill="#d7e6b8" stroke="#bad295"/>` +
      `<path d="M-30 32H30L23 8H-23Z" fill="#bfb7a5"/><path d="M-26 26H26M-24 20H24M-22 14H22M-12 32V26M8 26V20M-4 20V14M14 14V8M-16 14V8" stroke="#a39b88" stroke-width="0.8"/>` +
      box(-18, 8, 36, 12, 10, wall) +
      roof(-3, 50, 10) +
      `<path d="M-8 -3L0 -11L8 -3Z" fill="#6a9e89" stroke="#d8b45a"/>` +
      box(-13, -8, 26, 10, 8, wall) +
      roof(-17, 38, 8) +
      box(-9, -22, 18, 9, 7, wall) +
      roof(-30, 28, 7) +
      box(-6, -35, 12, 7, 5, wall) +
      roof(-41, 22, 5) +
      `<path d="M-6 -48q-3 -3 -1 -6q2 2 1 6zM6 -48q3 -3 1 -6q-2 2 -1 6z" fill="#e3b94d" stroke="#b48a2c" stroke-width="0.6"/><path d="M-5 -48H5" stroke="#d8b45a" stroke-width="1.4"/>` +
      pine(-42, 24) +
      pine(44, 26, 0.9)
    );
  },
  dotonbori() {
    return (
      `<path d="M-58 22C-30 17 30 25 58 19V36C30 42 -30 34 -58 39Z" fill="${WATER}" stroke="${WATER_EDGE}"/><path d="M-46 28h8M-30 31h10M-8 28h7M14 32h9M34 27h8" stroke="#f6a2c0" stroke-width="1.6"/><path d="M-40 33h6M-18 33h8M24 29h6" stroke="#ffe08a" stroke-width="1.6"/>` +
      box(-50, 22, 18, 28, 8, ["#f0b26b", "#cf8f4e", "#f6c98f"]) +
      box(-32, 22, 16, 40, 8, ["#e46a5a", "#c4503f", "#ef8a7c"]) +
      box(-16, 22, 20, 24, 8, ["#f6e6c4", "#d9c49f", "#fbf1da"]) +
      box(4, 22, 16, 32, 8, ["#6cb7b0", "#4f9690", "#8fcac4"]) +
      box(20, 22, 18, 20, 8, ["#f3cf5a", "#d2ad3e", "#f8dd85"]) +
      panes(-47, 0, 3, 3, 3, 3, 5, 6, "#fff4d6") +
      panes(-12, 6, 3, 2, 3.5, 3, 6, 6, "#e6a15c") +
      panes(7, -4, 2, 3, 3.5, 3.5, 6, 7, "#fff4d6") +
      `<rect x="-29" y="-12" width="6" height="26" rx="2" fill="#fff8e8"/><path d="M-26 -9v4M-26 -1v4M-26 7v4" stroke="${SHU}" stroke-width="2.2"/><rect x="11" y="-6" width="5" height="20" rx="2" fill="#fff8e8"/><path d="M13.5 -3v3M13.5 4v3" stroke="${AI}" stroke-width="2"/>` +
      at(
        -6,
        -8,
        `<path d="M-8 2L-13 6M-7 4L-11 9M8 2L13 6M7 4L11 9" stroke="#c43a2e" stroke-width="1.6"/><path d="M-6 -4L-10 -10M6 -4L10 -10" stroke="#c43a2e" stroke-width="1.8"/><ellipse rx="8" ry="5" fill="#e2483a"/><circle cx="-10.5" cy="-11" r="2.6" fill="#e2483a"/><circle cx="10.5" cy="-11" r="2.6" fill="#e2483a"/><circle cx="-2.5" cy="-2" r="1.2" fill="#fff"/><circle cx="2.5" cy="-2" r="1.2" fill="#fff"/>`,
      ) +
      at(
        29,
        -5,
        `<path d="M4 -5L8 -11" stroke="#d9c4a0" stroke-width="1.2"/><circle r="6.5" fill="#c98a4b"/><path d="M-5 -2Q0 -6 5 -2" stroke="#6b3f22" stroke-width="2.2" fill="none"/><circle cx="-2" cy="1" r="0.9" fill="#6e9c45" stroke="none"/><circle cx="2" cy="2" r="0.9" fill="#6e9c45" stroke="none"/>`,
      ) +
      lantern(-44, 9) +
      lantern(-37, 9) +
      lantern(24, 9) +
      lantern(31, 9) +
      `<path d="M-12 32Q0 22 12 32" fill="none" stroke="#b7a98c" stroke-width="6"/><path d="M-12 32Q0 22 12 32" fill="none" stroke="#efe6d2" stroke-width="4"/>`
    );
  },
  shinsekai() {
    return (
      ground(50, true) +
      box(-50, 28, 22, 14, 8, ["#f3b9a0", "#d4977e", "#f8cdb9"]) +
      box(26, 28, 22, 12, 8, ["#f6d68a", "#d6b466", "#fae4ad"]) +
      lantern(-44, 10) +
      lantern(-36, 10) +
      lantern(32, 12) +
      lantern(40, 12) +
      `<path d="M-15 28L-5 -2M15 28L5 -2M-12 18H12M-9 8H9M-12 18L9 8M12 18L-9 8" stroke="#8f9aa0" stroke-width="1.6" fill="none"/><rect x="-5.5" y="-22" width="11" height="22" fill="#eceae2"/>` +
      box(-11, -20, 22, 10, 8, ["#f4f1e8", "#cfcabd", "#fbf9f2"]) +
      `<path d="M-11 -24h22" stroke="#f6c443" stroke-width="2.4"/><rect x="-4" y="-44" width="8" height="12" rx="2" fill="#eceae2"/><path d="M-4 -40h8" stroke="${SHU}" stroke-width="2"/><path d="M0 -44V-52" stroke="#8f9aa0" stroke-width="1.4"/>`
    );
  },
  airport() {
    return (
      `<rect x="-56" y="-12" width="106" height="48" rx="15" fill="#ece2c6" stroke="#d1bf98"/><rect x="-48" y="18" width="90" height="11" rx="3" fill="#9aa3a6"/><path d="M-42 23.5h78" stroke="#fffaf0" stroke-width="1.2" stroke-dasharray="6 5"/>` +
      `<path d="M-40 4C-20 -8 10 -10 34 0V8C10 0 -20 0 -40 10Z" fill="#dfe6e9"/><rect x="-38" y="7" width="70" height="6" fill="#a8c9d8"/>` +
      `<rect x="-48" y="-14" width="4" height="22" fill="#f4f1ea"/><path d="M-51 -20h10l-1.5 6h-7z" fill="#a8c9d8"/>` +
      at(
        14,
        23,
        `<path d="M-9 -1H9Q12 -1 12 0T9 1H-9Z" fill="#fff"/><path d="M-2 -1L4 -7H6L3 -1M-2 1L4 7H6L3 1M-9 -1L-11 -5H-8L-6 -1" fill="#fff"/>`,
      )
    );
  },
  "shin-osaka"() {
    return (
      ground(54, true) +
      box(-48, 22, 44, 30, 16, ["#e6e8e3", "#b8c0c1", "#f3f4f0"]) +
      `<path d="M-48 2h44v3h-44z" fill="#2c6cb5" stroke="none"/>` +
      panes(-44, 9, 6, 2, 4.5, 4, 6.6, 6.5, "#9cc1d6") +
      panes(-44, -5, 6, 1, 4.5, 4, 6.6, 0, "#9cc1d6") +
      `<path d="M-54 -9C-30 -17 10 -17 46 -13L50 -6C12 -10 -30 -10 -54 -3Z" fill="#f6f7f3"/><path d="M-50 -7.5C-28 -13.5 10 -13.5 47 -9.5" fill="none" stroke="#c7ced0" stroke-width="1.1"/>` +
      `<path d="M-50 12H-76C-84 12 -86 20 -80 22H-50Z" fill="#fffdf6"/><path d="M-84 19H-50" stroke="#2c6cb5" stroke-width="1.8"/><path d="M-77 14.5h6v2.5h-6z" fill="#6d8ba3" stroke="none"/>` +
      tree(-56, 32, 5, 0) +
      tree(4, 32, 5, 2)
    );
  },
  kyoran() {
    return (
      ground(46) +
      box(-34, 26, 60, 22, 16, ["#efdfc3", "#d3bd98", "#efdfc3"]) +
      `<path d="M-38 6H30L35 -5.9H-33Z" fill="#5f6b74"/><path d="M30 6L35 -5.9L39.9 0.2Z" fill="#48525a"/><path d="M-36.5 2.4H31.5M-35 -1.5H33" stroke="#7d8992" stroke-width="0.8"/><path d="M-33 -5.9H35" stroke="#3f474e" stroke-width="2"/>` +
      `<path d="M-30 12v13M-27 12v13M-24 12v13M-21 12v13M-18 12v13M-15 12v13M-12 12v13M-9 12v13M-6 12v13" stroke="#8a5a3c"/><rect x="-29" y="7.5" width="22" height="3" rx="1" fill="#fff6e4" stroke-width="0.6"/>` +
      `<rect x="2" y="10" width="12" height="16" fill="#3d3431"/><path d="M1 10h14v7H1z" fill="${AI}"/><path d="M5.7 10v7M10.3 10v7" stroke="#e9eef5" stroke-width="0.8"/><circle cx="8" cy="13" r="1.6" fill="#f3f0e6" stroke="none"/>` +
      lantern(19, 13) +
      azalea(-40, 26)
    );
  },
  eslead() {
    return (
      ground(46, true) +
      box(-18, 28, 30, 56, 18, ["#e8d9c3", "#c9b499", "#f3e9da"]) +
      panes(-14, -22, 4, 7, 4, 4, 6.5, 6.5, "#8fb5c9") +
      `<rect x="-8" y="18" width="10" height="10" fill="#6d5a4a"/><path d="M-12 18h18" stroke="#6d5a4a" stroke-width="2"/>` +
      `<path d="M0 -31V-46" stroke="#7d5c42" stroke-width="1.4"/><path d="M0 -46L13 -42L0 -38Z" fill="${SHU}"/><path d="M4.6 -42.6a1.3 1.3 0 0 1 2.4 0a1.3 1.3 0 0 1 2.4 0q0 1.6 -2.4 2.8q-2.4 -1.2 -2.4 -2.8z" fill="#fff" stroke="none"/>` +
      tree(-32, 30, 6, 0) +
      tree(36, 30, 6, 2) +
      azalea(24, 30)
    );
  },
  usj() {
    return (
      `<rect x="-54" y="-14" width="108" height="50" rx="16" fill="#efe3c6" stroke="#d9c79f"/>` +
      ferrisWheel(-34, -6, 15, "#3973c0", 30) +
      `<path d="M-14 28C-8 4 4 -18 14 -6C20 2 22 -8 30 -2C38 4 40 18 48 24" fill="none" stroke="#b9a58a" stroke-width="5"/><path d="M-14 28C-8 4 4 -18 14 -6C20 2 22 -8 30 -2C38 4 40 18 48 24" fill="none" stroke="${SHU}" stroke-width="2.4"/><circle cx="8" cy="-3" r="7.5" fill="none" stroke="${SHU}" stroke-width="2.2"/><path d="M-4 30V8M14 30V-2M30 30V0M42 30V14" stroke="#b9a58a" stroke-width="1.2"/>` +
      `<ellipse cx="4" cy="31" rx="13" ry="4" fill="#cfd8dc"/><circle cx="4" cy="18" r="10" fill="#4f86c6"/><path d="M-6 18h20M-4 12q8 3 16 0M-4 24q8 -3 16 0" stroke="#d9e8f6" stroke-width="0.9" fill="none"/><ellipse cx="4" cy="18" rx="4.5" ry="10" fill="none" stroke="#d9e8f6" stroke-width="0.9"/>`
    );
  },
  kaiyukan() {
    let mosaic = "";
    for (let i = 0; i < 11; i++)
      mosaic += `<rect x="${-18 + i * 4}" y="-1" width="4" height="5" fill="${[SHU, "#f0a03a", "#2f5f93"][i % 3]}" stroke="none"/>`;
    return (
      `<rect x="-54" y="-10" width="106" height="46" rx="14" fill="#e9e1ca" stroke="#d1c29f"/>` +
      ferrisWheel(-36, -8, 17, "#f0a03a", 30) +
      box(-18, 28, 44, 30, 18, ["#3f78b5", "#2d5f93", "#6f9fd0"]) +
      mosaic +
      at(
        4,
        16,
        `<path d="M-12 0C-8 -4 4 -5 10 -2L14 -6L13 0L14 6L10 2C4 5 -8 4 -12 0Z" fill="#26476e" stroke="#dcecf7" stroke-width="0.7"/><g fill="#dcecf7" stroke="none"><circle cx="-6" cy="-1" r="0.8"/><circle cx="-2" cy="0.5" r="0.8"/><circle cx="2" cy="-1.5" r="0.8"/><circle cx="5" cy="0.5" r="0.8"/></g>`,
      )
    );
  },
};

function landmark(place) {
  const draw = landmarks[place.id];
  return at(
    place.x,
    place.y,
    draw
      ? draw()
      : `<use href="#art-${place.symbol}" x="-36" y="-44" width="72" height="72"/>`,
  );
}

const farmhouse = (x, y) =>
  at(
    x,
    y,
    box(-8, 6, 14, 8, 8, ["#f3e7cf", "#d8c7a6", "#f3e7cf"]) +
      `<path d="M-10 -1H7L12.5 -5.5H-4.5Z" fill="#6f6255"/>`,
  );

const TREES = [
  [636, 152, 5, 0],
  [466, 320, 6, 1],
  [518, 170, 5, 0],
  [250, 228, 6, 0],
  [330, 196, 6, 2],
  [428, 112, 6, 1],
  [64, 236, 6, 2],
  [370, 262, 5, 0],
  [28, 140, 6, 1],
  [560, 562, 5, 1],
  [884, 478, 6, 1],
  [656, 476, 5, 2],
  [176, 290, 5, 1],
  [614, 206, 5, 0],
];
const AZALEAS = [
  [180, 226],
  [420, 280],
  [642, 500],
  [848, 504],
];
const FARMHOUSES = [
  [476, 106],
  [458, 232],
  [384, 136],
  [392, 206],
  [130, 240],
  [210, 275],
  [680, 488],
  [868, 496],
];

const scenery = [
  ...TREES.map(([x, y, size, tone]) => tree(x, y, size, tone)),
  ...AZALEAS.map(([x, y]) => azalea(x, y)),
  ...FARMHOUSES.map(([x, y]) => farmhouse(x, y)),
].join("");

const GROUNDS = {
  kinkakuji: [-42, -6, 40, 33],
  shinsaibashi: [-28, -8, 28, 30],
  denden: 34,
  zoo: [-42, 8, 42, 34],
  harukas: [-26, 18, 28, 37],
  arashiyama: [-67, -44, 58, 30],
  gion: 50,
  kiyomizu: [-56, -32, 58, 34],
  "kyoto-station": 54,
  inari: [-56, -36, 58, 34],
  umeda: 50,
  castle: [-48, 6, 48, 40],
  dotonbori: [-58, -21, 58, 42],
  shinsekai: 50,
  airport: [-56, -12, 50, 36],
  "shin-osaka": 54,
  kyoran: 46,
  eslead: 46,
  usj: [-54, -14, 54, 36],
  kaiyukan: [-54, -10, 52, 36],
};

const DECOR = {
  distanceBadge: [450, 196, 594, 218],
  shinkansen: [491, 232, 561, 247],
  dangoSticker: [856, 114, 884, 142],
  softServeSticker: [486, 56, 514, 84],
  kushikatsuSticker: [322, 618, 350, 646],
  titleCard: [44, 70, 301, 216],
  manekiNeko: [306, 90, 345, 149],
  compass: [848, 14, 884, 60],
  airportBridge: [138, 627, 176, 637],
};

function backgroundObstacles() {
  const { feet, pole } = familyLayout();
  return [
    ...RIVERS.map(([d, width]) => band(d, (width + 9) / 2)),
    ...ROADS.map((d) => band(d, 1.8)),
    area(coast, 5),
    ...HILLS.map(([d]) => area(d)),
    area(MEADOW),
    ...PARK_RECTS.map(([x, y, w, h]) => block(x, y, x + w, y + h)),
    ...places.map((place) => {
      const ground = GROUNDS[place.id];
      if (typeof ground === "number")
        return oval(place.x, place.y + GROUND_Y, ground, GROUND_RY);
      const [x0, y0, x1, y1] = ground;
      return block(place.x + x0, place.y + y0, place.x + x1, place.y + y1);
    }),
    ...TREES.map(([x, y, size]) =>
      block(x - size, y - size * 1.25, x + size, y + size * 0.9),
    ),
    ...AZALEAS.map(([x, y]) => block(x - 7.5, y - 7.5, x + 7.5, y + 4)),
    ...FARMHOUSES.map(([x, y]) => block(x - 10.5, y - 6, x + 13, y + 6.5)),
    ...Object.values(DECOR).map((box) => block(...box)),
    block(pole - 6, feet - 150, pole + 58, feet + 4),
  ];
}

function countrysideObstacles() {
  return [
    ...CLOUDS.map(([x, y, w]) => block(x, y - 10, x + w, y + 12)),
    ...layoutMapLabels(places, families).map((label) => {
      const { left, top, right, bottom } = labelBounds(label);
      return block(left, top, right, bottom, -1.5);
    }),
  ];
}

const extras = [
  at(
    523,
    239,
    `<path d="M-30 -5H20C28 -5 34 -1 36 5H-30Z" fill="#fffdf6"/><path d="M-30 1.5H35.2" stroke="#2c6cb5" stroke-width="1.8"/><g fill="#6d8ba3" stroke="none"><rect x="-26" y="-3.4" width="5" height="2.6" rx="1"/><rect x="-18" y="-3.4" width="5" height="2.6" rx="1"/><rect x="-10" y="-3.4" width="5" height="2.6" rx="1"/><rect x="-2" y="-3.4" width="5" height="2.6" rx="1"/><rect x="6" y="-3.4" width="5" height="2.6" rx="1"/></g>`,
    1,
  ),
  at(
    18,
    470,
    `<path d="M-10 6H10L7 10H-7Z" fill="#b07d55"/><path d="M0 6V-14" stroke="${LINE}"/><path d="M1 -13L11 4H1Z" fill="#fffaf0"/><path d="M-1 -10L-9 4H-1Z" fill="#f6c9b8"/>`,
  ),
  at(
    20,
    548,
    `<path d="M-14 2H14L10 8H-10Z" fill="#fffaf0"/><path d="M-8 2V-5H6V2Z" fill="${SHU}"/><path d="M-6 -3h3v2h-3zM0 -3h3v2h-3z" fill="#bfe0ea" stroke="none"/><path d="M-1 -5V-11"/><path d="M-1 -11L5 -9L-1 -7Z" fill="#f6c443"/><path d="M-16 12q4 -2 8 0t8 0t8 0t8 0" fill="none" stroke="#fff"/>`,
  ),
  at(
    36,
    580,
    `<g transform="rotate(-24)"><path d="M-12 -1.5H10Q14 -1.5 14 0T10 1.5H-12Z" fill="#fff"/><path d="M-2 -1.5L5 -9H7.5L4 -1.5M-2 1.5L5 9H7.5L4 1.5M-12 -1.5L-14.5 -6H-11L-8 -1.5" fill="#fff"/></g>`,
  ),
  at(
    156,
    683,
    `<path d="M-30 0C-24 -8 -6 -10 12 -7C20 -6 26 -3 30 -8L34 -14L33 0L36 10L28 4C22 8 4 10 -12 8C-22 7 -30 5 -30 0Z" fill="#5f7f9a"/><path d="M-26 2C-14 6 6 6 24 2" fill="none" stroke="#dbe9ef" stroke-width="1.2"/><g fill="#e9f3f7" stroke="none"><circle cx="-12" cy="-3" r="1.1"/><circle cx="-6" cy="-5" r="1.1"/><circle cx="0" cy="-3" r="1.1"/><circle cx="6" cy="-5" r="1.1"/><circle cx="12" cy="-3" r="1.1"/><circle cx="-3" cy="-7" r="1"/><circle cx="9" cy="-7" r="1"/></g><circle cx="-23" cy="-1.5" r="1.3" fill="#1f2a33" stroke="none"/><path d="M-29 2q3 2 6 1" fill="none"/>`,
    0.55,
  ),
  sticker(
    870,
    128,
    `<path d="M-8 9L8 -9" stroke="#a07a52" stroke-width="1.6"/><circle cx="-4.5" cy="5" r="4" fill="#9cc77d"/><circle r="4" fill="#fbf6ec"/><circle cx="4.5" cy="-5" r="4" fill="#f4a9b8"/>`,
  ),
  sticker(
    500,
    70,
    `<path d="M-4.5 0L0 10L4.5 0Z" fill="#e3b26e"/><path d="M-6 0C-8 -4 -3 -5 -2 -6C-4 -10 3 -12 3 -8C7 -7 6 -2 6 0Z" fill="#9cc56f"/>`,
  ),
  sticker(
    336,
    632,
    `<path d="M-7 10L4 -10M-1 11L9 -8" stroke="#a07a52" stroke-width="1.3"/><g fill="#e9b45c" stroke="#b9853a" stroke-width="0.8"><ellipse cx="-3.5" cy="3" rx="3.4" ry="2.6" transform="rotate(-60 -3.5 3)"/><ellipse cx="0" cy="-3" rx="3.4" ry="2.6" transform="rotate(-60 0 -3)"/><ellipse cx="3.5" cy="5" rx="3.4" ry="2.6" transform="rotate(-60 3.5 5)"/><ellipse cx="6.5" cy="-1" rx="3.4" ry="2.6" transform="rotate(-60 6.5 -1)"/></g>`,
  ),
  `<rect x="450" y="196" width="144" height="22" rx="11" fill="#fffaf0" stroke="${AI}"/><text x="522" y="211" text-anchor="middle" class="map-art-distance">京都 ↔ 大阪 約 40 公里</text>`,
].join("");

const manekiNeko = (x, y, scale = 1) =>
  at(
    x,
    y,
    `<path d="M9 2Q16 -4 13 -12" stroke="${LINE}" stroke-width="7" fill="none"/><path d="M9 2Q16 -4 13 -12" stroke="#fffaf2" stroke-width="5" fill="none"/><ellipse cy="10" rx="11" ry="12" fill="#fffaf2"/><path d="M-9 -12L-7 -20L-2 -15M9 -12L7 -20L2 -15" fill="#fffaf2"/><circle cy="-6" r="10" fill="#fffaf2"/><circle cx="5" cy="-11" r="2.6" fill="#f0a35a" stroke="none"/><path d="M-5.5 -6q2 -2 4 0M1.5 -6q2 -2 4 0" fill="none"/><path d="M-1.5 -2.5q1.5 1.2 3 0" fill="none" stroke="#c0675a"/><path d="M-8 1H8" stroke="${SHU}" stroke-width="2.6"/><circle cy="4" r="2.4" fill="#e9c14f"/>`,
    scale,
  );

const ADULT = { head: 19, torso: 40, legs: 38, width: 32 };
const KID4 = { head: 15.5, torso: 24, legs: 21, width: 22 };
const KID2 = { head: 14, torso: 19, legs: 16, width: 19 };

function face(x, cy, r, glasses) {
  const ey = n(cy + r * 0.15);
  const dx = n(r * 0.38);
  return (
    `<g stroke="none"><ellipse cx="${n(x - dx)}" cy="${ey}" rx="1.7" ry="2.2" fill="#3b2a22"/><ellipse cx="${n(x + dx)}" cy="${ey}" rx="1.7" ry="2.2" fill="#3b2a22"/><circle cx="${n(x - dx - 3)}" cy="${n(ey + 4.6)}" r="2.8" fill="#f2a09f" opacity="0.55"/><circle cx="${n(x + dx + 3)}" cy="${n(ey + 4.6)}" r="2.8" fill="#f2a09f" opacity="0.55"/></g><path d="M${n(x - 2.6)} ${n(ey + 4.4)}q2.6 2.6 5.2 0" fill="none" stroke="#7a3b2e" stroke-width="1.2"/>` +
    (glasses
      ? `<g fill="none" stroke="#2d2a2a" stroke-width="1.1"><rect x="${n(x - dx - 4.4)}" y="${n(ey - 3.3)}" width="8.8" height="6.4" rx="1.8"/><rect x="${n(x + dx - 4.4)}" y="${n(ey - 3.3)}" width="8.8" height="6.4" rx="1.8"/><path d="M${n(x - dx + 4.4)} ${ey}H${n(x + dx - 4.4)}"/></g>`
      : "")
  );
}

function hairBack(x, cy, r, hair, style) {
  const p = (dx, dy) => `${n(x + r * dx)} ${n(cy + r * dy)}`;
  if (style === "long")
    return `<path d="M${n(x - r - 2)} ${n(cy)}C${n(x - r - 3)} ${n(cy - r - 7)} ${n(x + r + 3)} ${n(cy - r - 7)} ${n(x + r + 2)} ${n(cy)}L${n(x + r + 3)} ${n(cy + r + 8)}Q${x} ${n(cy + r + 13)} ${n(x - r - 3)} ${n(cy + r + 8)}Z" fill="${hair}"/>`;
  if (style === "ponytail")
    return `<path d="M${p(-0.62, -0.86)}C${p(-1.55, -0.95)} ${p(-1.75, 0.2)} ${p(-1.45, 1.05)}C${p(-1.38, 1.25)} ${p(-1.18, 1.3)} ${p(-1.1, 1.18)}C${p(-1.3, 0.5)} ${p(-1.05, -0.3)} ${p(-0.6, -0.55)}Z" fill="${hair}"/><path d="M${p(-1.05, -0.5)}C${p(-1.42, 0.05)} ${p(-1.4, 0.7)} ${p(-1.28, 1.1)}" fill="none" stroke="#6b5040" stroke-width="0.8"/>`;
  return "";
}

const MALE_HAIR = {
  side: (p) => [
    `M${p(-1.04, 0.12)}C${p(-1.12, -0.45)} ${p(-0.92, -1)} ${p(-0.35, -1.12)}C${p(0.15, -1.22)} ${p(0.85, -1.08)} ${p(1.02, -0.55)}C${p(1.08, -0.3)} ${p(1.07, -0.05)} ${p(1.03, 0.12)}L${p(0.92, 0.12)}C${p(0.9, -0.1)} ${p(0.86, -0.25)} ${p(0.78, -0.3)}Q${p(0.72, -0.2)} ${p(0.6, -0.17)}C${p(0.35, -0.22)} ${p(-0.05, -0.42)} ${p(-0.38, -0.62)}Q${p(-0.55, -0.5)} ${p(-0.72, -0.42)}C${p(-0.86, -0.3)} ${p(-0.92, -0.1)} ${p(-0.92, 0.12)}Z`,
    `M${p(-0.38, -0.62)}Q${p(-0.36, -0.85)} ${p(-0.26, -1.06)}M${p(-0.18, -0.74)}Q${p(0.2, -0.5)} ${p(0.5, -0.27)}`,
  ],
  fluffy: (p) => [
    `M${p(-1.05, 0.15)}C${p(-1.16, -0.5)} ${p(-0.95, -1.12)} ${p(-0.3, -1.17)}C${p(0.3, -1.26)} ${p(1, -1.06)} ${p(1.07, -0.45)}C${p(1.1, -0.2)} ${p(1.08, 0)} ${p(1.04, 0.15)}L${p(0.94, 0.15)}C${p(0.93, -0.05)} ${p(0.88, -0.18)} ${p(0.8, -0.22)}Q${p(0.72, -0.1)} ${p(0.56, -0.12)}Q${p(0.47, -0.28)} ${p(0.3, -0.18)}Q${p(0.14, -0.36)} ${p(-0.1, -0.26)}C${p(-0.35, -0.38)} ${p(-0.6, -0.44)} ${p(-0.78, -0.32)}C${p(-0.9, -0.22)} ${p(-0.94, -0.05)} ${p(-0.94, 0.15)}Z`,
    `M${p(-0.32, -0.86)}Q${p(-0.02, -0.62)} ${p(0.2, -0.3)}`,
  ],
};

function hairFront(x, cy, r, hair, style) {
  const outer = n(r + 1.4);
  const p = (dx, dy) => `${n(x + r * dx)} ${n(cy + r * dy)}`;
  const crown = (side, hairline) =>
    `<path d="M${n(x - outer)} ${n(cy + side)}V${n(cy)}A${outer} ${outer} 0 0 1 ${n(x + outer)} ${n(cy)}V${n(cy + side)}H${n(x + r - 1.5)}${hairline}Z" fill="${hair}"/>`;
  if (MALE_HAIR[style]) {
    const [shape, strands] = MALE_HAIR[style](p);
    return `<path d="${shape}" fill="${hair}"/><path d="${strands}" fill="none" stroke="#6b5040" stroke-width="0.9"/><path d="M${p(-0.2, -0.97)}Q${p(0.08, -1.07)} ${p(0.38, -0.98)}" fill="none" stroke="#fff" stroke-width="1.4" opacity="0.35"/>`;
  }
  if (style === "long")
    return crown(
      5,
      `C${p(0.95, -0.3)} ${p(0.6, -0.55)} ${p(0.2, -0.58)}C${p(-0.15, -0.4)} ${p(-0.55, -0.15)} ${n(x - r + 1.5)} ${n(cy + 2)}V${n(cy + 5)}`,
    );
  if (style === "ponytail")
    return (
      crown(
        3,
        `C${p(0.95, -0.15)} ${p(0.75, -0.4)} ${p(0.45, -0.5)}C${p(0.1, -0.62)} ${p(-0.3, -0.45)} ${p(-0.55, -0.3)}C${p(-0.75, -0.2)} ${p(-0.95, -0.1)} ${n(x - r + 1.5)} ${n(cy + 3)}`,
      ) +
      `<path d="M${p(0.25, -0.56)}Q${p(-0.2, -0.98)} ${p(-0.62, -0.82)}M${p(-0.1, -0.5)}Q${p(-0.4, -0.75)} ${p(-0.66, -0.74)}" fill="none" stroke="#6b5040" stroke-width="0.8"/><ellipse cx="${n(x - r * 0.72)}" cy="${n(cy - r * 0.8)}" rx="3" ry="3.8" transform="rotate(-40 ${n(x - r * 0.72)} ${n(cy - r * 0.8)})" fill="#f2c14e"/>`
    );
  return "";
}

function person({
  x,
  feet,
  size,
  shirt,
  pants,
  hair,
  hairStyle,
  glasses = false,
  back = "",
  front = "",
  hands = true,
}) {
  const hip = feet - size.legs;
  const neck = hip - size.torso;
  const cy = neck - size.head + 3;
  const half = size.width / 2;
  const leg = n(half * 0.6);
  const armW = n(size.width * 0.24);
  const handY = n(hip - 2);
  const arms = `M${n(x - half + 1)} ${neck + 5}L${n(x - half - 3)} ${handY}M${n(x + half - 1)} ${neck + 5}L${n(x + half + 3)} ${handY}`;
  return [
    hairBack(x, cy, size.head, hair, hairStyle),
    back,
    `<rect x="${n(x - leg - 1)}" y="${n(hip - 3)}" width="${leg}" height="${size.legs}" rx="3" fill="${pants}"/><rect x="${x + 1}" y="${n(hip - 3)}" width="${leg}" height="${size.legs}" rx="3" fill="${pants}"/>`,
    `<ellipse cx="${n(x - leg / 2 - 1.5)}" cy="${feet - 1}" rx="${n(leg * 0.72)}" ry="2.6" fill="#4a3c33"/><ellipse cx="${n(x + leg / 2 + 1.5)}" cy="${feet - 1}" rx="${n(leg * 0.72)}" ry="2.6" fill="#4a3c33"/>`,
    hands
      ? `<path d="${arms}" stroke="${LINE}" stroke-width="${n(armW + 2)}" fill="none"/><path d="${arms}" stroke="${shirt}" stroke-width="${armW}" fill="none"/>`
      : "",
    `<path d="M${n(x - half + 1)} ${n(neck + 2)}Q${x} ${n(neck - 3)} ${n(x + half - 1)} ${n(neck + 2)}L${n(x + half + 1)} ${n(hip + 1)}H${n(x - half - 1)}Z" fill="${shirt}"/>`,
    hands
      ? `<circle cx="${n(x - half - 3)}" cy="${handY}" r="${n(armW * 0.55)}" fill="${SKIN}"/><circle cx="${n(x + half + 3)}" cy="${handY}" r="${n(armW * 0.55)}" fill="${SKIN}"/>`
      : "",
    hairStyle === "long"
      ? ""
      : `<circle cx="${n(x - size.head + 0.6)}" cy="${n(cy + size.head * 0.22)}" r="${n(size.head * 0.2)}" fill="${SKIN}"/><circle cx="${n(x + size.head - 0.6)}" cy="${n(cy + size.head * 0.22)}" r="${n(size.head * 0.2)}" fill="${SKIN}"/>`,
    `<circle cx="${x}" cy="${n(cy)}" r="${size.head}" fill="${SKIN}"/>`,
    face(x, cy, size.head, glasses),
    hairFront(x, cy, size.head, hair, hairStyle),
    front,
  ].join("");
}

function koinobori(x, top, bottom) {
  const carp = (y, length, body, belly, tilt) => {
    const h = n(length * 0.21);
    return at(
      x + 2,
      y,
      `<g transform="rotate(${tilt})"><path d="M0 ${n(-h / 2)}C${n(length * 0.3)} ${n(-h * 0.95)} ${n(length * 0.7)} ${n(-h * 0.75)} ${n(length * 0.82)} ${n(-h * 0.25)}L${length} ${n(-h * 0.8)}L${n(length * 0.92)} 0L${length} ${n(h * 0.8)}L${n(length * 0.82)} ${n(h * 0.25)}C${n(length * 0.7)} ${n(h * 0.75)} ${n(length * 0.3)} ${n(h * 0.95)} 0 ${n(h / 2)}Z" fill="${body}"/><path d="M${n(length * 0.3)} ${n(-h * 0.5)}q${n(h * 0.35)} ${n(h * 0.5)} 0 ${n(h)}M${n(length * 0.45)} ${n(-h * 0.5)}q${n(h * 0.35)} ${n(h * 0.5)} 0 ${n(h)}M${n(length * 0.6)} ${n(-h * 0.42)}q${n(h * 0.3)} ${n(h * 0.42)} 0 ${n(h * 0.84)}" fill="none" stroke="${belly}" stroke-width="1.1"/><circle cx="${n(length * 0.11)}" cy="${n(-h * 0.08)}" r="${n(h * 0.22)}" fill="#fff"/><circle cx="${n(length * 0.11)}" cy="${n(-h * 0.08)}" r="${n(h * 0.1)}" fill="#222" stroke="none"/></g>`,
    );
  };
  return (
    `<path d="M${x} ${bottom}V${top}" stroke="#8b6a4b" stroke-width="3"/>` +
    at(
      x,
      top,
      `<path d="M0 0L-6 -4M0 0L6 -4M0 0L-7 2M0 0L7 2M0 0L0 -7" stroke="#e3b94d" stroke-width="2"/><circle r="2.6" fill="#e3b94d"/>`,
    ) +
    at(
      x + 2,
      top + 8,
      `<path d="M0 -4C20 -6 40 -2 62 -5L56 0L62 5C40 2 20 6 0 4Z" fill="#fffaf0"/><path d="M0 -2.4C20 -4 40 0 60 -3M0 0C20 -2 40 2 58 0M0 2.4C20 0 40 4 60 3" fill="none" stroke-width="1.5" stroke="${AI}"/><path d="M0 -1.2C20 -3 40 1 59 -1.5" fill="none" stroke="${SHU}" stroke-width="1.3"/><path d="M0 1.2C20 -1 40 3 59 1.5" fill="none" stroke="#e8c14a" stroke-width="1.3"/>`,
    ) +
    carp(top + 22, 76, "#34404f", "#7f8a96", 3) +
    carp(top + 39, 66, SHU, "#f6b3a3", -2) +
    carp(top + 54, 54, "#3973c0", "#a9c7ee", 4)
  );
}

function familyLayout() {
  const portrait = (id) => families.find((family) => family.id === id).portrait;
  const dodo = portrait("dodo");
  const mulan = portrait("mulan");
  const scale = dodo.scale;
  const people = n(1.18 * scale);
  return {
    dodo,
    mulan,
    scale,
    people,
    feet: n(dodo.labelY - 18 * scale),
    pole: n((dodo.x + 59 * people + mulan.x - 67.5 * people) / 2),
  };
}

function familyScene() {
  const { dodo, mulan, scale, people, feet, pole } = familyLayout();
  const dad = dodo.x - 43;
  const boy = dodo.x;
  const mom = dodo.x + 43;
  const papa = mulan.x - 51.5;
  const son = mulan.x - 7.5;
  const mama = mulan.x + 44.5;
  const momNeck = feet - ADULT.legs - ADULT.torso;
  const flowers = [
    [dodo, -95, -6, "#fff"],
    [dodo, -80, 8, "#f6c443"],
    [dodo, -102, 14, "#f19fb6"],
    [mulan, 112, -4, "#fff"],
    [mulan, 104, 10, "#f6c443"],
    [mulan, 118, 18, "#f19fb6"],
  ]
    .map(
      ([family, dx, dy, color]) =>
        `<circle cx="${n(family.x + dx * scale)}" cy="${n(feet + dy * scale)}" r="2.2" fill="${color}" stroke="#d8c69a" stroke-width="0.6"/>`,
    )
    .join("");
  const baby = `<path d="M${mama - 4} ${momNeck + 16}C${mama - 6} ${momNeck + 30} ${mama + 20} ${momNeck + 34} ${mama + 22} ${momNeck + 20}C${mama + 20} ${momNeck + 10} ${mama} ${momNeck + 8} ${mama - 4} ${momNeck + 16}Z" fill="#fbf3e1"/><circle cx="${mama + 10}" cy="${momNeck + 8}" r="10" fill="${SKIN}"/>${face(mama + 10, momNeck + 8, 10, false)}<path d="M${mama} ${momNeck + 5}C${mama} ${momNeck - 6} ${mama + 20} ${momNeck - 6} ${mama + 20} ${momNeck + 5}Z" fill="#f4a6b8"/><path d="M${mama - 3} ${momNeck + 5}H${mama + 23}" stroke="#e48aa0" stroke-width="2.4"/>`;
  const holding = `<path d="M${mama - 15} ${momNeck + 5}Q${mama - 20} ${momNeck + 28} ${mama + 6} ${momNeck + 30}M${mama + 15} ${momNeck + 5}Q${mama + 26} ${momNeck + 14} ${mama + 20} ${momNeck + 26}" stroke="${LINE}" stroke-width="9.7" fill="none"/><path d="M${mama - 15} ${momNeck + 5}Q${mama - 20} ${momNeck + 28} ${mama + 6} ${momNeck + 30}M${mama + 15} ${momNeck + 5}Q${mama + 26} ${momNeck + 14} ${mama + 20} ${momNeck + 26}" stroke="#cf6f4f" stroke-width="7.7" fill="none"/><circle cx="${mama + 7}" cy="${momNeck + 30}" r="4.2" fill="${SKIN}"/><circle cx="${mama + 20}" cy="${momNeck + 27}" r="4.2" fill="${SKIN}"/>`;
  const straps = (x, top, width, color) =>
    `<path d="M${n(x - width * 0.32)} ${top}V${top + 18}M${n(x + width * 0.32)} ${top}V${top + 18}" stroke="${color}" stroke-width="2.6"/>`;
  const dadNeck = momNeck;
  const kidNeck = feet - KID4.legs - KID4.torso;
  const sonNeck = feet - KID2.legs - KID2.torso;
  const grow = (cx, base, scale, body) =>
    `<g transform="translate(${cx} ${base}) scale(${scale}) translate(${-cx} ${-base})">${body}</g>`;
  const meadow =
    [
      [dodo, -100, -112, 7, 2],
      [mulan, 104, -122, 7, 0],
      [dodo, -96, -30, 6, 1],
      [mulan, 110, -26, 6, 2],
    ]
      .map(([family, dx, dy, size, tone]) =>
        tree(
          n(family.x + dx * scale),
          n(feet + dy * scale),
          n(size * 0.85),
          tone,
        ),
      )
      .join("") +
    azalea(n(dodo.x - 88 * scale), n(feet + 4 * scale)) +
    azalea(n(mulan.x + 112 * scale), n(feet + 6 * scale));
  return (
    `<ellipse cx="${(dodo.x + mulan.x) / 2}" cy="${n(feet + 2 * scale)}" rx="${n(230 * scale)}" ry="${n(16 * scale)}" fill="#c8dea1" stroke="none"/>` +
    flowers +
    meadow +
    grow(pole, feet + 2, scale, koinobori(pole, feet - 205, feet + 2)) +
    grow(
      dodo.x,
      feet,
      people,
      person({
        x: dad,
        feet,
        size: ADULT,
        shirt: "#9aac78",
        pants: "#d7c299",
        hair: "#3b2b22",
        hairStyle: "side",
        back: `<rect x="${dad - 25}" y="${dadNeck + 4}" width="16" height="26" rx="5" fill="#8a7458"/>`,
        front: straps(dad, dadNeck + 4, ADULT.width, "#6e5a44"),
      }) +
        person({
          x: boy,
          feet,
          size: KID4,
          shirt: "#f4c443",
          pants: "#33507a",
          hair: "#3b2b22",
          hairStyle: "fluffy",
          back: `<rect x="${boy - 13}" y="${kidNeck + 2}" width="26" height="22" rx="6" fill="#4f7fc0"/>`,
          front: straps(boy, kidNeck + 3, KID4.width, "#3a64a3"),
        }) +
        person({
          x: mom,
          feet,
          size: ADULT,
          shirt: "#f2b39a",
          pants: "#e8d6b5",
          hair: "#5a3a28",
          hairStyle: "long",
          front: `<path d="M${mom - 14} ${momNeck + 4}L${mom + 13} ${momNeck + 32}" stroke="#a5704c" stroke-width="1.8"/><rect x="${mom + 9}" y="${momNeck + 30}" width="12" height="9" rx="3" fill="#c98a5b"/>`,
        }),
    ) +
    grow(
      mulan.x,
      feet,
      people,
      person({
        x: papa,
        feet,
        size: ADULT,
        shirt: "#2f4a73",
        pants: "#8d8f95",
        hair: "#2f241e",
        hairStyle: "side",
        glasses: true,
      }) +
        person({
          x: son,
          feet,
          size: KID2,
          shirt: "#fffaf0",
          pants: "#9fd8c4",
          hair: "#3b2b22",
          hairStyle: "fluffy",
          front: `<path d="M${son - 6} ${sonNeck + 7}h12v${KID2.torso - 6}h-12z" fill="#9fd8c4"/><path d="M${son - 6} ${sonNeck + 7}L${son - 8} ${sonNeck + 1}M${son + 6} ${sonNeck + 7}L${son + 8} ${sonNeck + 1}" stroke="#7cc2ab" stroke-width="2"/>`,
        }) +
        person({
          x: mama,
          feet,
          size: ADULT,
          shirt: "#cf6f4f",
          pants: "#efe2c8",
          hair: "#3b2a22",
          hairStyle: "ponytail",
          hands: false,
          front: baby + holding,
        }),
    )
  );
}

const compass = at(
  866,
  42,
  `<circle r="17" fill="#fffaf0" stroke="${AI}" stroke-width="1.2"/><path d="M-13 0L0 -3L13 0L0 3Z" fill="${AI}" opacity="0.4" stroke="none"/><path d="M0 -13L4 0L0 13L-4 0Z" fill="${AI}" stroke="none"/><path d="M0 -13L4 0H-4Z" fill="${SHU}" stroke="none"/><circle r="1.8" fill="#fffaf0" stroke="none"/><text y="-21" text-anchor="middle" class="map-art-compass">北</text>`,
);

function infoCard() {
  const cells = days
    .map((day, i) => {
      const [, month, date] = day.date.split("-");
      const cx = 18 + (i % 4) * 44;
      const cy = 78 + Math.floor(i / 4) * 18;
      return `<circle cx="${cx}" cy="${cy}" r="6.6" fill="${dayColor(i + 1)}" stroke="#fffaf0" stroke-width="1.4"/><text x="${cx}" y="${cy + 3.1}" text-anchor="middle" class="map-art-day">${i + 1}</text><text x="${cx + 9.5}" y="${cy + 3.5}" class="map-art-date">${Number(month)}/${Number(date)}</text>`;
    })
    .join("");
  const card = `<rect width="190" height="108" rx="10" fill="#fffaf0" stroke="${AI}" stroke-width="1.4"/><rect x="4.5" y="4.5" width="181" height="99" rx="7" fill="none" stroke="${AI}" stroke-width="0.6" opacity="0.6"/>${at(27, 29, `<g transform="rotate(-4)"><rect x="-14" y="-14" width="28" height="28" rx="5" fill="${SHU}" stroke="#b8452f"/><text y="7" text-anchor="middle" class="map-art-seal">旅</text></g>`)}<text x="49" y="27" class="map-art-heading">京阪旅行地圖</text><text x="49" y="42" class="map-art-sub">2027.4.24 — 5.1</text><path d="M12 52H178" stroke="${AI}" stroke-width="0.6" opacity="0.5"/><text x="12" y="66" class="map-art-legend-title">每日行程顏色</text>${cells}`;
  return at(44, 70, card, 1.35) + manekiNeko(322, 118, 1.35);
}

export function renderMapArt() {
  const sights = [...places]
    .sort((a, b) => a.y - b.y)
    .map(landmark)
    .join("");
  const obstacles = backgroundObstacles();
  const countryside = region(COUNTRYSIDE);
  return `<g class="map-art" aria-hidden="true" stroke="${LINE}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">${defs}<rect width="900" height="700" fill="${PAPER}" stroke="none"/>${cityBlocks(obstacles, countryside)}${parks}${paddies([...obstacles, ...countrysideObstacles()], countryside)}${waterways}${roads}${bridges()}${hills}${clouds}${scenery}${sights}${extras}${familyScene()}${infoCard()}${compass}<rect x="4.5" y="4.5" width="891" height="691" rx="10" fill="none" stroke="${AI}" stroke-width="1.6" opacity="0.45"/><rect x="9" y="9" width="882" height="682" rx="7" fill="none" stroke="${AI}" stroke-width="0.6" opacity="0.35"/></g>`;
}
