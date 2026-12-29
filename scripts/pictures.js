// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// Draws circuit.svg for every circuit in this repository: gold plates on a champagne ground. A drawing brings its own
// ground and letters, so it looks the same on every computer, on a light and on a dark page.
// node scripts/pictures.js

import { realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { angleText, symbols } from "../src/draw.js";
import { LETTERS } from "./letters.js";
import { LIBRARY } from "./library.js";

const SCALE = 1.25; // how large a drawing is on the page
const ROW = 58; // from one qubit to the next
const PLATE = 40; // the height of a gate, and its smallest width
const CUT = 9; // the corners that are cut off
const GAP = 18; // between two gates
const SPACE = 22; // around the drawing
const NAMES = 32; // for q0, q1 and so on

const TEXT = "#3D2E18";
const QUIET = "#765619";
/** The light comes from the top left. These are the eight sides of the rim, from the top around to the top left. */
const RIM = ["#FDF0C0", "#E9C574", "#C88E3A", "#A56C1E", "#B67E2C", "#DBAF58", "#F9E5A8", "#FFFAE4"];

const block = (text, from, to, small) => ({ block: text, from, to, small });
const gates = (name, from, to) => LIBRARY[name].circuit.slice(from, to);
/** Long circuits are drawn in their main parts. */
const SHORT = {
  grover: [...gates("grover", 0, 3), ...[1, 2].flatMap(() => [block("Mark", 0, 2, "101"), block("Lift", 0, 2)])],
  "phase-estimation": [
    ...gates("phase-estimation", 0, 5),
    ...[1, 2, 4, 8].map((n, q) => ({ control: q, block: "Turn", from: 4, to: 4, small: `${n} ×` })),
    block("Read", 0, 3),
  ],
  maxcut: [...gates("maxcut", 0, 6), ...[1, 2, 3].flatMap(() => [block("Compare", 0, 5), block("Mix", 0, 5)])],
  ising: [block("Field", 0, 7, "half"), block("Neighbours", 0, 7), block("Field", 0, 7), block("Neighbours", 0, 7), { dots: true }, block("Neighbours", 0, 7), block("Field", 0, 7, "half")],
  chsh: [
    ...gates("chsh", 0, 4),
    { control: 2, block: "Ry", from: 0, to: 0, small: "-π/2" },
    ...gates("chsh", 8, 9),
    { control: 3, block: "Ry", from: 1, to: 1, small: "π/2" },
  ],
  "bit-flip-code": [...gates("bit-flip-code", 0, 3), { ...gates("bit-flip-code", 3, 4)[0], error: true }, ...gates("bit-flip-code", 4, 6), { repair: true }],
  hydrogen: [...gates("hydrogen", 0, 4), { control: 2, block: "H", from: 0, to: 0 }, { control: 2, block: "H", from: 1, to: 1 }],
};

/** Where the two lines of text on a plate stand, and the size of the second. It is larger on a low plate, for phones. */
const LOW = { first: -2, second: 12.8, size: 13.5 };
const TALL = { first: -0.5, second: 12.5, size: 12 };

const long = (text, size) => [...text].reduce((sum, letter) => sum + LETTERS[letter][0], 0) * (size / 1000);
const round = (n) => Number(n.toFixed(2));
const shape = (points) => `M${points.map((point) => point.map(round).join(" ")).join("L")}Z`;

/** The eight corners of a plate, from the top left around. INSET brings them in from the edge. */
function corners(w, h, inset = 0) {
  const near = CUT + inset * (Math.SQRT2 - 1);
  const [right, bottom] = [w - inset, h - inset];
  return [[near, inset], [w - near, inset], [right, near], [right, h - near], [w - near, bottom], [near, bottom], [inset, h - near], [inset, near]];
}

/** A plate with a rim that catches the light. */
function plate(w, h) {
  const [edge, inside] = [corners(w, h), corners(w, h, 3)];
  const rim = RIM.map((fill, i) => {
    const next = (i + 1) % 8;
    return `<path d="${shape([edge[i], edge[next], inside[next], inside[i]])}" fill="${fill}"/>`;
  });
  return [
    `<g id="plate-${round(w)}-${h}">`,
    `<path d="${shape(edge)}" fill="#A8701F" transform="translate(1.3 1.8)"/><path d="${shape(edge)}" fill="#E3BC69"/>`,
    ...rim,
    `<path d="${shape(inside)}" fill="url(#face)" stroke="#7D5313" stroke-opacity=".55" stroke-width=".7"/></g>`,
  ].join("");
}

/** Engraved lines with a ring at the end, above and below the text of a tall plate. FREE is the height of the text. */
function traces(x, top, h, free) {
  const lines = [-10, -3.4, 3.4, 10].map((side, i) => {
    const end = round(h / 2 - free / 2 - (i % 2 ? 15 : 9));
    return [`M${round(x + side)} ${top + 7}v${round(end - 7)}`, `M${round(x + side)} ${round(top + h - 7)}v${round(7 - end)}`].map(
      (line, down) => `${line}m-1.7 ${down ? -1.7 : 1.7}a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0`,
    ).join("");
  });
  return lines.join("");
}

/** The qubits that a gate covers, and how wide it is. */
function parts(item) {
  if (item.dots) return { low: 0, high: 7, width: 30 };
  if (item.repair) return { low: 0, high: 2, width: 28 };
  if (item.block) {
    const low = Math.min(item.from, item.control ?? item.from);
    const high = Math.max(item.to, item.control ?? item.to);
    const upright = item.to - item.from > 3;
    const width = upright ? 44 : Math.max(PLATE, long(item.block, 16) + 20, long(item.small ?? "", (item.from === item.to ? LOW : TALL).size) + 18);
    return { low, high, width, upright };
  }
  const width = item.q.length === 2 ? 28 : Math.max(PLATE, item.a?.length ? long(angleText(item.a[0]), LOW.size) + 18 : 0);
  return { low: Math.min(...item.q), high: Math.max(...item.q), width };
}

/** A wave of dots behind the drawing. The dots are largest in the middle of the wave. */
function wave(w, h) {
  const curve = (up) => {
    const at = (x, y) => `${round(w * x)} ${round(h * (y + up))}`;
    return `M${at(0.14, 1.3)}C${at(0.3, 1.05)} ${at(0.36, 0.2)} ${at(0.6, 0.24)}S${at(0.88, 0.78)} ${at(1.05, 0.62)}`;
  };
  const wide = Math.min(74, h * 0.34);
  const bands = [[1, 0.5], [0.72, 0.9], [0.44, 1.3]].map(
    ([part, r], i) =>
      `<pattern id="dots-${i}" width="8" height="14" patternUnits="userSpaceOnUse"><path d="M2 3.5h0M6 10.5h0" stroke="#E2C68B" stroke-width="${2 * r}" stroke-linecap="round"/></pattern><path d="${curve(0)}" stroke="url(#dots-${i})" stroke-width="${round(wide * part)}"/>`,
  );
  return `${bands.join("")}<path d="${curve(round((wide * -0.56) / h))}${curve(round((wide * 0.58) / h))}" stroke="#E2C68B" stroke-width=".7"/>`;
}

export function picture(name) {
  const { qubits, circuit } = LIBRARY[name];
  const free = new Array(qubits).fill(0);
  const widths = [];
  const placed = (SHORT[name] ?? circuit).map((item) => {
    const p = parts(item);
    const column = Math.max(...free.slice(p.low, p.high + 1));
    free.fill(column + 1, p.low, p.high + 1);
    widths[column] = Math.max(widths[column] ?? 0, p.width);
    return { item, column, ...p };
  });
  const middle = [];
  let end = NAMES + GAP;
  for (const width of widths) {
    middle.push(end + width / 2);
    end += width + GAP;
  }

  const y = (q) => PLATE / 2 + q * ROW;
  const [wires, shade, metal, grooves, letters, names, used, plates] = [[], [], [], [], [], [], new Set(), new Map()];
  const text = (to, x, y, value, size, turn = "") => {
    let from = 0;
    const row = [...value].map((letter) => {
      used.add(letter);
      const use = `<use href="#l${letter.codePointAt(0)}"${from ? ` x="${from}"` : ""}/>`;
      from += LETTERS[letter][0];
      return letter === " " ? "" : use;
    });
    const start = turn ? "" : ` translate(${round(-long(value, size) / 2)} 0)`;
    to.push(`<g transform="translate(${round(x)} ${round(y)})${turn}${start} scale(${size / 1000})">${row.join("")}</g>`);
  };
  const disc = (x, y, r) => shade.push(`M${round(x - r)} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`);
  const ball = (x, y) => (disc(x, y, 6), metal.push(`<use href="#ball" x="${round(x)}" y="${y}"/>`));
  const target = (x, y) => (disc(x, y, 13), metal.push(`<use href="#target" x="${round(x)}" y="${y}"/>`));
  const box = (x, from, to, w, { main, small, upright }) => {
    const [left, top, h] = [round(x - w / 2), y(from) - PLATE / 2, (to - from) * ROW + PLATE];
    plates.set(`${round(w)}-${h}`, plate(w, h));
    shade.push(shape(corners(w, h).map(([a, b]) => [a + left, b + top])));
    metal.push(`<use href="#plate-${round(w)}-${h}" x="${left}" y="${top}"/>`);
    const center = top + h / 2;
    if (h > 2 * ROW) grooves.push(traces(x, top, h, upright ? long(main, 18) + (small ? 9 + long(small, 14) : 0) : small ? 28 : 14));
    if (upright) {
      const [size, gap] = [18, small ? 9 : 0];
      const all = long(main, size) + gap + long(small ?? "", 14);
      text(letters, x + 6.4, center + all / 2, main, size, " rotate(-90)");
      if (small) text(letters, x + 6.4, center + all / 2 - long(main, size) - gap, small, 14, " rotate(-90)");
    } else {
      const { first, second, size } = from === to ? LOW : TALL;
      text(letters, x, center + (small ? first : 5.7), main, small ? 15 : 16);
      if (small) text(letters, x, center + second, small, size);
    }
  };

  for (let q = 0; q < qubits; q++) {
    text(names, NAMES / 2 - 4, y(q) + 5, `q${q}`, 14);
    wires.push(`M${NAMES} ${y(q)}H${end}`);
  }
  for (const { item, column, low, high, width, upright } of placed) {
    const x = middle[column];
    if (item.dots) {
      for (const side of [-9, 0, 9]) letters.push(`<circle cx="${round(x + side)}" cy="${y(3.5)}" r="2.4"/>`);
      continue;
    }
    if (low !== high && !(item.block && item.control === undefined)) wires.push(`M${round(x)} ${y(low)}V${y(high)}`);
    if (item.repair) ball(x, y(1)), ball(x, y(2)), target(x, y(0));
    else if (item.block) {
      if (item.control !== undefined) ball(x, y(item.control));
      box(x, item.from, item.to, width, { main: item.block, small: item.small, upright });
    } else if (item.q.length === 2) {
      ball(x, y(item.q[0]));
      (item.g === "cx" ? target : ball)(x, y(item.q[1]));
    } else {
      const main = [...symbols({ ...item, a: undefined }).values()][0];
      box(x, item.q[0], item.q[0], width, { main, small: item.a?.length ? angleText(item.a[0]) : undefined });
      if (item.error) text(letters, x, y(item.q[0]) + PLATE / 2 + 14, "error", 12);
    }
  }

  const [w, h] = [end + 2 * SPACE, y(qubits - 1) + PLATE / 2 + 2 * SPACE].map(Math.ceil);
  const shapes = [...used].filter((letter) => letter !== " ").map((letter) => `<path id="l${letter.codePointAt(0)}" d="${LETTERS[letter][1]}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * SCALE)}" height="${Math.round(h * SCALE)}" viewBox="0 0 ${w} ${h}" fill="none">
<defs>
<radialGradient id="ground" cx=".45" cy=".5" r=".75"><stop stop-color="#FDF5E0"/><stop offset=".55" stop-color="#FAECCB"/><stop offset="1" stop-color="#F3DCA6"/></radialGradient>
<linearGradient id="face" x2="1" y2="1"><stop stop-color="#F9E49C"/><stop offset=".5" stop-color="#EDCB78"/><stop offset="1" stop-color="#D9AE55"/></linearGradient>
<linearGradient id="ring" x2="1" y2="1"><stop stop-color="#FFFAE4"/><stop offset=".45" stop-color="#E9C574"/><stop offset="1" stop-color="#A56C1E"/></linearGradient>
<radialGradient id="shine" cx=".34" cy=".3" r=".75"><stop stop-color="#FFFBEA"/><stop offset=".3" stop-color="#F3D88F"/><stop offset=".65" stop-color="#C99A45"/><stop offset="1" stop-color="#85581A"/></radialGradient>
<filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.2"/></filter>
<circle id="ball" r="6" fill="url(#shine)"/>
<g id="target"><circle cx="1" cy="1.5" r="13" fill="#A8701F"/><circle r="13" fill="url(#ring)"/><circle r="10.2" fill="url(#face)" stroke="#7D5313" stroke-opacity=".55" stroke-width=".7"/><path d="M-6.2 0H6.2M0-6.2V6.2" stroke="${TEXT}" stroke-width="2.1" stroke-linecap="round"/></g>
${[...plates.values(), ...shapes].join("\n")}
<path id="wires" d="${wires.join("")}" stroke-linecap="round"/>
<g id="letters">${letters.join("")}</g>
</defs>
<clipPath id="card"><rect width="${w}" height="${h}" rx="12"/></clipPath>
<g clip-path="url(#card)"><rect width="${w}" height="${h}" fill="url(#ground)"/>${wave(w, h)}</g>
<g transform="translate(${SPACE} ${SPACE})">
<use href="#wires" stroke="#9A6E27" stroke-width="2.4"/><use href="#wires" stroke="#D3A650" stroke-width="1.3"/><use href="#wires" x="-.35" y="-.45" stroke="#FCEFC4" stroke-width=".5"/>
<path d="${shade.join("")}" fill="#5B3C10" fill-opacity=".42" filter="url(#soft)" transform="translate(3 4)"/>
${metal.join("\n")}
<path d="${grooves.join("")}" stroke="#FFF6D2" stroke-width=".8" transform="translate(.5 .5)"/><path d="${grooves.join("")}" stroke="#A97C30" stroke-width=".7"/>
<use href="#letters" y=".7" fill="#FFF4CC" fill-opacity=".85"/><use href="#letters" fill="${TEXT}"/>
<g fill="${QUIET}">${names.join("")}</g>
</g>
</svg>
`;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url))
  for (const name of Object.keys(LIBRARY)) writeFileSync(new URL(`../circuits/${name}/circuit.svg`, import.meta.url), picture(name));
